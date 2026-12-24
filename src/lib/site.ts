import type { Metadata } from "next";

/**
 * Where the site lives.
 *
 * The address is written here and not taken from Vercel, which names the
 * shortest domain of the project. Passkeys belong to this domain, so attaching
 * a shorter one would lock everybody out. Set NEXT_PUBLIC_SITE_URL to override
 * it. Search engines are only invited in on a real domain, never on localhost
 * or a *.vercel.app address.
 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL ? "https://cryspar.com" : "http://localhost:3000");

const host = new URL(siteUrl).host;

export const isIndexable =
  !host.startsWith("localhost") && !host.endsWith(".vercel.app");

/** What a link to the site looks like where it is shared: the home page's first screen. */
export const shareImage = {
  url: "/share.jpg",
  width: 1200,
  height: 630,
  alt: "Cryspar. Beyond one lifetime. An afterlife of possibility, kept open for tomorrow. A figure of clear glass stands on still water at sunrise.",
};

/**
 * Metadata for one public page: its own title, description, canonical address
 * and share card. Without this every inner page would be shared as the home page.
 */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  /** Use the title as written, without the " — Cryspar" suffix. */
  absoluteTitle?: boolean;
}): Metadata {
  const shareTitle = absoluteTitle ? title : `${title} — Cryspar`;
  // A page's own share card replaces the inherited one, image included, so it is named again here.
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Cryspar",
      title: shareTitle,
      description,
      url: path,
      images: [shareImage],
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [shareImage] },
  };
}
