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

export function SiteHeader() {
  const pathname = usePathname();
  const scrolled = useScrolled();
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  /*
   * The menu remembers the page it was opened on. Arriving anywhere else, by
   * a link, the back button or a restored route, finds it closed.
   */
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn === pathname;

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

        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex xl:gap-9">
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
        </nav>

        <div className="hidden items-center gap-5 lg:flex xl:gap-6">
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

        <button
          ref={toggleRef}
          type="button"
          className="-mr-2 inline-flex size-11 items-center justify-center rounded-full text-abyss lg:hidden"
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

      <div
        id={menuId}
        hidden={!open}
        className="h-[calc(100dvh-var(--header-h))] overflow-y-auto border-t border-abyss/8 px-6 pt-4 pb-10 sm:px-8 lg:hidden"
      >
        <nav aria-label="Main menu" className="flex flex-col">
          {[...site.nav, site.portal].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(item.href) ? "page" : undefined}
              onClick={close}
              className="border-b border-abyss/8 py-4 font-serif text-[1.625rem] font-light text-abyss"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          href={site.consultation.href}
          onClick={close}
          className={buttonStyles({ className: "mt-7 w-full" })}
        >
          {site.consultation.label}
        </Link>
      </div>
    </header>
  );
}
