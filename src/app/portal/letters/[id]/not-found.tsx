import { PageHeader } from "@/components/portal/primitives";
import { ButtonLink } from "@/components/ui";

/** An address with no letter: deleted in the meantime, or never this person's. */
export default function LetterNotFound() {
  return (
    <>
      <PageHeader title="This letter is no longer here" className="">
        It may have been deleted in another window. The others are where you left them.
      </PageHeader>
      <ButtonLink href="/portal/letters" className="mt-7">
        Your letters
      </ButtonLink>
    </>
  );
}
