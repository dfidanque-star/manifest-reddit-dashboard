import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["apify-client"],
  outputFileTracingIncludes: {
    "/api/**": ["./node_modules/apify-client/**"],
  },
};

export default nextConfig;
