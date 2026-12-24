"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { buttonStyles } from "@/components/ui";
import { site } from "@/content/site";
import { SIGNED_IN_HINT } from "@/lib/account/routes";
import { cn } from "@/lib/cn";

type HeaderLink = { href: string; label: string };

/** A link in the bar: ink over the sky, light over deep water. */
const BAR_LINK =
  "text-abyss/85 transition-colors duration-300 hover:text-abyss group-data-deep/bar:text-white/85 group-data-deep/bar:hover:text-white";

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

/** True once the page has moved, so the header can pick up a surface. */
function useScrolled(): boolean {
  return useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 8,
    () => false,
  );
}

/** What lies behind the bar changes as the page moves, and when a scene turns from night to day under it. */
function subscribeToBehind(onChange: () => void) {
  const stop = subscribeToScroll(onChange);
  const scenes = new MutationObserver(onChange);
  const content = document.getElementById("content");
  if (content) scenes.observe(content, { subtree: true, attributeFilter: ["class"] });
  return () => {
    stop();
    scenes.disconnect();
  };
}

/** Whether a section of deep water lies behind the middle of the bar. */
function overDeep(): boolean {
  const middle = 36;
  return Array.from(document.querySelectorAll("#content .on-deep")).some((element) => {
    const { top, bottom, width } = element.getBoundingClientRect();
    // A button can be on-deep too. Only what runs under the whole bar counts.
    return top <= middle && bottom > middle && width >= window.innerWidth * 0.9;
  });
}

/** Someone may sign in or out in another tab, or come back to a page the browser kept. */
function subscribeToReturn(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  window.addEventListener("pageshow", onChange);
  return () => {
    document.removeEventListener("visibilitychange", onChange);
    window.removeEventListener("pageshow", onChange);
  };
}

/**
 * Whether this browser is signed in, from the hint beside the session cookie.
 * The page is prerendered and the same for everyone, so it is only known here.
 */
function useSignedIn(): boolean {
  return useSyncExternalStore(
    subscribeToReturn,
    () => document.cookie.split("; ").some((cookie) => cookie.startsWith(`${SIGNED_IN_HINT}=`)),
    () => false,
  );
}

/** "Sign in", or "My portal". It is always as wide as the longer of the two, so nothing beside it moves. */
function AccountLink({ className, onClick }: { className?: string; onClick?: () => void }) {
  const link = useSignedIn() ? site.myPortal : site.signIn;
  return (
    <Link href={link.href} onClick={onClick} className={cn("inline-grid", className)}>
      {[site.signIn, site.myPortal].map(({ label }) => (
        <span key={label} className={cn("col-start-1 row-start-1", label !== link.label && "invisible")}>
          {label}
        </span>
      ))}
    </Link>
  );
}

/**
 * The bar, and the menu that stands in for it on small screens. The bar holds
 * the five pages a visitor should not have to look for, the way in for members
 * and the consultation. The menu holds every page there is, in the groups the
 * footer uses. From `sm` the consultation also stays in the bar beside the
 * menu button, so it is one tap away at every size.
 */
