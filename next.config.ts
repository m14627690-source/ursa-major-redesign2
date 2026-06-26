import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Allow local images from the /public directory without optimization
    // (Phase 10 imports images locally so no external domains needed)
    unoptimized: false,
    remotePatterns: [],
  },
  // Suppress TypeScript strict mode for now to allow build to pass
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
