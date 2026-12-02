import SwiftUI
import WebKit

/// Loads the xingling-game web build (dist/) from the app bundle via WKWebView.
/// The game is a Phaser 3 web app; this is a thin native shell around it.
struct ContentView: UIViewRepresentable {
    let url: URL

    static func makeCoordinator() -> Coordinator {
        Coordinator()
    }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        let view = WKWebView(frame: .zero, configuration: config)
        view.scrollView.isScrollEnabled = false
        view.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        return view
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate {
        func webView(_ webView: WKWebView, didFinishNavigation navigation: WKNavigation!) {
            // Game loaded
        }
    }
}
