# 星灵 Android App

Native Android WebView wrapper for the Phaser 3 web game.

## Requirements

- Android Studio Hedgehog (2023.1.1) or later, or Android SDK 34
- JDK 17
- Android SDK Build-Tools 34.0.0

## Sync the web game

```bash
cd /path/to/xingling/xingling-game
npm install
npm run build
bash android-app/sync-dist.sh
```

`sync-dist.sh` resolves `../dist`, validates `index.html`, replaces
`app/src/main/assets/www`, and reports file count and size. Generated assets
are ignored by git.

## Local configuration

Create `android-app/local.properties` if Gradle cannot locate the SDK:

```properties
sdk.dir=/home/tony/android-sdk
```

Alternatively export `ANDROID_HOME=/path/to/android-sdk` and
`JAVA_HOME=/path/to/jdk-17`.

## Build and install

```bash
cd android-app
./gradlew assembleDebug
./gradlew assembleRelease
./gradlew installDebug
```

Release builds use Android's debug signing configuration, so
`assembleRelease` produces an installable APK without release secrets. This is
not a production signing setup; use a private release keystore for store
distribution.

APK output:

```text
app/build/outputs/apk/debug/app-debug.apk
app/build/outputs/apk/release/app-release.apk
```

## Runtime configuration

- Entry point: `file:///android_asset/www/index.html`
- JavaScript, DOM storage, autoplay, hardware acceleration enabled
- Mixed content and cleartext allowed for local development; production should
  use `wss://`
- Landscape immersive mode; Back navigates WebView history before exiting
- Requests WebView focus for gamepad/keyboard events
- `INTERNET` permission; min SDK 24, compile/target SDK 34
- versionCode 2, versionName 0.1.2

Gradle 8.7 wrapper is included. Its distribution SHA-256 is pinned in
`gradle/wrapper/gradle-wrapper.properties`.
