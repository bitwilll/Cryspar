import type { NextConfig } from "next";

/*
 * What a page of this site may load and do: only what comes from the site
 * itself. Pages are prerendered, so the scripts Next.js writes into them have
 * no nonce and are allowed as they are; nothing from another address runs,
 * loads, frames the site or receives a form.
 */
const development = process.env.NODE_ENV === "development";
const contentSecurityPolicy = [
  "default-src 'self'",
  // React rebuilds server errors with eval() while developing, never in production.
  `script-src 'self' 'unsafe-inline'${development ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${development ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/* Sent with every response. */
const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  images: { formats: ["image/avif", "image/webp"] },
  // In development Next.js prints what each server action was called with.
  // Here that would be people's letters and messages, so it is off.
  logging: { serverFunctions: false },
  turbopack: {
    rules: {
      // Tailwind reads globals.css. A CSS module must keep its own name, or
      // Next.js no longer sees a module and its class names come out empty.
      "*.css": {
        condition: { not: { path: /\.module\.css$/ } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      // The sample portal used to live at /dashboard. Accounts are at /portal now.
      { source: "/dashboard/:path*", destination: "/tour", permanent: true },
    ];
  },
};

export default nextConfig;
