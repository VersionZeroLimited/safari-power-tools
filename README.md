# Consent Choice

An iOS 17+ Safari extension that applies your choices to supported cookie consent banners. Optional purposes are off by default. Preferences and rules stay on-device.

## Build

Install Xcode, XcodeGen, and Node.js, then run:

```sh
npm ci
npm run build
open ConsentChoice.xcodeproj
```

Run the **ConsentChoice** scheme in an iPhone simulator. To run on an iPhone, select your signing team for both targets and a bundle identifier available to your team. Keep the extension identifier prefixed by the app identifier.

On the device, open **Settings → Apps → Safari → Extensions → Consent Choice**. On iOS 17, Safari is directly under Settings. Enable the extension and grant it access to the websites you want it to handle. Open **Consent Choice** from Safari’s page menu to edit preferences.

## Coverage and attribution

The prototype bundles a subset of Consent-O-Matic’s rules for Cookiebot, Didomi, OneTrust, Osano, Quantcast, and Usercentrics. It runs in the top-level page, so banners implemented exclusively inside iframes are outside this prototype’s coverage. Rules are updated by rebuilding the app.

The rule engine and rules in [Web/vendor](Web/vendor) come from [Consent-O-Matic](https://github.com/cavi-au/Consent-O-Matic/tree/8ca8500d26434c586039e126ad091e1bfccd205d), copyright Janus Bager Kristensen and Rolf Bagge, CAVI, Aarhus University, under the [MIT license](Web/vendor/LICENSE). Vendored source whitespace is normalised. The Cookiebot rule skips the explicit allow-all selection and the ambiguous legacy accept fallback.