export function HeaderBar({
  begin,
  accounts,
}: {
  begin: HeaderLink;
  /** Whether there are accounts to sign in to. Until then the tour of the portal stands in that place. */
  accounts: boolean;
}) {
  const pathname = usePathname();
  const scrolled = useScrolled();
  const belowIsDeep = useSyncExternalStore(subscribeToBehind, overDeep, () => false);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  /*
   * The menu remembers the page it was opened on. Arriving anywhere else, by
   * a link, the back button or a restored route, closes it for good.
   */
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  if (openedOn !== null && openedOn !== pathname) setOpenedOn(null);
  const open = openedOn === pathname;
  // Over deep water the bar is deep glass with light words, as everything there is.
  const deep = belowIsDeep && scrolled && !open;

  useEffect(() => {
    if (!open) return;

    // While the sheet covers the page, nothing behind it can be reached.
    const behind = [document.getElementById("content"), document.querySelector("footer")];
    behind.forEach((element) => element?.setAttribute("inert", ""));
    document.documentElement.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenedOn(null);
      toggleRef.current?.focus();
    };
    // Turned to landscape, a tablet has the whole bar, and no button to close the menu with.
    const wide = window.matchMedia("(min-width: 70rem)");
    const onWide = () => wide.matches && setOpenedOn(null);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);

    return () => {
      behind.forEach((element) => element?.removeAttribute("inert"));
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const current = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined;
  const close = () => setOpenedOn(null);

  return (
    <header
      data-deep={deep || undefined}
      className={cn(
        // Without scripts it could not turn solid over what it passes, and on paper it would stand on every sheet.
        "group/bar fixed inset-x-0 top-0 z-50 noscript:absolute print:absolute print:bg-transparent",
        // The open menu is a solid sheet: nothing behind it may show through.
        open ? "bg-mist" : "transition-[background-color,box-shadow] duration-300",
        !open && scrolled && "backdrop-blur-xl",
        !open && scrolled && !deep && "bg-white/78 shadow-[0_1px_0_rgb(11_57_84/0.08)]",
        deep && "on-deep bg-abyss/70 shadow-[0_1px_0_rgb(255_255_255/0.1)]",
      )}
    >
      <div className="mx-auto flex h-(--header-h) w-full max-w-[78rem] items-center justify-between px-6 sm:px-8 lg:px-12">
        <Link
          href="/"
          aria-label="Cryspar home"
          className="-ml-1 flex min-h-11 items-center rounded-md p-1 text-abyss transition-colors duration-300 group-data-deep/bar:text-white print:text-abyss!"
          onClick={close}
        >
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 min-[70rem]:flex xl:gap-9">
          {site.nav.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={current(href)}
              className={cn(
                "relative py-2 text-[1rem] font-medium",
                BAR_LINK,
                "aria-[current=page]:text-abyss group-data-deep/bar:aria-[current=page]:text-white",
                "after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 aria-[current=page]:after:scale-x-100",
              )}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-5 min-[70rem]:flex">
          {accounts ? (
            <AccountLink className={cn("justify-items-end py-2 text-[1rem] font-medium", BAR_LINK)} />
          ) : (
            <Link href={site.portalShort.href} className={cn("py-2 text-[1rem] font-medium", BAR_LINK)}>
              {site.portalShort.label}
            </Link>
          )}
          <Link
            href={site.consultation.href}
            className={buttonStyles({ size: "sm", variant: deep ? "on-deep" : "primary" })}
          >
            {site.consultation.label}
          </Link>
        </div>

        <div className="flex items-center gap-3 min-[70rem]:hidden print:hidden">
          {/* The sheet carries its own consultation button, so this one steps aside while it is open. */}
          {open ? null : (
            <Link
              href={site.consultation.href}
              className={buttonStyles({
                size: "sm",
                variant: deep ? "on-deep" : "primary",
                className: "max-sm:hidden",
              })}
            >
              {site.consultation.label}
            </Link>
          )}
          <button
            ref={toggleRef}
            type="button"
            className="-mr-2 inline-flex size-11 items-center justify-center rounded-full text-abyss transition-colors duration-300 group-data-deep/bar:text-white noscript:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpenedOn(open ? null : pathname)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
              className="size-6"
            >
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8.5h16M4 15.5h16" />}
            </svg>
          </button>
        </div>
      </div>

      <div
        id={menuId}
        hidden={!open}
        className="h-[calc(100dvh-var(--header-h))] overflow-y-auto border-t border-abyss/8 min-[70rem]:hidden"
      >
        {/* On phones one column, on tablets two, so that every link is there at once. */}
        <div className="mx-auto grid min-h-full w-full max-w-[78rem] content-start gap-x-12 px-6 pt-2 pb-8 sm:px-8 md:grid-cols-2 md:pt-6 lg:px-12">
          <nav aria-label="Main menu">
            <ul>
              {site.nav.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={current(href)}
                    onClick={close}
                    className="block border-b border-abyss/10 py-3 font-serif text-[1.625rem] leading-[1.2] font-light text-abyss aria-[current=page]:text-tide"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-6 flex flex-col md:mt-0">
            <MenuGroup title="Explore">
              {site.explore.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={current(href)}
                    onClick={close}
                    className="inline-flex min-h-11 items-center text-[1.0625rem] text-abyss aria-[current=page]:text-tide"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </MenuGroup>
            <MenuGroup title="Members">
              {accounts ? (
                <li>
                  <AccountLink
                    onClick={close}
                    className="min-h-11 content-center text-[1.0625rem] text-abyss"
                  />
                </li>
              ) : null}
              <li>
                <Link
                  href={site.portal.href}
                  aria-current={current(site.portal.href)}
                  onClick={close}
                  className="inline-flex min-h-11 items-center text-[1.0625rem] text-abyss aria-[current=page]:text-tide"
                >
                  {site.portal.label}
                </Link>
              </li>
            </MenuGroup>

            <div className="mt-6 text-center">
              <Link
                href={site.consultation.href}
                onClick={close}
                className={buttonStyles({ className: "w-full" })}
              >
                {site.consultation.label}
              </Link>
              {begin.href === site.portal.href ? null : (
                <Link
                  href={begin.href}
                  onClick={close}
                  className="mt-2 inline-flex min-h-11 items-center font-medium text-abyss underline decoration-tide/40 underline-offset-4"
                >
                  {begin.label}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function MenuGroup({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <nav aria-labelledby={id} className="mb-3">
      <p id={id} className="type-small text-fathom">
        {title}
      </p>
      {/* As wide as the longest label on each side, so both stay on one line from 360 px up. */}
      <ul className="mt-1 grid grid-cols-[minmax(7.125rem,1fr)_minmax(0,11.75rem)] gap-x-3">
        {children}
      </ul>
    </nav>
  );
}
