import { redirect } from "next/navigation";
import { Overview } from "@/components/admin/Overview";
import { whoWaits } from "@/components/admin/waiting";
import {
  hasOwner,
  listActivity,
  listConsultations,
  listMembers,
  listThreads,
  readAdminOverview,
} from "@/server/core/admin";
import { listVoicesForReview } from "@/server/core/voices";
import { requireMember, requireTeam } from "@/server/viewer";

export default async function AdminPage() {
  const signed = await requireMember("/admin");
  // Until Cryspar has an owner, this is where the first one begins.
  if (signed.viewer.role === "member" && !(await hasOwner(signed.db))) redirect("/admin/setup");
  const { db } = await requireTeam("/admin");

  const [overview, requests, threads, voices, agreements, activity] = await Promise.all([
    readAdminOverview(db),
    listConsultations(db, { state: "new" }),
    listThreads(db),
    listVoicesForReview(db),
    listMembers(db, { stage: "agreement" }),
    listActivity(db, 6),
  ]);
  return (
    <Overview
      overview={overview}
      waits={whoWaits(requests, threads.filter(({ unread }) => unread > 0))}
      voices={voices.filter(({ state }) => state === "submitted").reverse()}
      agreements={agreements}
      activity={activity}
    />
  );
}
