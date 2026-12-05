import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  cacheComponents: false,
  partialPrefetching: false,
  serverExternalPackages: ["unpdf", "mammoth", "cheerio", "bcryptjs"],
};

export default nextConfig;
