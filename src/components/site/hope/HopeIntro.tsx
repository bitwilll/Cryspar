import { FirstLight } from "@/components/art/hope/FirstLight";
import { PageIntro } from "@/components/site/PageParts";
import { Container } from "@/components/ui";
import { hope } from "@/content";
import { HopeMarks } from "../HopeParts";

export type HopeContentsEntry = { id: string; title: string };

/**
 * Three figures to hold on to, under the lede: a number set large, and the
 * sourced fact behind it, so the first thing a careful reader meets is
 * evidence rather than adjectives. Each fact is told again, in full, further
 * down the page. On phones the figures stand one above the other; from `sm`
 * up they share one row under a single hairline.
 */
function Figures() {
  return (
    <dl className="grid gap-y-6 border-t border-abyss/14 pt-6 sm:grid-cols-3 sm:gap-x-8">
      {hope.intro.figures.map((item) => (
        <div key={item.id}>
          <dt className="type-figure text-[1.75rem] leading-none text-abyss lg:text-[2rem]">
            {item.figure}
          </dt>
          <dd className="type-small mt-2.5 max-w-[24rem] text-pretty text-fathom">
            {item.text}
            <HopeMarks ids={item.sourceIds} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The opening of /hope: the title, the lede and three sourced figures beside
 * first light breaking the horizon, the page's one orchestrated drawing,
 * which plays as the page opens. On wide screens the drawing runs out to the
 * right edge of the window, so the horizon carries on past the page. A soft
 * warm glow sits behind the sun only; it has faded to nothing by the
 * drawing's nearest edges, so no edge of it ever shows.
 *
 * Under it, a quiet list of the page's sections, for a reader who came for
 * one part of the case. No dots, no numbers: the sections are an argument,
 * not a sequence.
 */
export function HopeIntro({ contents }: { contents: HopeContentsEntry[] }) {
  return (
    // Clips the drawing where it meets the window's edge, so the page never scrolls sideways.
    <div className="overflow-x-clip">
      <PageIntro
        title={hope.intro.title}
        lede={hope.intro.lede}
        art={
          <div className="relative lg:-mr-[clamp(3rem,calc(50vw_-_36rem),22rem)]">
            {/* The glow, centred on the sun (x 408 of 640, y 250 of 400). */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-radial-[closest-side_at_64%_62%] from-sunrise/30 via-dawn/20 to-transparent"
            />
            <FirstLight play className="relative" />
          </div>
        }
      >
        <Figures />
      </PageIntro>

      <Container>
        <nav
          aria-labelledby="on-this-page-title"
          className="mt-12 border-t border-abyss/14 pt-7 lg:mt-16"
        >
          <h2 id="on-this-page-title" className="type-label text-fathom">
            On this page
          </h2>
          <ul className="type-small mt-4 gap-x-10 sm:columns-2 lg:columns-3">
            {contents.map((entry) => (
              <li key={entry.id} className="break-inside-avoid py-1">
                <a href={`#${entry.id}`} className="link text-abyss">
                  {entry.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </div>
  );
}
