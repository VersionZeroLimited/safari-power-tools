import SafariServices
import SwiftUI

@main
struct SafariPowerToolsApp: App {
    @State private var showSettingsPath = false

    var body: some Scene {
        WindowGroup {
            NavigationStack {
                List {
                    Section("Extension settings") {
                        if #available(iOS 26.2, *) {
                            Button("Open Safari extension settings") {
                                Task {
                                    do {
                                        let identifier = Bundle.main.bundleIdentifier! + ".extension"
                                        try await SFSafariSettings.openExtensionsSettings(forIdentifiers: [identifier])
                                    } catch {
                                        showSettingsPath = true
                                    }
                                }
                            }
                            if showSettingsPath {
                                Text("Open Settings → Apps → Safari → Extensions → Safari Power Tools.")
                            }
                        } else if #available(iOS 18.0, *) {
                            Text("Open Settings → Apps → Safari → Extensions → Safari Power Tools.")
                        } else {
                            Text("Open Settings → Safari → Extensions → Safari Power Tools.")
                        }
                        Text("Turn on the extension and allow website access. Tap Settings for cookie preferences, ad blocking, and dark mode.")
                    }
                    Section("While browsing") {
                        Text("On a website, tap the page menu just left of the address, then tap Safari Power Tools. The ad blocker switch is under Privacy & appearance.")
                        Text("Cookie preferences and saved links are stored on this device.")
                    }
                }
                .navigationTitle("Safari Power Tools")
            }
        }
    }
}
