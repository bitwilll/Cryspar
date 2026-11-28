import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/*
 * Line icons for the section nav. One weight (1.5px), round joins, drawn on a
 * 20px grid to sit beside the Cryspar mark.
 */

function Icon({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-5 flex-none", className)}
    >
      {children}
    </svg>
  );
}

type IconProps = { className?: string };

/** A sun on the horizon. */
export function OverviewIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M2.75 12.5h14.5" />
      <path d="M6 12.5a4 4 0 0 1 8 0" />
      <path d="M6.5 15.75h7" />
    </Icon>
  );
}

/** A storage vessel with its liquid line. */
export function VaultIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M8 2.75h4" />
      <path d="M8.5 2.75v1.9c0 1.3-3 1.6-3 3.7v6.9a2 2 0 0 0 2 2h5a2 2 0 0 0 2-2v-6.9c0-2.1-3-2.4-3-3.7v-1.9" />
      <path d="M5.5 10.75h9" />
    </Icon>
  );
}

/** One path that becomes two: a plan for both outcomes. */
export function LegacyIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M10 17.25v-4.5" />
      <path d="M10 12.75c0-4-4.75-3.5-4.75-8" />
      <path d="M10 12.75c0-4 4.75-3.5 4.75-8" />
      <circle cx="5.25" cy="3.5" r="1" />
      <circle cx="14.75" cy="3.5" r="1" />
    </Icon>
  );
}

export function DocumentsIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M6 2.75h5.25L15 6.5v9.75a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3.75a1 1 0 0 1 1-1Z" />
      <path d="M11.25 2.75V6.5H15" />
      <path d="M7.75 10.5h4.5M7.75 13.5h4.5" />
    </Icon>
  );
}

export function LettersIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M3.75 4.75h12.5a1 1 0 0 1 1 1v8.5a1 1 0 0 1-1 1H3.75a1 1 0 0 1-1-1v-8.5a1 1 0 0 1 1-1Z" />
      <path d="m3 5.5 7 5.5 7-5.5" />
    </Icon>
  );
}
