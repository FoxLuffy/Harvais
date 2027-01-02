import { AdMob } from '@capacitor-community/admob';
import { Capacitor } from '@capacitor/core';
import { Purchases } from '@revenuecat/purchases-capacitor';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';

const AD_FREE_CACHE_KEY = 'harvais_ad_free_v1';

export interface SimulatedAdPrompt {
  kind: 'interstitial' | 'rewarded';
  label: string;
  seconds: number;
  resolve: (completed: boolean) => void;
}

class MonetizationService {
  private adFree = false;
  private initialized = false;
  private interstitialReady = false;
  private rewardedReady = false;
  private localizedPrice = MONETIZATION_CONFIG.revenueCat.fallbackPriceText;
  private simulatedAdListener: ((prompt: SimulatedAdPrompt | null) => void) | null = null;
  private adFreeListeners = new Set<(adFree: boolean) => void>();

  constructor() {
    try {
      this.adFree = localStorage.getItem(AD_FREE_CACHE_KEY) === '1';
    } catch {
      this.adFree = false;
    }
  }

  public isNativeAndroid(): boolean {
    return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  }

  public isRealBillingConfigured(): boolean {
    const key = MONETIZATION_CONFIG.revenueCat.androidApiKey;
    return this.isNativeAndroid() && Boolean(key) && !key.includes('REPLACE_WITH');
  }

  public isAdFree(): boolean {
    return this.adFree;
  }

  public getRemoveAdsPrice(): string {
    return this.localizedPrice;
  }

  public setSimulatedAdHandler(fn: (prompt: SimulatedAdPrompt | null) => void): void {
    this.simulatedAdListener = fn;
  }

  public onAdFreeChange(fn: (adFree: boolean) => void): () => void {
    this.adFreeListeners.add(fn);
    return () => this.adFreeListeners.delete(fn);
  }

  private setAdFreeState(val: boolean): void {
    this.adFree = val;
    try {
      localStorage.setItem(AD_FREE_CACHE_KEY, val ? '1' : '0');
    } catch {
      // ignore
    }
    for (const fn of this.adFreeListeners) fn(val);
  }

  public resetLocalTestPurchase(): void {
    if (!this.isRealBillingConfigured()) {
      this.setAdFreeState(false);
    }
  }

  public async init(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    if (!this.isNativeAndroid()) {
      return;
    }

    // 1. Initialize Google AdMob + EU UMP GDPR Consent
    try {
      await AdMob.initialize({
        initializeForTesting: MONETIZATION_CONFIG.admob.isTesting,
      });

      try {
        const consent = await AdMob.requestConsentInfo();
        if (consent.isConsentFormAvailable && consent.status === 'REQUIRED') {
          await AdMob.showConsentForm();
        }
      } catch {
        // Consent form optional when testing outside EEA or not yet configured in AdMob console
      }

      if (!this.adFree) {
        await this.preloadInterstitial();
        await this.preloadRewarded();
      }
    } catch {
      // Gracefully keep game playable if offline or AdMob fails to init
    }

    // 2. Initialize RevenueCat Google Play Billing (when real API key is provided)
    if (this.isRealBillingConfigured()) {
      try {
        await Purchases.configure({
          apiKey: MONETIZATION_CONFIG.revenueCat.androidApiKey,
        });
        const { customerInfo } = await Purchases.getCustomerInfo();
        const active = Boolean(
          customerInfo.entitlements.active[MONETIZATION_CONFIG.revenueCat.entitlementId]
        );
        if (active !== this.adFree) {
          this.setAdFreeState(active);
        }
        const offerings = await Purchases.getOfferings();
        const pkg = offerings.current?.availablePackages?.[0];
        if (pkg?.product?.priceString) {
          this.localizedPrice = pkg.product.priceString;
        }
      } catch {
        // Ignore offline billing errors at startup
      }
    }
  }

  private async preloadInterstitial(): Promise<void> {
    if (!this.isNativeAndroid() || this.adFree) return;
    try {
      await AdMob.prepareInterstitial({
        adId: MONETIZATION_CONFIG.admob.interstitialId,
        isTesting: MONETIZATION_CONFIG.admob.isTesting,
      });
      this.interstitialReady = true;
    } catch {
      this.interstitialReady = false;
    }
  }

