import type { Metadata } from "next";
import { MemberList } from "@/components/admin/MemberList";
import { STAGES } from "@/lib/account/model";
import { queryOf } from "@/lib/account/routes";
import { oneOf } from "@/lib/input";
import { listMembers, readAdminOverview } from "@/server/core/admin";
import { requireTeam } from "@/server/viewer";

export const metadata: Metadata = { title: "Members" };

export default async function MembersPage({ searchParams }: PageProps<"/admin/members">) {
  const asked = await searchParams;
  const { db } = await requireTeam(`/admin/members?${queryOf(asked)}`);
  const stage = oneOf(asked.stage, STAGES);
  const [members, { byStage }] = await Promise.all([
    listMembers(db, { stage: stage ?? undefined }),
    readAdminOverview(db),
  ]);
  return <MemberList members={members} stage={stage} byStage={byStage} closed={asked.closed !== undefined} />;
}
