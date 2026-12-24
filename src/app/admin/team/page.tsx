import type { Metadata } from "next";
import { Team } from "@/components/admin/Team";
import { listTeam } from "@/server/core/admin";
import { requireTeam } from "@/server/viewer";

export const metadata: Metadata = { title: "Team" };

export default async function TeamPage() {
  const { db, viewer } = await requireTeam("/admin/team");
  const { team, invites } = await listTeam(db);
  // Who has been invited is the owners' business.
  return (
    <Team team={team} invites={viewer.role === "owner" ? invites : []} viewerId={viewer.id} />
  );
}
