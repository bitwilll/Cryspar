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

/** A list with its first line lit. */
export function PlanIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="4.75" cy="5.25" r="1.5" />
      <path d="M9 5.25h8.25M9 10h8.25M9 14.75h5" />
      <path d="M4 10h1.5M4 14.75h1.5" />
    </Icon>
  );
}

export function PeopleIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="7.5" cy="6.75" r="2.75" />
      <path d="M2.5 16.25c0-2.9 2.2-4.75 5-4.75s5 1.85 5 4.75" />
      <path d="M12.75 4.4a2.6 2.6 0 0 1 0 4.7M14.5 12.1c1.8.6 3 2.1 3 4.15" />
    </Icon>
  );
}

/** Two lines of talk over water. */
export function MessagesIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4 3.75h12a1.25 1.25 0 0 1 1.25 1.25v7.5A1.25 1.25 0 0 1 16 13.75h-5.25L7 17v-3.25H4a1.25 1.25 0 0 1-1.25-1.25V5A1.25 1.25 0 0 1 4 3.75Z" />
      <path d="M6.25 7.25h7.5M6.25 10.25h4.5" />
    </Icon>
  );
}

/** A passkey: a ring and its teeth. */
export function AccountIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="7" cy="7" r="3.75" />
      <path d="m9.75 9.75 6.5 6.5M13.25 13.25l1.75-1.75M15.25 15.25 17 13.5" />
    </Icon>
  );
}

export function ConsultationsIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M4.25 4.5h11.5a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4.25a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1Z" />
      <path d="M3.25 8.25h13.5M6.75 2.75V6M13.25 2.75V6" />
      <circle cx="10" cy="12.25" r="1.5" />
    </Icon>
  );
}

export function MembersIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="10" cy="6.5" r="3" />
      <path d="M4 17c0-3.4 2.6-5.5 6-5.5s6 2.1 6 5.5" />
    </Icon>
  );
}

export function VoicesIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M8.5 5.25C5.75 6 4 8 4 11v3.75h4.5V10.5H6.25" />
      <path d="M16.5 5.25C13.75 6 12 8 12 11v3.75h4.5V10.5h-2.25" />
    </Icon>
  );
}

export function TeamIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M10 2.75 16 5v4.5c0 3.7-2.4 6.4-6 7.75-3.6-1.35-6-4.05-6-7.75V5l6-2.25Z" />
      <path d="m7.25 9.75 2 2 3.5-3.75" />
    </Icon>
  );
}

export function ActivityIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="10" cy="10" r="7.25" />
      <path d="M10 5.75V10l2.75 2" />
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

/** Every section, as marks on still water. */
export function AllSectionsIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M3.75 6.25h12.5M3.75 10h12.5M3.75 13.75h7.5" />
    </Icon>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="m5 5 10 10M15 5 5 15" />
    </Icon>
  );
}
