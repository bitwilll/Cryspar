"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ComponentType } from "react";
import { cn } from "@/lib/cn";
import { DocumentsIcon, LegacyIcon, LettersIcon, OverviewIcon, VaultIcon } from "./icons";

const sections: { href: string; label: string; Icon: ComponentType<{ className?: string }> }[] = [
  { href: "/dashboard", label: "Overview", Icon: OverviewIcon },
  { href: "/dashboard/vault", label: "Vault", Icon: VaultIcon },
  { href: "/dashboard/legacy", label: "Legacy", Icon: LegacyIcon },
  { href: "/dashboard/documents", label: "Documents", Icon: DocumentsIcon },
  { href: "/dashboard/letters", label: "Letters", Icon: LettersIcon },
];

function isCurrent(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * The section nav: a column in the rail on large screens, a sideways-scrolling
 * row under the top bar on small ones.
 */
export function SectionNav({ className }: { className?: string }) {
  const pathname = usePathname();
  const listRef = useRef<HTMLUListElement>(null);

  // When the row scrolls sideways, bring the current section into view. Only
  // the row itself is scrolled, never the page.
  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !current || list.scrollWidth <= list.clientWidth) return;
    const start = current.offsetLeft;
    const end = start + current.offsetWidth;
    if (start - 16 < list.scrollLeft) {
      list.scrollLeft = start - 16;
    } else if (end + 44 > list.scrollLeft + list.clientWidth) {
      list.scrollLeft = end + 44 - list.clientWidth;
    }
  }, [pathname]);

  return (
    <nav aria-label="Member portal" className={className}>
      <ul
        ref={listRef}
        className={cn(
          "relative flex gap-1 overflow-x-auto px-4 py-2 sm:px-8",
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          // A fade on the trailing edge says there is more; the spacer lets the last item clear it.
          "max-lg:[mask-image:linear-gradient(to_right,black_calc(100%-2.5rem),transparent)]",
          "after:w-6 after:flex-none after:content-['']",
          "lg:flex-col lg:overflow-visible lg:p-0 lg:after:hidden",
        )}
      >
        {sections.map(({ href, label, Icon }) => {
          const current = isCurrent(pathname, href);
          return (
            <li key={href} className="flex-none">
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex h-11 items-center gap-2.5 rounded-full px-3.5 whitespace-nowrap",
                  "text-[0.9375rem] font-medium transition-colors duration-200 lg:rounded-xl lg:px-3",
                  current
                    ? "glass text-abyss"
                    : "border border-transparent text-fathom hover:bg-white/45 hover:text-abyss",
                )}
              >
                <Icon />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
