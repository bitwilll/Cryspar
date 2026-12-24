import { AnswersSection } from "@/components/site/families/AnswersSection";
import { DisagreeSection } from "@/components/site/families/DisagreeSection";
import { LettersSection } from "@/components/site/families/LettersSection";
import { SentSection } from "@/components/site/families/SentSection";
import { TalkingSection } from "@/components/site/families/TalkingSection";
import { MemberVoices } from "@/components/site/MemberVoices";
import { ClosingCall } from "@/components/site/PageParts";
import { PageOpening } from "@/components/site/Sections";
import { SourcesFold } from "@/components/site/SourcesFold";
import { ButtonLink, TextLink } from "@/components/ui";
import { families } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: families.meta.title,
  description: families.meta.description,
  path: "/families",
});

/**
 * /families, for the one who is planning and the one who was sent the page.
 * What a plan settles, how to say it (#talking, which other pages link to),
 * what to read if you were sent it (#sent, which the message there links to),
 * what to do if someone disagrees, and a letter.
 */
export default function FamiliesPage() {
  const { intro, voices, closing, sources } = families;

  return (
    <>
      {/* Below lg the flock is smaller and flies further left, so that it never crosses the family. */}
      <div className="max-lg:[--birds-size:1rem] max-lg:[--birds-x:-10rem]">
        <PageOpening
          title={intro.title}
          lede={intro.lede}
          object={{
            name: "family",
            height: "min(48svh, 27rem, 33vw)",
            phone: "13rem",
            x: "calc(50% + min(28vw, 24rem))",
          }}
          light={0.55}
          sunX={0.6}
        >
          <ButtonLink href="/consultation">{closing.action}</ButtonLink>
          <TextLink href={intro.link.href} className="inline-flex min-h-11 items-center font-medium">
            {intro.link.label}
          </TextLink>
        </PageOpening>
      </div>

      <AnswersSection answers={families.answers} />
      <TalkingSection talking={families.talking} sentAnchor={families.sent.anchor} sources={sources} />
      <SentSection sent={families.sent} />
      <DisagreeSection disagree={families.disagree} sources={sources} />
      <LettersSection letters={families.letters} />
      <MemberVoices id="voices" title={voices.title} lede={voices.lede} />
      <SourcesFold sources={sources} />
      <ClosingCall {...closing} />
    </>
  );
}
