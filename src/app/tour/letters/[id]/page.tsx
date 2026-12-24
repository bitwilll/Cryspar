import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LetterRoom } from "@/components/portal/letters/LetterRoom";
import { sample } from "@/lib/account/sample";

export const metadata: Metadata = { title: "A letter" };

export function generateStaticParams() {
  return sample.letters.map(({ id }) => ({ id }));
}

export default async function TourLetterPage({ params }: PageProps<"/tour/letters/[id]">) {
  const { id } = await params;
  const letter = sample.letters.find((each) => each.id === id);
  if (!letter) notFound();
  return <LetterRoom key={letter.id} letter={letter} callName={sample.viewer.callName} />;
}
