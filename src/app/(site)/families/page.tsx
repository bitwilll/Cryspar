import { FamilyTree } from "@/components/art/families/FamilyTree";
import { DisagreeSection } from "@/components/site/families/DisagreeSection";
import { GainsSection } from "@/components/site/families/GainsSection";
import { LettersSection } from "@/components/site/families/LettersSection";
import { SourcesSection } from "@/components/site/families/SourcesSection";
import { TalkingSection } from "@/components/site/families/TalkingSection";
import { TogetherSection } from "@/components/site/families/TogetherSection";
import { MemberVoices } from "@/components/site/MemberVoices";
import { ClosingCall, PageIntro } from "@/components/site/PageParts";
import { TextLink } from "@/components/ui";
import { families } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: families.meta.title,
  description: families.meta.description,
  path: "/families",
});

/**
 * /families, "For families": the family question, answered with love and
 * practicality, for a member and for the people who love them. Built only
 * from src/content/families.ts, which restates what membership.ts and
 * legacy.ts already say and quotes two of their answers word for word: what
 * the family gains and what they would have to do, how to start the
 * conversation (#talking, which other pages link to), arranging it together,
 * what to do if someone disagrees, and letters. Real, consented testimonials
 * appear through <MemberVoices /> once the founder adds them; until then it
 * renders nothing. The page ends, as every page does, with the invitation to
 * a consultation, here addressed to the whole family.
 */
export default function FamiliesPage() {
  const { intro, voices, closing } = families;

  return (
    <>
      <PageIntro
        title={intro.title}
        lede={intro.lede}
        art={<FamilyTree play className="lg:w-[24rem] xl:w-[28rem]" />}
      >
        <p className="type-body">
          <TextLink href={intro.link.href} className="font-medium">
            {intro.link.label}
          </TextLink>
        </p>
      </PageIntro>

      <GainsSection gains={families.gains} />
      <TalkingSection talking={families.talking} />
      <TogetherSection together={families.together} />
      <DisagreeSection disagree={families.disagree} />
      <LettersSection letters={families.letters} />
      <MemberVoices id="voices" title={voices.title} lede={voices.lede} />
      <SourcesSection sources={families.sources} />

      <ClosingCall
        title={closing.title}
        body={closing.body}
        action={closing.action}
        secondary={closing.secondary}
      />
    </>
  );
}
