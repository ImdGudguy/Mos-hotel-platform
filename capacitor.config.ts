import type { CapacitorConfig } from "@capacitor/cli";

// Android app wrapper around the static site in out/.
const config: CapacitorConfig = {
  appId: "com.mosstays.demo",
  appName: "MOS Stays",
  webDir: "out",
  backgroundColor: "#47111d",
  android: {
    // Keep content clear of the status and navigation bars on Android 15+.
    adjustMarginsForEdgeToEdge: "auto",
  },
};

export default config;
