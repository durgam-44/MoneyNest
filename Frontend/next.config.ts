import type { NextConfig } from "next";

const apiOrigin = (process.env.API_ORIGIN || "http://localhost:8000").replace(/\/$/, "");
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    // Browser calls /backend/* on its own origin so HttpOnly cookies stay first-party.
    return [{ source: "/backend/:path*", destination: `${apiOrigin}/:path*` }];
  },
};

export default nextConfig;
