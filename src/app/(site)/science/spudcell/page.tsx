import { ClosingCall } from "@/components/site/PageParts";
import { PageOpening, Split, Statement } from "@/components/site/Sections";
import { SourcesFold } from "@/components/site/SourcesFold";
import { DiseaseSection } from "@/components/site/spudcell/DiseaseSection";
import { Cited, Marks } from "@/components/site/spudcell/parts";
import { PartsSection } from "@/components/site/spudcell/PartsSection";
import { RoundSection } from "@/components/site/spudcell/RoundSection";
import { Section, TextLink } from "@/components/ui";
import { spudcell } from "@/content";
import { pageMetadata } from "@/lib/site";
import { beginLink } from "@/server/begin";

export const metadata = pageMetadata({ ...spudcell.meta, path: "/science/spudcell" });

/*
 * An article with one argument. Life has been run from parts; so it needs no
 * spark, only an arrangement; so what is lost at death might be an
 * arrangement too, and those can be kept. Whether death can be cured is asked
 * out loud, and left open.
 */
export default function SpudcellPage() {
  const { intro, spark, statement, you, closing, sources } = spudcell;

  return (
    <>
      <PageOpening
        title={intro.title}
        lede={intro.lede}
        mark={<Marks ids={intro.sourceIds} />}
        object={{ name: "cell-dividing" }}
        light={0.5}
        sunX={0.6}
      >
        <TextLink href={intro.link.href} className="inline-flex min-h-11 items-center font-medium">
          {intro.link.label}
        </TextLink>
        <p className="type-small w-full max-w-[34rem] text-fathom">{intro.note}</p>
      </PageOpening>

      <PartsSection />

      <RoundSection />

      <Section aria-labelledby="spark-title" className="pb-0 sm:pb-0 lg:pb-0">
        <div className="grid gap-x-10 gap-y-7 lg:grid-cols-12">
          <h2 id="spark-title" className="type-h1 lg:col-span-5">
            {spark.title}
          </h2>
          <div className="type-lede max-w-[38rem] space-y-6 text-fathom lg:col-span-6 lg:col-start-7">
            {spark.paragraphs.map((text) => (
              <p key={text[0].text}>
                <Cited text={text} />
              </p>
            ))}
          </div>
        </div>
      </Section>

      <Statement>{statement}</Statement>

      <DiseaseSection />

      <Section aria-labelledby="you-title" className="overflow-x-clip">
        <Split glass="figure-dawn" alt={you.alt}>
          <h2 id="you-title" className="type-h2">
            {you.title}
          </h2>
          <p className="type-lede mt-6 text-fathom">
            <Cited text={you.text} />
          </p>
          <p className="type-body mt-8 flex flex-wrap gap-x-10 gap-y-3">
            {you.links.map(({ href, label }) => (
              <TextLink key={href} href={href} className="font-medium">
                {label}
              </TextLink>
            ))}
          </p>
        </Split>
      </Section>

      <SourcesFold sources={sources} />

      <ClosingCall title={closing.title} body={closing.body} secondary={beginLink()} />
    </>
  );
}
