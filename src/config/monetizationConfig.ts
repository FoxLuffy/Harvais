/**
 * Central Android Monetization Configuration (Google AdMob + RevenueCat Google Play Billing).
 *
 * By default, this ships with Google's official AdMob TEST Ad Unit IDs so you can test
 * real test ads immediately on any Android phone without risking an AdMob policy violation!
 *
 * Before uploading your release `.aab` to Google Play Console:
 * 1. Replace `isTesting` with `false`.
 * 2. Replace `interstitialId` and `rewardedId` with your real AdMob Android Ad Unit IDs.
 * 3. Replace `APPLICATION_ID` in `android/app/src/main/AndroidManifest.xml` with your real AdMob App ID.
 * 4. Replace `revenueCatAndroidApiKey` with your real RevenueCat Google Play Public API Key (`goog_...`).
 * 5. Create a Non-Consumable product (`remove_ads`) in Google Play Console & attach it to the
 *    `remove_ads` Entitlement in RevenueCat!
 */
export const MONETIZATION_CONFIG = {
  admob: {
    // Flip to false ONLY for production Play Store builds with your own Ad Unit IDs!
    isTesting: true,
    // Google's official Android Interstitial Test ID
    interstitialId: 'ca-app-pub-3940256099942544/1033173712',
    // Google's official Android Rewarded Video Test ID
    rewardedId: 'ca-app-pub-3940256099942544/5224354917',
  },
  revenueCat: {
    // Paste your RevenueCat Google Play public API key here (starts with "goog_")
    androidApiKey: 'goog_REPLACE_WITH_YOUR_REVENUECAT_ANDROID_KEY',
    // Entitlement ID configured in RevenueCat dashboard
    entitlementId: 'remove_ads',
    // Fallback display price before Play Store fetches localized currency
    fallbackPriceText: '€2.99',
  },
};
