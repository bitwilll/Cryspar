import { Section, SectionHeading } from "@/components/ui";
import type { HopeContent } from "@/content/types";
import { LinkRow, titleId } from "../HopeParts";

/**
 * 8. Words for when someone asks: three sentences a visitor could say aloud
 * to a spouse, a friend or an adviser. The first two match claims sourced
 * above; the third is the visitor's own choice, and the lede says so.
 * Set as speech, with the opening mark hung in the margin, and no rule
 * beside it: the ruled aside is kept for the site's formal statements. Then
 * how to begin the conversation (/families#talking), and the consultation to
 * bring them to.
 */
export function WordsSection({ words }: { words: NonNullable<HopeContent["words"]> }) {
  const id = titleId(words.anchor);
  const invitation = { href: "/consultation", label: words.invitation.replace(/\.$/, "") };

  return (
    <Section id={words.anchor} aria-labelledby={id} rule>
      <SectionHeading id={id} title={words.title}>
        {words.lede}
      </SectionHeading>

      <p className="mt-12 max-w-[36rem] -indent-[0.42em] font-serif text-[1.375rem] leading-[1.5] font-light text-abyss sm:text-[1.5rem] lg:mt-16">
        “{words.lines.join(" ")}”
      </p>

      <LinkRow links={[words.link, invitation]} className="mt-10" />
    </Section>
  );
}
