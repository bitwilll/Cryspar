import type { Metadata } from "next";
import { PeopleView } from "@/components/portal/people/PeopleView";
import { listPeople } from "@/server/core/member";
import { requireMember } from "@/server/viewer";

export const metadata: Metadata = { title: "People" };

export default async function PeoplePage() {
  const { db, viewer } = await requireMember("/portal/people");
  return <PeopleView people={await listPeople(db, viewer.id)} />;
}
