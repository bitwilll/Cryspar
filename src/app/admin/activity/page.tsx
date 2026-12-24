import type { Metadata } from "next";
import { ActivityLog } from "@/components/admin/ActivityLog";
import { listActivity } from "@/server/core/admin";
import { requireTeam } from "@/server/viewer";

export const metadata: Metadata = { title: "Activity" };

const MOST = 200;

export default async function ActivityPage() {
  const { db } = await requireTeam("/admin/activity");
  return <ActivityLog entries={await listActivity(db, MOST)} most={MOST} />;
}
