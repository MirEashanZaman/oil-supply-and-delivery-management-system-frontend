import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    compress: true,
    reactStrictMode: true,
    poweredByHeader: false,
    allowedDevOrigins: ["192.168.0.162", "localhost", "127.0.0.1"],
    images: {
        formats: ["image/avif", "image/webp"],
        minimumCacheTTL: 60,
    },
    async headers() {
        return [
            {
                source: "/sw.js",
                headers: [
                    { key: "Content-Type", value: "application/javascript; charset=utf-8" },
                    { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
                    { key: "Service-Worker-Allowed", value: "/" },
                ],
            },
            {
                source: "/(.*)",
                headers: [
                    { key: "X-Content-Type-Options", value: "nosniff" },
                    { key: "X-Frame-Options", value: "DENY" },
                    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                    { key: "Permissions-Policy", value: "geolocation=(self), camera=(), microphone=()" },
                ],
            },
        ];
    },
};

export default nextConfig;

