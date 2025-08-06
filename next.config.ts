import type { NextConfig } from "next";

/** @type {NextConfig} */
const nextConfig: NextConfig = {
  webpack(config) {
    if (config.optimization?.splitChunks) {
      config.optimization.splitChunks.maxSize = 24000000;
    }
    return config;
  },
};

export default nextConfig;
