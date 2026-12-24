import type { Metadata } from "next";
import { LegacyView } from "@/components/portal/legacy/LegacyView";
import { sample } from "@/lib/account/sample";

export const metadata: Metadata = { title: "Legacy" };

export default function TourLegacyPage() {
  const { legacy, updatedAt } = sample.plan;
  return <LegacyView legacy={legacy} updatedAt={updatedAt} people={sample.people} name={sample.viewer.name} />;
}
