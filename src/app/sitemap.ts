import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { accountsOpen } from "@/server/env";

const paths = [
  "",
  "/hope",
  "/how-it-works",
  "/the-choice",
  "/science",
  "/science/spudcell",
  "/research",
  "/membership",
  "/legacy",
  "/families",
  "/questions",
  "/about",
  "/consultation",
  // While accounts are not open on a deployment, there is no door to list. The tour asks not to be listed.
  ...(accountsOpen() ? ["/sign-in", "/sign-up"] : []),
  "/disclosures",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
