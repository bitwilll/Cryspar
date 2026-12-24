"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, type ReactNode, use, useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { AllSectionsIcon, CloseIcon } from "./icons";
import { type NavGroup, navigation, type NavItem, type NavName } from "./nav";

type Parts = { who?: ReactNode; foot?: ReactNode; strip?: ReactNode };

const ShellContext = createContext<Parts>({});

/** Hands the parts of the shell to the list of all sections, which shows them on small screens. */
export function ShellParts({ children, ...parts }: Parts & { children: ReactNode }) {
  return <ShellContext value={parts}>{children}</ShellContext>;
}

const PLACE: Record<NavName, string> = {
  portal: "Member portal",
  tour: "Tour of the member portal",
  admin: "Admin portal",
};

/** An overview is current only on its own page; every other section includes what is under it. */
function isCurrent(pathname: string, href: string) {
  if (/^\/(portal|tour|admin)$/.test(href)) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Count({
  count,
  deep = false,
  className,
}: {
  count: number;
  deep?: boolean;
  className?: string;
}) {
  if (count < 1) return null;
  return (
    <span
      className={cn(
        "tabular grid h-[1.55em] min-w-[1.55em] place-items-center rounded-full px-[0.45em] text-[length:calc(var(--unit,1rem)*0.8125)] leading-none font-semibold",
        deep ? "bg-dawn text-abyss" : "bg-tide text-white",
        className,
      )}
    >
      <span>
        {count > 99 ? "99+" : count}
        <span className="sr-only"> waiting</span>
      </span>
    </span>
  );
}

/** The section's sign. Where you are, it stands in the light. */
function Sign({ Icon, current }: { Icon: NavItem["Icon"]; current: boolean }) {
  return (
    <span
      className={cn(
        "relative grid size-[calc(var(--unit,1rem)*1.75)] flex-none place-items-center rounded-full",
        current &&
          "bg-[radial-gradient(closest-side,var(--color-dawn)_55%,color-mix(in_srgb,var(--color-dawn)_0%,transparent))]",
      )}
    >
      <Icon className="size-[calc(var(--unit,1rem)*1.25)]!" />
    </span>
  );
}

/** The groups of sections, one under the other: in the pane, and in the list of all sections. */
function Groups({
  groups,
  counts,
  pathname,
  onGo,
  className,
}: {
  groups: NavGroup[];
  counts: Record<string, number>;
  pathname: string;
  onGo?: () => void;
  className?: string;
}) {
  return (
    <div className={className}>
      {groups.map((group, index) => (
        <div key={group.label}>
          {/* The first group is the overview alone, which needs no name on screen. */}
          <p className={index === 0 ? "sr-only" : "type-label mb-1 px-3 text-fathom"}>{group.label}</p>
          <ul>
            {group.items.map((item) => {
              const current = isCurrent(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    onClick={onGo}
                    className={cn(
                      "flex min-h-(--row) items-center gap-2.5 rounded-xl py-1 pr-3 pl-2 text-[1rem] transition-colors duration-200 focus-visible:-outline-offset-2",
                      current
                        ? "bg-white font-semibold text-abyss shadow-lift ring-1 ring-abyss/6"
                        : "font-medium text-fathom hover:bg-white/55 hover:text-abyss",
                    )}
                  >
                    <Sign Icon={item.Icon} current={current} />
                    {item.label}
                    <Count count={counts[item.href] ?? 0} className="ml-auto" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** One place in the bar. The team's portal lies in deep water, so its bar does too. */
function tab({ current, deep }: { current: boolean; deep: boolean }) {
  return cn(
    "relative flex min-h-[calc(var(--unit)*3.5)] min-w-[calc(var(--unit)*2.75)] flex-col items-center justify-center gap-0.5 rounded-xl text-[length:calc(var(--unit)*0.8125)] leading-tight whitespace-nowrap transition-colors duration-200",
    current ? "font-semibold" : "font-medium",
    deep ? (current ? "bg-white/95 text-abyss" : "text-haze") : current ? "text-abyss" : "text-fathom",
  );
}

/**
 * The bar along the foot of small screens: the sections people open most, and
 * a list of all of them behind the last button. When you are in a section that
 * only the list has, the last button is the lit one.
 *
 * All five have to fit beside each other. So for whoever reads in larger
 * letters the bar grows as well, but only as far as the screen is wide.
 */
function ThumbBar({
  name,
  counts,
  pathname,
}: {
  name: NavName;
  counts: Record<string, number>;
  pathname: string;
}) {
  const { who, foot, strip } = use(ShellContext);
  const deep = name === "admin";
  const dialog = useRef<HTMLDialogElement>(null);
  const items = navigation[name].flatMap((group) => group.items);
  const near = items.filter((item) => item.near);
  const far = items.filter((item) => !item.near);
  const inFar = far.some((item) => isCurrent(pathname, item.href));
  const waitingInFar = far.reduce((sum, item) => sum + (counts[item.href] ?? 0), 0);
  const close = () => dialog.current?.close();

  // Arriving anywhere finds the list closed, also by the back button.
  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  return (
    // The team's five names are longer.
    <div className={cn("lg:hidden", deep ? "[--unit:min(1rem,4.6vw)]" : "[--unit:min(1rem,5vw)]")}>
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-xl print:hidden",
          deep ? "on-deep border-white/12 bg-abyss/95" : "border-abyss/10 bg-white/85",
        )}
      >
        {strip}
        <ul className="mx-auto flex max-w-[34rem] items-stretch px-1 py-1">
          {near.map((item) => {
            const current = isCurrent(pathname, item.href);
            return (
              <li key={item.href} className="flex-auto">
                <Link
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  className={tab({ current, deep })}
                >
                  <Sign Icon={item.Icon} current={current} />
                  {item.label}
                  <Count
                    count={counts[item.href] ?? 0}
                    deep={deep}
                    className="absolute top-0.5 left-[calc(50%+0.375rem)]"
                  />
                </Link>
              </li>
            );
          })}
          <li className="flex-auto">
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => dialog.current?.showModal()}
              className={cn(tab({ current: inFar, deep }), "w-full")}
            >
              <Sign Icon={AllSectionsIcon} current={inFar} />
              More
              <Count
                count={waitingInFar}
                deep={deep}
                className="absolute top-0.5 left-[calc(50%+0.375rem)]"
              />
            </button>
          </li>
        </ul>
      </div>

      <dialog
        ref={dialog}
        aria-label="All sections"
        onClick={(event) => {
          // A click that lands on the dialog itself is a click beside the sheet.
          if (event.target === event.currentTarget) close();
        }}
        className={cn(
          "mx-auto mt-auto mb-0 max-h-[calc(100dvh-3rem)] w-full max-w-[34rem] overflow-y-auto overscroll-contain",
          "rounded-t-[1.5rem] shadow-lift",
          deep ? "on-deep bg-abyss text-white backdrop:bg-trench/60" : "bg-mist text-abyss backdrop:bg-abyss/35",
          "transition-[translate,opacity] duration-300 ease-calm motion-reduce:transition-none",
          "starting:open:translate-y-8 starting:open:opacity-0",
        )}
      >
        <div className="px-3 pt-6 pb-3">
          {who ? <div className="mb-5 px-3">{who}</div> : null}
          <Groups
            groups={navigation[name]}
            counts={counts}
            pathname={pathname}
            onGo={close}
            className="grid gap-(--air) [--unit:1rem]"
          />
          <div
            className={cn(
              "mt-6 flex items-end justify-between gap-4 border-t pt-4 pl-3",
              deep ? "border-white/12" : "border-abyss/10",
            )}
          >
            <div className="min-w-0 pb-2">{foot}</div>
            {/* Where the thumb already is: over the button that opened the list. */}
            <button type="button" onClick={close} className={cn(tab({ current: false, deep }), "flex-none")}>
              <span className="grid size-[calc(var(--unit)*1.75)] place-items-center">
                <CloseIcon />
              </span>
              Close
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

/**
 * The sections of a portal. On large screens they stand in the pane, in named
 * groups; on small ones in a bar under the thumb. `counts` puts a number
 * beside a section, by its address: messages waiting, for example.
 */
export function SectionNav({
  name,
  counts = {},
  className,
}: {
  name: NavName;
  counts?: Record<string, number>;
  className?: string;
}) {
  const pathname = usePathname();
  return (
    <nav
      aria-label={PLACE[name]}
      className={cn(
        // Room at the sides and ends, or the edge of the scrolling part would cut the focus ring.
        "lg:-mx-4 lg:-my-1 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:px-4 lg:py-1",
        className,
      )}
    >
      <Groups
        groups={navigation[name]}
        counts={counts}
        pathname={pathname}
        className="grid gap-(--air) max-lg:hidden"
      />
      <ThumbBar name={name} counts={counts} pathname={pathname} />
    </nav>
  );
}
