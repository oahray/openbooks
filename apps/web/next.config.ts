import type { NextConfig } from "next";
/* eslint-disable @typescript-eslint/no-require-imports */
const path = require("path");

const nextConfig: NextConfig = {
  /* config options here */
  webpack: (config) => {
    // Make @/* imports resolve to apps/web root
    config.resolve.alias["@"] = path.resolve(__dirname);
    return config;
  },
};

export default nextConfig;
