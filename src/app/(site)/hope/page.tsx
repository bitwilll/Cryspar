import { ColdSection } from "@/components/site/hope/ColdSection";
import { FrontierSection } from "@/components/site/hope/FrontierSection";
import { LineageSection } from "@/components/site/hope/LineageSection";
import { LineSection } from "@/components/site/hope/LineSection";
import { NatureSection } from "@/components/site/hope/NatureSection";
import { WordsSection } from "@/components/site/hope/WordsSection";
import { ClosingCall } from "@/components/site/PageParts";
import { PageOpening, Statement } from "@/components/site/Sections";
import { SourcesFold } from "@/components/site/SourcesFold";
import { ButtonLink, TextLink } from "@/components/ui";
import { hope, site } from "@/content";
import { pageMetadata } from "@/lib/site";
import { beginLink } from "@/server/begin";

export const metadata = pageMetadata({
  title: "Why hope is reasonable",
  description:
    "The end has moved before, eight times within one lifetime. What moved it, what deep cold already keeps, and what is still to solve, each with its source.",
  path: "/hope",
});

/*
 * One argument. The end has moved before; the cold already keeps a good deal;
 * nature got there first; four problems are left; people have chosen this for
 * two generations; and here is how to say so at home.
 */
export default function HopePage() {
  const { intro, line, closing, sources } = hope;

  return (
    <>
      <PageOpening title={intro.title} lede={intro.lede} object={{ name: "cell" }} light={0.6} sunX={0.62}>
        <ButtonLink href="/consultation">{site.closing.action}</ButtonLink>
        <TextLink href={intro.link.href} className="inline-flex min-h-11 items-center font-medium">
          {intro.link.label}
        </TextLink>
      </PageOpening>
      <LineSection />
      <Statement
        after={
          <TextLink href={line.link.href} className="font-medium">
            {line.link.label}
          </TextLink>
        }
      >
        {line.close}
      </Statement>
      <ColdSection />
      <NatureSection />
      <FrontierSection />
      <LineageSection />
      <WordsSection />
      <SourcesFold sources={sources} />
      <ClosingCall title={closing.title} body={closing.body} secondary={beginLink()} />
    </>
  );
}
