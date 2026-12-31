import type { NextConfig } from "next";

const isPages = process.env.GITHUB_ACTIONS === "true";
const basePath = isPages ? "/New_year" : "";

const nextConfig: NextConfig = {
  devIndicators: false,
  output: isPages ? "export" : undefined,
  images: { unoptimized: true },
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
