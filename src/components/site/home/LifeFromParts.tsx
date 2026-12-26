import { Split } from "@/components/site/Sections";
import { Section, TextLink } from "@/components/ui";
import { home } from "@/content/site";
import { HomeMarks } from "./parts";

/** The way in to the article about SpudCell: a man-made cell on its way to being two, and the question it raises. */
export function LifeFromParts() {
  const { title, fact, sourceIds, thought, scope, alt, link } = home.life;

  return (
    <Section aria-labelledby="life-title" className="overflow-x-clip">
      <Split glass="cell-dividing-afloat" alt={alt} side="left" adrift>
        <h2 id="life-title" className="type-h2">
          {title}
        </h2>
        <p className="type-lede mt-6 text-fathom">
          {fact}
          <HomeMarks ids={sourceIds} /> {thought}
        </p>
        <p className="type-small mt-4 text-fathom">{scope}</p>
        <p className="type-body mt-7">
          <TextLink href={link.href} className="font-medium">
            {link.label}
          </TextLink>
        </p>
      </Split>
    </Section>
  );
}
