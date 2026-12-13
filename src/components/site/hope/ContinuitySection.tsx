import { TwoContinuities } from "@/components/art/hope/TwoContinuities";
import { Reveal } from "@/components/art/Reveal";
import { Section, SectionHeading } from "@/components/ui";
import { hope } from "@/content";
import type { TitledText } from "@/content/types";
import { LinkRow, titleId } from "../HopeParts";

type Kind = "now" | "open";

/**
 * The legend before each column's heading, in the drawing's own language: a
 * solid line for what is in place now, the travelling-dash spacing at 0.55
 * for what is kept open. Centred on the heading's first line (1.5rem type at
 * 1.25 leading), so a heading that wraps keeps its legend at the start.
 */
function LineSample({ kind }: { kind: Kind }) {
  return (
    <svg
      viewBox="0 0 24 8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
      className="mt-[0.6875rem] h-2 w-6 flex-none text-tide"
    >
      {kind === "now" ? (
        <path d="M1 4h22" />
      ) : (
        <path d="M1 4h22" strokeDasharray="3 9" opacity="0.55" />
      )}
    </svg>
  );
}

function Column({ kind, heading, items }: { kind: Kind; heading: string; items: TitledText[] }) {
  return (
    <div>
      <div className="flex items-start gap-3">
        <LineSample kind={kind} />
        <h3 className="type-h3">{heading}</h3>
      </div>
      <ul className="mt-6 space-y-6 border-t border-abyss/14 pt-6">
        {items.map((item) => (
          <li key={item.title}>
            <h4 className="type-h4 text-abyss">{item.title}</h4>
            <p className="type-small mt-1.5 max-w-[30rem] text-fathom">{item.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * 6. What you leave, and what you keep open (the two kinds of continuity):
 * the long version of the home page's N4. A
 * short paragraph on the two things people have long done in the face of
 * death, and on the two futures a plan provides for, in the conditional;
 * then one plan drawn in two directions, and the two columns that say what
 * each direction holds. Both columns are set in the same type at the same
 * contrast: neither is the fine print. The links go on to the two futures in
 * full (/the-choice), then to the legacy plan.
 */
export function ContinuitySection() {
  const { continuity } = hope;
  const id = titleId(continuity.anchor);

  return (
    <Section id={continuity.anchor} aria-labelledby={id} rule>
      <SectionHeading id={id} title={continuity.title}>
        {continuity.lede}
      </SectionHeading>

      <p className="type-lede mt-10 max-w-[40rem] text-abyss/90 lg:mt-14">
        {continuity.paragraph}
      </p>

      <div className="mt-14 grid gap-x-10 gap-y-12 lg:mt-16 lg:grid-cols-12">
        <Reveal className="max-w-[30rem] lg:col-span-5 lg:max-w-none lg:pt-2">
          <TwoContinuities />
        </Reveal>
        <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:col-span-7">
          <Column kind="now" heading={continuity.now.heading} items={continuity.now.items} />
          <Column kind="open" heading={continuity.open.heading} items={continuity.open.items} />
        </div>
      </div>

      <LinkRow links={[continuity.choice, continuity.link]} className="mt-12 lg:mt-14" />
    </Section>
  );
}
