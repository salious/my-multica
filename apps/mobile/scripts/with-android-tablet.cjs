const fs = require("node:fs/promises");
const path = require("node:path");
const { AndroidConfig, withAndroidManifest, withDangerousMod } = require("expo/config-plugins");

module.exports = (config) => {
  // For self-hosted builds, trust the operator's public CA only on the API host.
  const certificate = process.env.ANDROID_SELFHOST_CA_FILE;
  if (certificate) {
    const domain = new URL(process.env.EXPO_PUBLIC_API_URL).hostname;
    config = withDangerousMod(config, ["android", async (mod) => {
      const res = path.join(mod.modRequest.platformProjectRoot, "app/src/main/res");
      await fs.mkdir(path.join(res, "raw"), { recursive: true });
      await fs.mkdir(path.join(res, "xml"), { recursive: true });
      await fs.copyFile(certificate, path.join(res, "raw/multica_selfhost_ca.pem"));
      await fs.writeFile(path.join(res, "xml/multica_selfhost_security.xml"), [
        "<network-security-config>",
        "  <domain-config>",
        `    <domain includeSubdomains="false">${domain}</domain>`,
        "    <trust-anchors>",
        '      <certificates src="@raw/multica_selfhost_ca" />',
        '      <certificates src="system" />',
        "    </trust-anchors>",
        "  </domain-config>",
        "</network-security-config>",
      ].join("\n"));
      return mod;
    }]);
  }
  return withAndroidManifest(config, (mod) => {
    const activity = AndroidConfig.Manifest.getMainActivityOrThrow(mod.modResults);
    activity.$["android:screenOrientation"] = "unspecified";
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
    if (certificate) {
      app.$["android:networkSecurityConfig"] = "@xml/multica_selfhost_security";
    } else if (app.$["android:networkSecurityConfig"] === "@xml/multica_selfhost_security") {
      delete app.$["android:networkSecurityConfig"];
    }
    return mod;
  });
};
