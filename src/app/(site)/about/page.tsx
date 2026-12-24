import { CheckUs, Rules, WorkLedger } from "@/components/site/about/AboutSections";
import { MemberVoices } from "@/components/site/MemberVoices";
import { ClosingCall } from "@/components/site/PageParts";
import { PageOpening } from "@/components/site/Sections";
import { SourceMarks } from "@/components/site/SourceMarks";
import { SourcesFold } from "@/components/site/SourcesFold";
import { about } from "@/content";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: about.meta.title,
  description: about.meta.description,
  path: "/about",
  absoluteTitle: true,
});

/** One light on the water, kept lit. */
const LIGHT = [{ x: 0.36, depth: 0.4 }];

/** /about: what Cryspar is for, what it does and does not do, how it decides, and how to check it. */
export default function AboutPage() {
  const { intro, voices, closing, sources } = about;
  return (
    <>
      <PageOpening
        title={intro.title}
        lede={intro.lede}
        mark={<SourceMarks ids={intro.sourceIds} sources={sources} basePath="" />}
        light={0.12}
        sunX={0.72}
        lights={LIGHT}
      />
      <WorkLedger />
      <Rules />
      <CheckUs />
      <MemberVoices title={voices.title} lede={voices.lede} />
      <SourcesFold sources={sources} />
      <ClosingCall
        title={closing.title}
        body={closing.body}
        action={closing.action}
        secondary={closing.secondary}
      />
    </>
  );
}
