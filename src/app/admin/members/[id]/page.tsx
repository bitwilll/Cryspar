import type { Metadata } from "next";
import { MemberPage, NoSuchMember } from "@/components/admin/MemberPage";
import { isId } from "@/lib/input";
import { listActivity, readMemberFile } from "@/server/core/admin";
import { listVoicesForReview } from "@/server/core/voices";
import { canTellMembers } from "@/server/delivery";
import { requireTeam } from "@/server/viewer";

/** The name stays out of the title, and so out of the browser's history. */
export const metadata: Metadata = { title: "A member’s file" };

/** How many of the log's latest lines about them the file shows. */
const SHOWN = 5;

export default async function MemberFilePage({ params }: PageProps<"/admin/members/[id]">) {
  const { id } = await params;
  const { db, viewer } = await requireTeam(isId(id) ? `/admin/members/${id}` : "/admin/members");
  const file = isId(id) ? await readMemberFile(db, id) : null;
  if (!file) return <NoSuchMember />;

  const [activity, voices] = await Promise.all([
    listActivity(db, SHOWN, file.member.reference),
    listVoicesForReview(db),
  ]);
  return (
    <MemberPage
      key={id}
      file={file}
      role={viewer.role}
      activity={activity}
      emails={canTellMembers()}
      voiceWaiting={
        voices.find(({ memberId, state }) => memberId === id && state === "submitted")?.id ?? null
      }
    />
  );
}
