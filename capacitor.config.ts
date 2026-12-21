import type { CapacitorConfig } from "@capacitor/cli";

// Android app wrapper around the static site in out/.
const config: CapacitorConfig = {
  appId: "com.mosstays.demo",
  appName: "MOS",
  webDir: "out",
  backgroundColor: "#fbf9f3",
  android: {
    // Keep content clear of the status and navigation bars on Android 15+.
    adjustMarginsForEdgeToEdge: "auto",
  },
};

export default config;
