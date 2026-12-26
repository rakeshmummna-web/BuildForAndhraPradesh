import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This project sits inside a larger repo that has its own lockfile above it;
  // pinning the root stops Turbopack inferring the wrong workspace.
  turbopack: { root: __dirname },
  /* config options here */
};

export default nextConfig;
