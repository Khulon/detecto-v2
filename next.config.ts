import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // PGlite (local database) loads its WebAssembly from disk, so keep it unbundled.
  serverExternalPackages: ["@electric-sql/pglite"],
  experimental: {
    // Room for the puzzle workbook in the admin import (Vercel caps bodies at 4.5 MB).
    serverActions: { bodySizeLimit: "4mb" },
  },
  async redirects() {
    // Old address of the blog, still listed in search results.
    return [{ source: "/blogpage", destination: "/blog", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
