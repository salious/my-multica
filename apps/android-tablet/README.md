# Android tablet

This project owns the Android tablet application, including its Gradle wrapper,
native activity, launcher icon and Vite entry in `renderer/`. It bundles the
shared desktop workspace UI and connects to the configured HTTPS server for
authentication, workspace data, and live updates. The renderer lays out the
workspace at the current window width. The font controls adjust text sizes.

## Build

Use the repository's pnpm toolchain, a JDK compatible with Gradle 9.3.1, and
Android SDK 36. From the repository root, install the workspace dependencies
and build the APK.

```sh
pnpm --filter @multica/android-tablet... install --frozen-lockfile
cd apps/android-tablet
./gradlew -PtabletServerUrl=https://workspace.example.org assembleRelease
```

For an internal CA, pass `-PtabletCaFile=/path/to/public-ca.pem`. Gradle bundles
that public certificate for the configured server. Sign the unsigned APK under
`build/outputs/apk/release/` with the existing application key to distribute
an update. Debug builds have the separate application ID suffix `.tabletqa`.

The app requires Android 7 or later and an up-to-date Android System WebView.
After upgrading from the native 0.1.1 client, sign in once in the new renderer.
