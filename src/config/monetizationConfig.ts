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
    // Kept true while waiting on Google Play verification & testing on your own phone
    // (safely forces AdMob test ads so you never risk an invalid-traffic ban).
    // Flip to false ONLY right before building your production Google Play .aab!
    isTesting: true,
    // Real AdMob Android Interstitial Ad Unit ID (HARVAIS)
    interstitialId: 'ca-app-pub-3606852798817846/7452305835',
    // Real AdMob Android Rewarded Video Ad Unit ID (HARVAIS)
    rewardedId: 'ca-app-pub-3606852798817846/7612087934',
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
