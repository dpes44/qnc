import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Self-hosted on a small server: build a self-contained server.js (see deploy/).
  output: "standalone",
  // pg uses Node APIs that should not be bundled.
  serverExternalPackages: ["pg"],
  // The app moved under /app when the website took over "/". Keep old links working.
  redirects() {
    return [
      { source: "/login", destination: "/app/login", permanent: false },
      { source: "/admin/:path*", destination: "/app/admin/:path*", permanent: false },
      { source: "/company/:path*", destination: "/app/company/:path*", permanent: false },
      { source: "/theatre/:path*", destination: "/app/theatre/:path*", permanent: false },
      // Theatres now see all their campaigns on one page.
      { source: "/app/theatre/bookings/:id", destination: "/app/theatre", permanent: false },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
