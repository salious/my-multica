# Android tablet

The tablet APK bundles the desktop React renderer, including its workspace rail,
tabs, issue list, and detail panels. It connects to the configured HTTPS server
for authentication, workspace data, and live updates. The Android phone client
lives in `apps/mobile`.

## Build

Use the repository's pnpm toolchain, a JDK compatible with Gradle 9.3.1, and
Android SDK 36. From the repository root, install the workspace dependencies
and build the APK.

```sh
pnpm install --frozen-lockfile
cd apps/android-tablet
gradle -PtabletServerUrl=https://workspace.example.org assembleRelease
```

For an internal CA, pass `-PtabletCaFile=/path/to/public-ca.pem`. Gradle bundles
that public certificate for the configured server. Sign the unsigned APK under
`build/outputs/apk/release/` with the existing application key to distribute
an update. Debug builds have the separate application ID suffix `.tabletqa`.

The app requires Android 7 or later and an up-to-date Android System WebView.
After upgrading from the native 0.1.1 client, sign in once in the new renderer.
