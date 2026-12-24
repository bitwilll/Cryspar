import type { Metadata } from "next";
import { LettersView } from "@/components/portal/letters/LettersView";
import { OPENING } from "@/components/portal/letters/words";
import { listLetters, listPeople, readOpenings } from "@/server/core/member";
import { requireMember } from "@/server/viewer";

export const metadata: Metadata = { title: "Letters" };

export default async function LettersPage() {
  const { db, viewer } = await requireMember("/portal/letters");
  const [letters, openings, people] = await Promise.all([
    listLetters(db, viewer.id),
    readOpenings(db, viewer.id, OPENING),
    listPeople(db, viewer.id),
  ]);
  return (
    <LettersView
      letters={letters.map((letter) => ({ ...letter, opening: openings.get(letter.id) ?? "" }))}
      people={people.map(({ name, role }) => ({ name, role }))}
    />
  );
}
