import Link from "next/link";
import { LiveSea } from "@/components/art/sea/LiveSea";
import { Logo } from "@/components/Logo";
import { Container } from "@/components/ui";
import { site } from "@/content";
import { accountsOpen } from "@/server/env";
import { MotionSwitch } from "./MotionToggle";

type FooterColumn = { title: string; links: ReadonlyArray<{ href: string; label: string }> };

/* The first two columns are the header's menu, so the two never disagree. */
const columns: FooterColumn[] = [
  { title: "Cryspar", links: site.nav },
  { title: "Explore", links: site.explore },
  {
    title: "Members",
    // While accounts are not open on a deployment, there is no door to lead to.
    links: accountsOpen() ? [site.signIn, site.createAccount, site.portal] : [site.portal],
  },
  { title: "Legal", links: [site.disclosureLink] },
];

export function SiteFooter() {
  return (
    <footer className="bg-linear-to-b from-white/0 via-haze/80 to-white pt-16 text-abyss lg:pt-20 print:break-inside-avoid">
      <Container>
        {/*
         * The four columns size to their longest link and share the space
         * between them, so no link breaks onto two lines from `md` up. On
         * phones they pair up, two by two. They sit beside the description
         * from `xl`, and under it below that, where beside it they would crowd.
         */}
        <div className="grid gap-12 xl:grid-cols-12 xl:gap-10">
          <div className="xl:col-span-4">
            <Link href="/" aria-label="Cryspar home" className="inline-block rounded-md">
              <Logo />
            </Link>
            <p className="type-small mt-5 max-w-[24rem] text-balance text-fathom">{site.footer.line}</p>
            <p className="type-small mt-4 max-md:mt-1">
              <a
                href={site.footer.partnerHref}
                target="_blank"
                rel="noopener noreferrer"
                className="link max-md:inline-block max-md:py-2.5"
              >
                {site.footer.partner}
              </a>
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[repeat(4,auto)] md:justify-between md:gap-x-8 xl:col-span-8 xl:col-start-5 print:hidden"
          >
            {columns.map((column) => (
              <div key={column.title}>
                <h2 className="type-small text-fathom">{column.title}</h2>
                <ul className="mt-2 md:mt-4 md:space-y-3">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="type-small text-abyss decoration-tide/50 underline-offset-4 hover:underline max-md:flex max-md:min-h-11 max-md:items-center max-md:text-balance"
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
         * and color as the footer text around it, and never folded away. The
         * page that says more is under "Legal" above.
         */}
        <p className="type-small mt-14 max-w-[52rem] text-pretty text-fathom">{site.disclosure}</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-1">
          <p className="type-small text-fathom">
            © {site.year} {site.name}
          </p>
          <MotionSwitch />
        </div>
      </Container>

      {/*
       * The page's last edge is the shore every visit is made to: the footer
       * is its sky, palest at the horizon, and the water runs the full width
       * of the window. The sun is below the horizon, so this does not repeat
       * the closing scene above.
       */}
      <div className="relative mt-8 h-20 overflow-hidden border-t border-white sm:h-24 lg:h-28 print:hidden">
        {/* Taller than its frame: the water fades at its near end, and the page ends before that. */}
        <LiveSea className="absolute inset-x-0 top-0 h-[150%]" sunX={0.5} sunLift={-0.2} warmth={0} />
      </div>
    </footer>
  );
}
