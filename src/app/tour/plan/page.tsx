import type { Metadata } from "next";
import { arrangements, terms } from "@/components/portal/plan/tiers";
import { PlanView } from "@/components/portal/plan/PlanView";
import { sample } from "@/lib/account/sample";

export const metadata: Metadata = { title: "Your plan" };

export default function TourPlanPage() {
  return (
    <PlanView
      viewer={sample.viewer}
      answers={sample.plan.answers}
      wishes={sample.plan.wishes}
      updatedAt={sample.plan.updatedAt}
      person={sample.people.find((person) => person.first)?.name ?? null}
      letter={sample.letters[0].title}
      arrangements={arrangements}
      terms={terms}
    />
  );
}
