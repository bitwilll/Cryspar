import { ClosingCall } from "@/components/site/PageParts";
import {
  FieldsSection,
  LetterSection,
  QuestionsSection,
  RepairSection,
  RulesSection,
} from "@/components/site/ResearchParts";
import { PageOpening } from "@/components/site/Sections";
import { SourcesFold } from "@/components/site/SourcesFold";
import { ButtonLink, TextLink } from "@/components/ui";
import { research, site } from "@/content";
import { pageMetadata } from "@/lib/site";
import { beginLink } from "@/server/begin";

export const metadata = pageMetadata({
  title: "Gene-editing research",
  description:
    "Preserving is half of it. Repair is the rest: what it would ask of medicine, how gene editing works, and the four questions our own research is asking.",
  path: "/research",
});

/*
 * The other half. How large repair is; how one letter is changed, by doing it;
 * how fast the three fields it needs are moving; what we ask; and what the
 * program does not do.
 */
export default function ResearchPage() {
  const { intro, closing, sources } = research;

  return (
    <>
      <PageOpening
        title={intro.title}
        lede={intro.lede}
        object={{ name: "helix", phone: "17rem" }}
        light={0.35}
        sunX={0.56}
      >
        <ButtonLink href="/consultation">{site.closing.action}</ButtonLink>
        <TextLink href={intro.link.href} className="inline-flex min-h-11 items-center font-medium">
          {intro.link.label}
        </TextLink>
      </PageOpening>
      <RepairSection />
      <LetterSection />
      <FieldsSection />
      <QuestionsSection />
      <RulesSection />
      <SourcesFold sources={sources} />
      <ClosingCall title={closing.title} body={closing.body} secondary={beginLink()} />
    </>
  );
}
