import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { site } from "@/content";
import { siteUrl } from "@/lib/site";
import { cn } from "@/lib/cn";
import paper from "./print.module.css";

/* Structured data: who publishes this site. Only facts that are certain. */
const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: siteUrl,
  logo: `${siteUrl}/icon.svg`,
  description: site.footer.line,
};

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organization).replace(/</g, "\\u003c"),
        }}
      />
      <a
        href="#content"
        className="sr-only z-[60] rounded-full bg-white font-medium text-abyss focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-5 focus:py-3"
      >
        Skip to content
      </a>
      <SiteHeader />
      {/* A word longer than its line, as with very large text, breaks instead of leaving the screen. */}
      <main id="content" className={cn(paper.page, "wrap-break-word")}>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
