import SwiftUI

@main
struct SafariPowerToolsApp: App {
    var body: some Scene {
        WindowGroup {
            NavigationStack {
                List {
                    Section("Set up Safari") {
                        if #available(iOS 18.0, *) {
                            Label("Open Settings → Apps → Safari → Extensions.", systemImage: "gear")
                        } else {
                            Label("Open Settings → Safari → Extensions.", systemImage: "gear")
                        }
                        Label("Turn on Safari Power Tools and grant access to the websites you want it to handle.", systemImage: "puzzlepiece.extension")
                    }

                    Section("Use your tools") {
                        Text("In Safari, open the page menu and tap Safari Power Tools.")
                        Text("Cookie preferences and saved links are stored on this device.")
                    }
                }
                .navigationTitle("Safari Power Tools")
            }
        }
    }
}