  private async preloadRewarded(): Promise<void> {
    if (!this.isNativeAndroid() || this.adFree) return;
    try {
      await AdMob.prepareRewardVideoAd({
        adId: MONETIZATION_CONFIG.admob.rewardedId,
        isTesting: MONETIZATION_CONFIG.admob.isTesting,
      });
      this.rewardedReady = true;
    } catch {
      this.rewardedReady = false;
    }
  }

  /**
   * Shows a natural-break Interstitial Ad (disabled permanently if Remove Ads is owned!).
   */
  public async showInterstitial(label = 'Interstitial Ad'): Promise<void> {
    if (this.adFree) return;

    if (this.isNativeAndroid()) {
      try {
        if (!this.interstitialReady) {
          await this.preloadInterstitial();
        }
        if (this.interstitialReady) {
          this.interstitialReady = false;
          await AdMob.showInterstitial();
          void this.preloadInterstitial();
        }
      } catch {
        void this.preloadInterstitial();
      }
      return;
    }

    // Web / Dev Preview simulation (short 2s preview so you can test pacing)
    if (this.simulatedAdListener) {
      await new Promise<void>((resolve) => {
        this.simulatedAdListener?.({
          kind: 'interstitial',
          label,
          seconds: 2,
          resolve: () => {
            this.simulatedAdListener?.(null);
            resolve();
          },
        });
      });
    }
  }

  /**
   * Shows a Rewarded Video Ad (or grants the reward INSTANTLY if Remove Ads Pass is owned!).
   */
  public async showRewardedAd(label: string): Promise<boolean> {
    if (this.adFree) return true;

    if (this.isNativeAndroid()) {
      try {
        if (!this.rewardedReady) {
          await this.preloadRewarded();
        }
        if (!this.rewardedReady) return false;
        this.rewardedReady = false;
        const reward = await AdMob.showRewardVideoAd();
        void this.preloadRewarded();
        return Boolean(reward && reward.amount >= 0);
      } catch {
        void this.preloadRewarded();
        return false;
      }
    }

    // Web / Dev Preview simulation (3s simulated rewarded ad)
    if (this.simulatedAdListener) {
      return new Promise<boolean>((resolve) => {
        this.simulatedAdListener?.({
          kind: 'rewarded',
          label,
          seconds: 3,
          resolve: (completed) => {
            this.simulatedAdListener?.(null);
            resolve(completed);
          },
        });
      });
    }

    return true;
  }

  /**
   * Purchases the one-time "Remove Ads" non-consumable unlock via Google Play Billing (RevenueCat).
   */
  public async purchaseRemoveAds(): Promise<{ success: boolean; isTestMode: boolean }> {
    if (this.adFree) return { success: true, isTestMode: !this.isRealBillingConfigured() };

    if (this.isRealBillingConfigured()) {
      try {
        const offerings = await Purchases.getOfferings();
        const pkg = offerings.current?.availablePackages?.[0];
        if (!pkg) return { success: false, isTestMode: false };
        const { customerInfo } = await Purchases.purchasePackage({ aPackage: pkg });
        const unlocked = Boolean(
          customerInfo.entitlements.active[MONETIZATION_CONFIG.revenueCat.entitlementId]
        );
        if (unlocked) {
          this.setAdFreeState(true);
        }
        return { success: unlocked, isTestMode: false };
      } catch {
        return { success: false, isTestMode: false };
      }
    }

    // Dev / Test Mode fallback so you can test the Ad-Free Pass UX before setting up Play Console
    this.setAdFreeState(true);
    return { success: true, isTestMode: true };
  }

  /**
   * Restores previous Google Play purchases (mandatory for Play Store compliance).
   */
  public async restorePurchases(): Promise<{ restored: boolean; isTestMode: boolean }> {
    if (this.isRealBillingConfigured()) {
      try {
        const { customerInfo } = await Purchases.restorePurchases();
        const active = Boolean(
          customerInfo.entitlements.active[MONETIZATION_CONFIG.revenueCat.entitlementId]
        );
        this.setAdFreeState(active);
        return { restored: active, isTestMode: false };
      } catch {
        return { restored: false, isTestMode: false };
      }
    }
    return { restored: this.adFree, isTestMode: true };
  }
}

export const monetization = new MonetizationService();
