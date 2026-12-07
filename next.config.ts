import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // pg uses Node APIs that should not be bundled.
  serverExternalPackages: ["pg"],
  // The app moved under /app when the website took over "/". Keep old links working.
  redirects() {
    return [
      { source: "/login", destination: "/app/login", permanent: false },
      { source: "/admin/:path*", destination: "/app/admin/:path*", permanent: false },
      { source: "/company/:path*", destination: "/app/company/:path*", permanent: false },
      { source: "/theatre/:path*", destination: "/app/theatre/:path*", permanent: false },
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
