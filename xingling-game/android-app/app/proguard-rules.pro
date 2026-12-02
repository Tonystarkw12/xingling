# App-specific ProGuard rules. Minification is currently disabled.

# Keep WebView JS bridge callbacks if native bridges are added later.
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}
