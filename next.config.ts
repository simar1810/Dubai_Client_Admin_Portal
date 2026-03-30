import type { NextConfig } from "next";

/**
 * Ngrok-backed API (Vercel): set BACKEND_PROXY_TARGET and NEXT_PUBLIC_API_URL=/api-backend.
 * Proxying is done in app/api-backend/[[...path]]/route.ts so we can send
 * ngrok-skip-browser-warning (rewrites alone cannot).
 * Local: omit BACKEND_PROXY_TARGET; use NEXT_PUBLIC_API_URL=http://localhost:1111.
 */
const nextConfig: NextConfig = {};

export default nextConfig;
