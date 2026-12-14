"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Logo } from "@/components/Logo";
import { buttonStyles } from "@/components/ui";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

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

/**
 * The header. From `xl` the main navigation, a "More" list of the guides
 * (`site.explore`), the portal and the consultation sit in the bar. Below `xl` a menu button opens a sheet with three groups:
 * the main navigation, the guides that go further (`site.explore`, the same
 * list as the footer's Explore column), and the member links with the
 * consultation; from `md` the first group fills the left half of the sheet
 * and the other two the right. From `sm` the consultation also stays in the
 * bar beside the menu button, so it is one tap away at every size.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const scrolled = useScrolled();
  const menuId = useId();
  const exploreId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  /*
   * The menu remembers the page it was opened on. Arriving anywhere else, by
   * a link, the back button or a restored route, finds it closed.
   */
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn === pathname;

  /* The desktop "More" list closes the same way: any other page finds it shut. */
  const moreId = useId();
  const moreRef = useRef<HTMLDivElement>(null);
  const [moreOn, setMoreOn] = useState<string | null>(null);
  const moreOpen = moreOn === pathname;

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMoreOn(null);
    };
    const onPointer = (event: PointerEvent) => {
      if (!moreRef.current?.contains(event.target as Node)) setMoreOn(null);
    };
    const onFocus = (event: FocusEvent) => {
      if (!moreRef.current?.contains(event.target as Node)) setMoreOn(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("focusin", onFocus);
    };
  }, [moreOpen]);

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
    window.addEventListener("keydown", onKey);

    return () => {
      behind.forEach((element) => element?.removeAttribute("inert"));
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const close = () => setOpenedOn(null);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50",
        // The open menu is a solid sheet: nothing behind it may show through.
        open ? "bg-mist" : "transition-[background-color,box-shadow] duration-300",
        !open && scrolled && "bg-white/78 shadow-[0_1px_0_rgb(11_57_84/0.08)] backdrop-blur-xl",
        !open && !scrolled && "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-(--header-h) w-full max-w-[78rem] items-center justify-between px-6 sm:px-8 lg:px-12">
        <Link
          href="/"
          aria-label="Cryspar home"
          className="-ml-1 rounded-md p-1 text-abyss"
          onClick={close}
        >
          <Logo />
        </Link>

        {/*
         * The container stops growing at 78rem, so the bar is as full at
         * 1536px as at 1280px: one gap for every width. The portal sits
         * closer to the consultation than to the navigation, so the bar reads
         * as two groups.
         */}
        <nav aria-label="Main" className="hidden items-center gap-6 xl:flex">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(item.href) ? "page" : undefined}
              className={cn(
                "relative py-2 text-[0.9688rem] font-medium text-abyss/85 transition-colors hover:text-abyss",
                "after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:bg-abyss after:transition-transform after:duration-300",
                isCurrent(item.href) ? "text-abyss after:scale-x-100" : "after:scale-x-0",
              )}
            >
              {item.label}
            </Link>
          ))}
          {/* The guides that go further, behind one button so the bar stays one line. */}
          <div ref={moreRef} className="relative">
            <button
              type="button"
              aria-expanded={moreOpen}
              aria-controls={moreId}
              onClick={() => setMoreOn(moreOpen ? null : pathname)}
              className={cn(
                "inline-flex items-center gap-1.5 py-2 text-[0.9688rem] font-medium transition-colors hover:text-abyss",
                moreOpen || site.explore.some((item) => isCurrent(item.href))
                  ? "text-abyss"
                  : "text-abyss/85",
              )}
            >
              More
              <svg
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={cn("size-3 transition-transform duration-200", moreOpen && "rotate-180")}
              >
                <path d="M2.5 4.5 6 8l3.5-3.5" />
              </svg>
            </button>
            <ul
              id={moreId}
              hidden={!moreOpen}
              className="absolute top-full right-0 mt-2 w-56 rounded-2xl border border-abyss/8 bg-white p-2 shadow-[0_18px_40px_-18px_rgb(11_57_84/0.35)]"
            >
              {site.explore.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isCurrent(item.href) ? "page" : undefined}
                    onClick={() => setMoreOn(null)}
                    className="block rounded-xl px-3.5 py-2.5 text-[0.9688rem] font-medium text-abyss/85 transition-colors hover:bg-mist hover:text-abyss aria-[current=page]:text-tide"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="hidden items-center gap-5 xl:flex">
          <Link
            href={site.portal.href}
            className="text-[0.9688rem] font-medium text-abyss/85 transition-colors hover:text-abyss"
          >
            {site.portal.label}
          </Link>
          <Link href={site.consultation.href} className={buttonStyles({ size: "sm" })}>
            {site.consultation.label}
          </Link>
        </div>

        <div className="flex items-center gap-3 xl:hidden">
          {/* The sheet carries its own consultation button, so this one steps aside while it is open. */}
          {open ? null : (
            <Link
              href={site.consultation.href}
              className={buttonStyles({ size: "sm", className: "max-sm:hidden" })}
            >
              {site.consultation.label}
            </Link>
          )}
          <button
            ref={toggleRef}
            type="button"
            className="-mr-2 inline-flex size-11 items-center justify-center rounded-full text-abyss"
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
        className="h-[calc(100dvh-var(--header-h))] overflow-y-auto border-t border-abyss/8 xl:hidden"
      >
        {/*
         * The same container as the bar, so the groups line up under the
         * logo. On phones, one column: the main navigation, the guides that go
         * further, then the consultation and the portal. From `md` the main
         * navigation takes the left half and the rest the right, so a tablet
         * shows every link at once.
         */}
        <div className="mx-auto grid w-full max-w-[78rem] px-6 pt-2 pb-10 sm:px-8 md:grid-cols-2 md:gap-x-12 md:pt-5 lg:px-12">
          <nav aria-label="Main menu" className="max-w-[36rem] md:max-w-none">
            {/* The main navigation, as in the bar on wide screens. */}
            <ul>
              {site.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isCurrent(item.href) ? "page" : undefined}
                    onClick={close}
                    className="block border-b border-abyss/8 py-3.5 font-serif text-[1.5rem] leading-tight font-light text-abyss aria-[current=page]:text-tide"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="max-w-[36rem] md:max-w-[22rem]">
            {/* The guides that go further: the footer's Explore column. Two by two on phones. */}
            <nav aria-labelledby={exploreId} className="mt-8 md:mt-0">
              <p id={exploreId} className="type-label text-fathom md:pt-4">
                Explore
              </p>
              <ul className="mt-2 grid grid-cols-2 gap-x-6 md:mt-3 md:grid-cols-1">
                {site.explore.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isCurrent(item.href) ? "page" : undefined}
                      onClick={close}
                      className="block py-2.5 text-[1.0625rem] text-abyss aria-[current=page]:text-tide"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-8 border-t border-abyss/8 pt-7 md:mt-7">
              <Link
                href={site.consultation.href}
                onClick={close}
                className={buttonStyles({ className: "w-full" })}
              >
                {site.consultation.label}
              </Link>
              <p className="mt-5 text-center">
                <Link
                  href={site.portal.href}
                  onClick={close}
                  aria-current={isCurrent(site.portal.href) ? "page" : undefined}
                  className="text-[1rem] font-medium text-abyss/85 underline decoration-tide/40 underline-offset-4 hover:text-abyss"
                >
                  {site.portal.label}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
