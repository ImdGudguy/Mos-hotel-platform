import type { NextConfig } from "next";

// Prototype builds as a static site (out/) so it can be hosted anywhere
// and shared as a link. The MVP will switch to a server build.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  // RELATIVE_ASSETS=1 builds with relative asset paths for hosts that serve
  // the site from a sub-path (used for the shareable preview link).
  assetPrefix: process.env.RELATIVE_ASSETS ? "." : undefined,
};

export default nextConfig;
