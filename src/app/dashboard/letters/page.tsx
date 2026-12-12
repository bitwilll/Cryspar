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
        Words for whoever is there: for yourself, for your family, or for whoever might read them
        one day.
      </PageHeader>
      <Letters />
    </>
  );
}
