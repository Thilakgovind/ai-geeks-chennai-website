import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  turbopack: {
    root: __dirname,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  async redirects() {
    return [
      { source: "/devfest", destination: "/", permanent: false },
      { source: "/devfest/agenda", destination: "/agenda", permanent: false },
      { source: "/devfest/speakers", destination: "/speakers", permanent: false },
      { source: "/devfest/speakers/:slug", destination: "/speakers/:slug", permanent: false },
      { source: "/devfest/tickets", destination: "/tickets", permanent: false },
      { source: "/devfest/tickets/select", destination: "/tickets/select", permanent: false },
      { source: "/devfest/memories", destination: "/memories", permanent: false },
      { source: "/devfest/games", destination: "/games", permanent: false },
      { source: "/devfest/live", destination: "/live", permanent: false },
      { source: "/devfest/partner", destination: "/partner", permanent: false },
      { source: "/devfest/contact", destination: "/contact", permanent: false },
      { source: "/devfest/profile", destination: "/profile", permanent: false },
    ];
  },
};

export default nextConfig;
