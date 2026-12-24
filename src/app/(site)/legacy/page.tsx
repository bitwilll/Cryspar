import {
  BitcoinSection,
  Keepers,
  LawSection,
  QuestionsSection,
  ReserveSection,
} from "@/components/site/LegacyParts";
import { MemberVoices } from "@/components/site/MemberVoices";
import { ClosingCall } from "@/components/site/PageParts";
import { PageOpening } from "@/components/site/Sections";
import { SourcesFold } from "@/components/site/SourcesFold";
import { ButtonLink, TextLink } from "@/components/ui";
import { legacy } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Legacy planning",
  description:
    "Your will, your wishes and your Bitcoin, arranged with your own lawyer for the people you love, and a revival reserve that can keep something waiting for you.",
  path: "/legacy",
});

/**
 * /legacy: provide for them now, keep something for you. Who keeps what, then
 * Bitcoin (#bitwill), the reserve (#reserve, with #outcomes in it), the law
 * and the questions. The opening links to #reserve.
 */
export default function LegacyPage() {
  const { intro, closing, sources } = legacy;

  return (
    <>
      {/* The title is two sentences, and each keeps its own line where there is room beside the letter. */}
      <div className="[&_h1]:whitespace-pre-line lg:[&_h1]:whitespace-pre">
        <PageOpening
          title={intro.title}
          lede={intro.lede}
          object={{
            name: "letter",
            height: "min(40svh, 21.5rem, 44vw - 12.5rem)",
            phone: "12rem",
            x: "calc(50% + min(30vw, 24rem))",
          }}
          light={0.36}
          sunX={0.545}
        >
          <ButtonLink href="/consultation">{closing.action}</ButtonLink>
          <TextLink href={intro.link.href} className="inline-flex min-h-11 items-center font-medium">
            {intro.link.label}
          </TextLink>
        </PageOpening>
      </div>

      <Keepers keepers={legacy.keepers} />
      <BitcoinSection bitwill={legacy.bitwill} sources={sources} />
      <ReserveSection reserve={legacy.reserve} />
      <LawSection law={legacy.law} sources={sources} />
      <QuestionsSection legacy={legacy} />

      {/* Consented words from members and their families. Renders nothing until there are some. */}
      <MemberVoices limit={2} />

      <SourcesFold sources={sources} />
      <ClosingCall {...closing} />
    </>
  );
}
