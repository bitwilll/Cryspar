import type { Metadata } from "next";
import { LegacyView } from "@/components/portal/legacy/LegacyView";
import { listPeople, readPlan } from "@/server/core/member";
import { requireMember } from "@/server/viewer";

export const metadata: Metadata = { title: "Legacy" };

export default async function LegacyPage() {
  const { db, viewer } = await requireMember("/portal/legacy");
  const [{ legacy, updatedAt }, people] = await Promise.all([
    readPlan(db, viewer.id),
    listPeople(db, viewer.id),
  ]);
  return <LegacyView legacy={legacy} updatedAt={updatedAt} people={people} name={viewer.name} />;
}
