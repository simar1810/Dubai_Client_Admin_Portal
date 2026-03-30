import type { NextConfig } from "next";

/**
 * API proxy (avoids browser CORS when the UI is on Vercel and the API is on ngrok):
 * - Vercel: set BACKEND_PROXY_TARGET=https://your-tunnel.ngrok-free.dev and NEXT_PUBLIC_API_URL=/api-backend
 * - Local: omit BACKEND_PROXY_TARGET; keep NEXT_PUBLIC_API_URL=http://localhost:1111 (or your dev API)
 */
const backendProxyTarget = process.env.BACKEND_PROXY_TARGET?.replace(/\/$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    if (!backendProxyTarget) return [];
    return [
      {
        source: "/api-backend/:path*",
        destination: `${backendProxyTarget}/:path*`,
      },
    ];
  },
};

export default nextConfig;
