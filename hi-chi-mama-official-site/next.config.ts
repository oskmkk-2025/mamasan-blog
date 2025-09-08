import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ['cdn.sanity.io'],
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        eventsource: false, // eventsourceモジュールをブラウザビルドから除外
      };
    }
    return config;
  },
};

export default nextConfig;