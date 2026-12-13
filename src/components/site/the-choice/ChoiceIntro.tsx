import { ShelteredBay } from "@/components/art/the-choice/ShelteredBay";
import { PageIntro } from "@/components/site/PageParts";
import { Container } from "@/components/ui";
import { theChoice } from "@/content";

export type ChoiceContentsEntry = { id: string; title: string };

/**
 * The opening of /the-choice: the title and lede beside a sheltered bay at
 * first light, its mouth open to the sea and the morning coming in across the
 * calm water, which plays as the page opens. A soft warm glow sits behind the
 * sun only, and has faded to nothing before the drawing's edges.
 *
 * Under it, a quiet list of the page's sections, so a careful reader can see
 * the whole of the choice before starting, and go straight to the part they
 * came for: the cost, say, or the hard questions.
 */
export function ChoiceIntro({ contents }: { contents: ChoiceContentsEntry[] }) {
  return (
    <div className="overflow-x-clip">
      <PageIntro
        title={theChoice.intro.title}
        lede={theChoice.intro.lede}
        art={
          <div className="relative">
            {/* The glow, centred on the sun (x 292 of 400, y 66 of the 238 shown). */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-radial-[closest-side_at_73%_28%] from-sunrise/30 via-dawn/20 to-transparent"
            />
            <ShelteredBay play className="relative" />
          </div>
        }
      />

      <Container>
        <nav
          aria-labelledby="the-choice-contents-title"
          className="mt-12 border-t border-abyss/14 pt-7 lg:mt-16"
        >
          <h2 id="the-choice-contents-title" className="type-label text-fathom">
            {theChoice.contents}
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
