import SwiftUI

@main
struct ConsentChoiceApp: App {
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
                        Label("Turn on Consent Choice and grant access to the websites you want it to handle.", systemImage: "puzzlepiece.extension")
                    }

                    Section("Choose what to allow") {
                        Text("In Safari, open the page menu and tap Consent Choice. Optional purposes are off by default.")
                        Text("Your preferences are stored on this device. Consent Choice uses rules bundled with the app.")
                    }
                }
                .navigationTitle("Consent Choice")
            }
        }
    }
}
