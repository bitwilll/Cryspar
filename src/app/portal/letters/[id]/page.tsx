import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LetterRoom } from "@/components/portal/letters/LetterRoom";
import { isId } from "@/lib/input";
import { readLetter } from "@/server/core/member";
import { requireMember } from "@/server/viewer";

export const metadata: Metadata = { title: "A letter" };

export default async function LetterPage({ params }: PageProps<"/portal/letters/[id]">) {
  const { id } = await params;
  const { db, viewer } = await requireMember(`/portal/letters/${id}`);
  const letter = isId(id) ? await readLetter(db, viewer.id, id) : null;
  if (!letter) notFound();
  return <LetterRoom key={letter.id} letter={letter} callName={viewer.callName} />;
}
