import type { ComponentType } from "react";
import {
  AccountIcon,
  ActivityIcon,
  ConsultationsIcon,
  DocumentsIcon,
  LegacyIcon,
  LettersIcon,
  MembersIcon,
  MessagesIcon,
  OverviewIcon,
  PeopleIcon,
  PlanIcon,
  TeamIcon,
  VoicesIcon,
} from "./icons";

/** The sections of the member portal, the tour and the admin portal, in order. */
export type NavItem = {
  href: string;
  label: string;
  Icon: ComponentType<{ className?: string }>;
  /** In the bar under the thumb on small screens. The others are one tap further. */
  near?: true;
};
export type NavGroup = { label: string; items: NavItem[] };
export type NavName = "portal" | "tour" | "admin";

function memberSections(base: "/portal" | "/tour"): NavGroup[] {
  return [
    { label: "Home", items: [{ href: base, label: "Overview", Icon: OverviewIcon, near: true }] },
    {
      label: "Your plan",
      items: [
        { href: `${base}/plan`, label: "Plan", Icon: PlanIcon, near: true },
        { href: `${base}/people`, label: "People", Icon: PeopleIcon },
        { href: `${base}/legacy`, label: "Legacy", Icon: LegacyIcon },
        { href: `${base}/letters`, label: "Letters", Icon: LettersIcon, near: true },
      ],
    },
    {
      label: "With Cryspar",
      items: [
        { href: `${base}/documents`, label: "Documents", Icon: DocumentsIcon },
        { href: `${base}/messages`, label: "Messages", Icon: MessagesIcon, near: true },
      ],
    },
  ];
}

export const navigation: Record<NavName, NavGroup[]> = {
  portal: [
    ...memberSections("/portal"),
    {
      label: "Your account",
      items: [{ href: "/portal/account", label: "Account", Icon: AccountIcon }],
    },
  ],
  tour: memberSections("/tour"),
  admin: [
    { label: "Home", items: [{ href: "/admin", label: "Overview", Icon: OverviewIcon, near: true }] },
    {
      label: "People",
      items: [
        { href: "/admin/consultations", label: "Consultations", Icon: ConsultationsIcon, near: true },
        { href: "/admin/members", label: "Members", Icon: MembersIcon, near: true },
        { href: "/admin/messages", label: "Messages", Icon: MessagesIcon, near: true },
      ],
    },
    {
      label: "Website",
      items: [{ href: "/admin/voices", label: "Voices", Icon: VoicesIcon }],
    },
    {
      label: "Cryspar",
      items: [
        { href: "/admin/team", label: "Team", Icon: TeamIcon },
        { href: "/admin/activity", label: "Activity", Icon: ActivityIcon },
      ],
    },
  ],
};
