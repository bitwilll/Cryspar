import type { Metadata } from "next";
import { PeopleView } from "@/components/portal/people/PeopleView";
import { sample } from "@/lib/account/sample";

export const metadata: Metadata = { title: "People" };

export default function TourPeoplePage() {
  return <PeopleView people={sample.people} />;
}
