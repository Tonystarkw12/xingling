// swift-tools-version: 6.0

import PackageDescription

// App version is mirrored in xtool.yml and CI's xcodegen.yml.
let package = Package(
    name: "xingling",
    platforms: [
        .iOS(.v17),
        .macOS(.v14),
    ],
    products: [
        // An xtool project should contain exactly one library product,
        // representing the main app.
        .library(
            name: "xingling",
            targets: ["xingling"]
        ),
    ],
    targets: [
        .target(
            name: "xingling",
            // The web build (dist/) is bundled as a resource so the app can
            // load index.html offline via WKWebView.
            resources: [
                .copy("dist")
            ]
        ),
    ]
)
