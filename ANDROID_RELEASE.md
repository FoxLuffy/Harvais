# HARVAIS — Android Monetization & Play Store Release Guide

Harvais is pre-configured as a native Android app via **Capacitor** with **Google AdMob** (`@capacitor-community/admob`) and **Google Play Billing** (`@revenuecat/purchases-capacitor`).

## 1. What’s Already Wired
- **Rewarded Video Ads** *(highest eCPM, opt-in)*:
  - **Free Draft Reroll** on the 1-of-3 Relic Draft screen
  - **Second Wind Revive** (45% HP + 15 Shield, 1× per run) on Defeat
  - **Double Aether-Cogs (`2× ⚙`)** on Victory / Defeat summary
- **Interstitial Ads**: Shown only at natural run boundaries (returning to Title or starting a new run after finishing one)—never mid-combat!
- **Royal Ad-Free Pass (`remove_ads`)**:
  - One-time Google Play non-consumable purchase.
  - Permanently removes all interstitial ads AND makes all Rewarded Ad perks instant free claims!
  - Includes a **Restore Purchases** button (required by Google Play).
- **EU GDPR Consent (UMP)**: Handled automatically during `AdMob.initialize()` / `requestConsentInfo()`.

---

## 2. Test on Your Android Phone Right Now (Safe Test Ads)
The project ships with **Google’s official AdMob Test IDs** so you can install and test real AdMob test ads immediately without risking an AdMob ban:

```powershell
npm run android:sync
npm run android:open
```
In **Android Studio**, plug in your Android phone (USB Debugging enabled) and click **Run ▶**.

---

## 3. Go Live on Google Play (Production Checklist)

### Step A — Google AdMob
1. Create an Android app in [Google AdMob](https://admob.google.com/) and create:
   - 1 **Interstitial** Ad Unit
   - 1 **Rewarded** Ad Unit
2. Paste your real **AdMob App ID** (`ca-app-pub-XXXX~YYYY`) into:
   - `android/app/src/main/AndroidManifest.xml` → `com.google.android.gms.ads.APPLICATION_ID`
3. Paste your real **Interstitial** & **Rewarded** Ad Unit IDs into `src/config/monetizationConfig.ts`, and change `isTesting: false`.
4. Configure an **EU GDPR Consent Message** in AdMob → Privacy & messaging.

### Step B — Google Play Billing via RevenueCat
1. In **Google Play Console** (\$25 one-time developer account), create app `com.harvais.game`.
2. Under **Monetize → Products → One-time products**, create a non-consumable product (e.g., `harvais_remove_ads` at €2.99).
3. In [RevenueCat](https://www.revenuecat.com/) (free up to \$2.5k/mo MTR):
   - Connect your Google Play service account.
   - Create Entitlement ID: **`remove_ads`**.
   - Attach your `harvais_remove_ads` product to the default **Offering**.
   - Copy your **Google Play Public API Key** (`goog_...`) into `src/config/monetizationConfig.ts` → `revenueCat.androidApiKey`.

### Step C — Build Signed Release `.aab`
```powershell
npm run android:sync
npm run android:open
```
In Android Studio: **Build → Generate Signed App Bundle / APK → Android App Bundle (`.aab`)**, create your upload keystore (keep it backed up—never commit `.jks` files!), and upload the `.aab` to **Google Play Console → Internal Testing / Production**.
