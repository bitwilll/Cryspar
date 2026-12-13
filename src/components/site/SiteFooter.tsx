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
  { title: "Explore", links: site.explore },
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

        {/*
         * The four columns size to their longest link and share the space
         * between them, so no link breaks onto two lines from `md` up. On
         * phones they pair up, two by two. They sit beside the description
         * from `xl`, and under it below that, where beside it they would crowd.
         */}
        <div className="grid gap-12 pt-9 xl:grid-cols-12 xl:gap-10">
          <div className="xl:col-span-4">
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
            className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[repeat(4,auto)] md:justify-between md:gap-x-8 lg:max-w-[48rem] xl:col-span-8 xl:col-start-5 xl:max-w-none"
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
