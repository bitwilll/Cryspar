import type { Metadata } from "next";
import { LettersView } from "@/components/portal/letters/LettersView";
import { sample } from "@/lib/account/sample";

export const metadata: Metadata = { title: "Letters" };

export default function TourLettersPage() {
  const letters = sample.letters.map(({ body, ...letter }) => ({ ...letter, opening: letter.sealedAt ? "" : body }));
  return <LettersView letters={letters} people={sample.people} />;
}
