import Link from "next/link";
import { Waterline } from "@/components/art/pages/Waterline";
import { Logo } from "@/components/Logo";
import { Container } from "@/components/ui";
import { site } from "@/content";
import { MotionSwitch } from "./MotionToggle";

type FooterColumn = { title: string; links: ReadonlyArray<{ href: string; label: string }> };

/* The Cryspar column is the main navigation, so the two never disagree. */
const columns: FooterColumn[] = [
  { title: "Cryspar", links: site.nav },
  {
    title: "Members",
    links: [site.portal, site.signIn, site.consultation],
  },
  {
    title: "Legal",
    links: [site.disclosureLink],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-linear-to-b from-white/0 to-haze pt-20 pb-10 text-abyss">
      <Container>
        <Waterline />

        <div className="grid gap-12 pt-9 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Link href="/" aria-label="Cryspar home" className="inline-block rounded-md">
              <Logo />
            </Link>
            <p className="type-small mt-5 max-w-[24rem] text-fathom">{site.footer.line}</p>
            <p className="type-small mt-4">
              <a
                href={site.footer.partnerHref}
                target="_blank"
                rel="noopener noreferrer"
                className="link"
              >
                {site.footer.partner}
              </a>
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-6 lg:col-start-7"
          >
            {columns.map((column) => (
              <div key={column.title}>
                <h2 className="type-label text-fathom">{column.title}</h2>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="type-small text-abyss decoration-tide/50 underline-offset-4 hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/*
         * The site-wide statement of the experimental status: the same size
         * and color as the footer text around it, never folded away, and
         * followed by the page that says more.
         */}
        <p className="type-small mt-16 max-w-[52rem] text-fathom">
          {site.disclosure}{" "}
          <Link href={site.disclosureLink.href} className="link text-abyss">
            {site.disclosureLink.label}
          </Link>
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p className="type-label text-fathom">
            © {site.year} {site.name}
          </p>
          <MotionSwitch />
        </div>
      </Container>
    </footer>
  );
}
