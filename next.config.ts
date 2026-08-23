import type { NextConfig } from "next";

// Backend origin. Browser calls go through the same-origin `/api` proxy below
// (avoids CORS); server components call this directly.
const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "https://mekoko.onrender.com/api";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${API_BASE}/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "placehold.co",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/deqdpks1f/image/upload/**",
      },
    ],
  },
};

export default nextConfig;
