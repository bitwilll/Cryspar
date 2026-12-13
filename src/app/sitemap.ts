import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

const paths = [
  "",
  "/hope",
  "/how-it-works",
  "/the-choice",
  "/science",
  "/research",
  "/membership",
  "/legacy",
  "/families",
  "/questions",
  "/about",
  "/consultation",
  "/sign-in",
  "/disclosures",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
