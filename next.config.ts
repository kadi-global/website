import type { NextConfig } from "next";

/**
 * PAGES=1 builds the static site for GitHub Pages: a plain export (at the domain root, or
 * under PAGES_BASE_PATH such as /website when served from <org>.github.io/<repo>),
 * without the locale proxy, the inquiry API or the image optimiser (see
 * .github/workflows/pages.yml). Every other build is the full server site.
 */
const pages = process.env.PAGES === "1";
const basePath = pages ? (process.env.PAGES_BASE_PATH ?? "/website") : "";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_TRAILING_SLASH: pages ? "1" : "",
  },
  ...(pages
    ? {
        output: "export" as const,
        basePath,
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {
        images: {
          formats: ["image/avif" as const, "image/webp" as const],
        },
        async headers() {
          return [
            {
              source: "/media/:file*",
              headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
            },
          ];
        },
      }),
};

export default nextConfig;
