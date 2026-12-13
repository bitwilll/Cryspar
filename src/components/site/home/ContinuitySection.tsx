import { TwoContinuities } from "@/components/art/hope/TwoContinuities";
import { Reveal } from "@/components/art/Reveal";
import { Section, SectionHeading } from "@/components/ui";
import { hope, site } from "@/content";
import type { TitledText } from "@/content/types";
import { CloseLine, SectionLinks } from "./parts";

type Kind = "now" | "open";

/**
 * The legend before each column's heading, drawn in the drawing's own
 * language: a solid line for what is in place now, travelling-dash spacing at
 * 0.55 for what is kept open. It says what the two branches mean without a
 * word of caption. It is centred on the heading's first line (1.5rem type at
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
 * N4, two futures: the two kinds of continuity, told as the two futures a plan
 * is made for. If revival never becomes possible, the people you love have
 * still been provided for; if it does, the possibility was kept open. The
 * heading, the lede, the column headings and the closing line are the home
 * page's own (site.twoFutures); the items in each column are hope.ts's, so
 * they never disagree with /hope. It is also the home page's teaser for
 * /the-choice, which weighs the two futures in full.
 *
 * It takes the place of the home page's old legacy section: the will, the
 * Bitcoin plan, written wishes and the revival reserve are all here, each in
 * the column it belongs to. Both columns are set in the same type at the same
 * contrast.
 */
export function ContinuitySection() {
  const { continuity } = hope;
  const { twoFutures } = site;

  return (
    <Section id="continuity" aria-labelledby="continuity-title" rule>
      <SectionHeading id="continuity-title" title={twoFutures.title}>
        {twoFutures.lede}
      </SectionHeading>

      <div className="mt-14 grid gap-x-10 gap-y-12 lg:mt-20 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
        {/* Never wider than its 400-unit canvas on desktop, so the pen stays at 1.5 px. */}
        <Reveal className="max-w-[30rem] lg:col-span-5 lg:row-start-1 lg:max-w-[25rem] lg:pt-2">
          <TwoContinuities />
        </Reveal>
        <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
          <Column kind="now" heading={twoFutures.now} items={continuity.now.items} />
          <Column kind="open" heading={twoFutures.open} items={continuity.open.items} />
        </div>
        {/*
         * After the columns when read in order, and on narrow screens. On wide
         * screens it stands under the drawing it reads, in the space beside
         * the columns.
         */}
        <div className="lg:col-span-5 lg:row-start-2">
          <CloseLine className="lg:max-w-[25rem]">{twoFutures.close}</CloseLine>
          <SectionLinks links={[twoFutures.link, continuity.link]} className="mt-6" />
        </div>
      </div>
    </Section>
  );
}
