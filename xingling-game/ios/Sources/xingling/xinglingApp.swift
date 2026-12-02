import SwiftUI

@main
struct xinglingApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView(url: Self.gameIndexURL())
        }
    }

    /// Resolve the bundled dist/index.html from the app bundle.
    private static func gameIndexURL() -> URL {
        let bundle = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "dist")
            ?? Bundle.main.url(forResource: "index", withExtension: "html")
            ?? Bundle.main.bundleURL
        return bundle
    }
}
