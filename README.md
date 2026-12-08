<img src="Web/icon-128.png" alt="" width="80">

# Safari Power Tools

One Safari extension for iPhone and iPad, running on iOS and iPadOS 17 or later. Open **Safari Power Tools** from Safari’s page menu.

## Ten tools

Features are ordered by everyday usefulness and fit for one extension, based on the supplied App Store examples and [Apple’s Essential Safari Extensions collection](https://apps.apple.com/gb/iphone/room/1675259479). Apple’s collection is editorial and the order below is a product decision.

| Tool | App Store reference | What Safari Power Tools does |
| --- | --- | --- |
| Cookie consent | Super Agent, Hush | Applies your choices to supported cookie forms. Optional purposes start off. |
| Ads and trackers | 1Blocker, Firefox Focus | Optionally blocks requests to ten third-party advertising and analytics domains using [Safari’s content-blocking API](https://developer.apple.com/documentation/safariservices/blocking-content-with-your-safari-web-extension). |
| Dark pages | Noir, Dark Reader | Darkens pages on demand or follows system appearance. Some sites with their own dark themes may look better with this switched off. |
| Video controls | Vidimote, PiPifier | Opens an on-page panel to change speed, skip 10 seconds, and use Picture in Picture where the player supports it. Works with visible top-level HTML video. |
| Search shortcuts | xSearch | Sends the entered query to Google, DuckDuckGo, Bing, Wikipedia, or YouTube from the extension menu. |
| Clean links | [Clean Links](https://cleanlinks.app/en/guides/safari-extension-link-cleaner) | Copies the current address with recognised tracking query parameters removed. Preserves recognised signed links and leaves the current page open. |
| Apple Maps | Mapper | Opens a place, address, coordinates, or supported Google Maps URL in Apple Maps. Paste the destination if you have a shortened Google Maps link. |
| Read later | GoodLinks | Saves manually selected web links on this device. Open or remove a link from the extension menu. |
| Refresh tabs | Total Refresh, Simple Refresh | Reloads one tab or the tabs Safari exposes in the current window. |
| Page inspection | Web Inspector, Achoo | Shows the current page’s title, canonical URL, description, language, and counts for headings, links, images, and videos. |

## Build and run

Install Xcode, XcodeGen, and Node.js, then run:

```sh
npm ci
npm run build
open SafariPowerTools.xcodeproj
```

Run the **SafariPowerTools** scheme in an iPhone simulator. For a physical device, select your signing team for both targets and use bundle identifiers available to that team. The extension identifier must start with the app identifier followed by a period.

On iOS 18 and later, open **Settings → Apps → Safari → Extensions → Safari Power Tools**. On iOS 17, Safari is directly under Settings. Enable the extension and grant it website access for the pages you want it to handle.

## Privacy and coverage

The extension stores preferences and saved links locally. It bundles the blocking and consent rules and has no analytics or backend. Explicit searches, map lookups, and links you open go to the service or site you choose. Safari’s website access lets the extension read and interact with a page for its on-page features.

Cookie consent covers selected top-level banners from Cookiebot, Didomi, OneTrust, Osano, Quantcast, and Usercentrics. When all optional purposes are off, it also presses the explicit reject button on supported CookieYes and CIVIC CookieControl v10 banners. Banners implemented exclusively inside iframes are outside current coverage. Rule updates ship with app builds.

## Attribution

The rule engine and rules in [Web/vendor](Web/vendor) come from [Consent-O-Matic](https://github.com/cavi-au/Consent-O-Matic/tree/8ca8500d26434c586039e126ad091e1bfccd205d), copyright Janus Bager Kristensen and Rolf Bagge, CAVI, Aarhus University, under the [MIT license](Web/vendor/LICENSE). Vendored source whitespace is normalised. The Cookiebot rule skips the explicit allow-all selection and the ambiguous legacy accept fallback.
