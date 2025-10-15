import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false, // Disable StrictMode to prevent double rendering in development
  // instrumentation.ts is enabled by default in Next.js 15
};

export default nextConfig;
