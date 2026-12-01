import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;

  return {
    cacheComponents: true,
    partialPrefetching: true,
    agentRules: false,
    async headers() {
      return [
        {
          source: "/sw.js",
          headers: [
            {
              key: "Content-Type",
              value: "application/javascript; charset=utf-8",
            },
            {
              key: "Cache-Control",
              value: "no-cache, no-store, must-revalidate",
            },
            {
              key: "Content-Security-Policy",
              value: "default-src 'self'; script-src 'self'",
            },
          ],
        },
        ...(isDev
          ? [
              {
                source: "/_next/static/:path*",
                headers: [
                  {
                    key: "Cache-Control",
                    value: "no-store, must-revalidate",
                  },
                ],
              },
            ]
          : []),
      ];
    },
    ...(isDev
      ? {
          // Turbopack dev chunk filenames do not change on edit; bust and disable
          // caching in development so browsers with cache enabled never mix chunks.
          deploymentId: String(Date.now()),
        }
      : {}),
    turbopack: {
      rules: {
        "*.css": {
          loaders: ["@tailwindcss/turbopack"],
          as: "*.css",
        },
      },
    },
  };
}
