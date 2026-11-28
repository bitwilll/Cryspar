import type { Metadata } from "next";
import { Letters } from "@/components/portal/letters";
import { PageHeader } from "@/components/portal/primitives";

export const metadata: Metadata = {
  title: "Letters",
};

export default function LettersPage() {
  return (
    <>
      <PageHeader title="Letters to the future">
        Words for whoever is there: for yourself, for your family, or for the people who may one
        day wake you.
      </PageHeader>
      <Letters />
    </>
  );
}
