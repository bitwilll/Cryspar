import type { Metadata } from "next";
import { titleOf } from "@/components/portal/letters/words";
import { arrangements, terms } from "@/components/portal/plan/tiers";
import { PlanView } from "@/components/portal/plan/PlanView";
import { listLetters, listPeople, readPlan } from "@/server/core/member";
import { requireMember } from "@/server/viewer";

export const metadata: Metadata = { title: "Your plan" };

export default async function PlanPage() {
  const { db, viewer } = await requireMember("/portal/plan");
  const [plan, people, letters] = await Promise.all([
    readPlan(db, viewer.id),
    listPeople(db, viewer.id),
    listLetters(db, viewer.id),
  ]);
  // The oldest one with something in it: a letter that was emptied again is not begun.
  const letter = letters.filter(({ words }) => words > 0).at(-1);
  return (
    <PlanView
      viewer={viewer}
      answers={plan.answers}
      wishes={plan.wishes}
      updatedAt={plan.updatedAt}
      person={people.find((person) => person.first)?.name ?? null}
      letter={letter ? titleOf(letter) : null}
      arrangements={arrangements}
      terms={terms}
    />
  );
}
