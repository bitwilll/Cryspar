import { ProblemMark } from "@/components/art/science/ProblemMarks";
import { Reveal } from "@/components/art/Reveal";
import { Section, SectionHeading, TextLink } from "@/components/ui";
import { hope } from "@/content";
import { HopeMarks, titleId } from "../HopeParts";

/*
 * The science page's marks for its four open problems, which are these four:
 * rewarming, chemistry, repair, and knowing what is kept. Matched by id, so
 * a reordered list keeps its marks; an unknown id falls back to its place.
 */
const MARK: Record<string, number> = { rewarming: 0, chemistry: 1, repair: 2, "what-is-kept": 3 };

/**
 * 4. The frontier: the open problems as work in progress. Each problem, where
 * it stands today (sourced), and what would come next (never a date). On wide
 * screens the two field names head their columns once; each row still names
 * them for screen readers, and on phones they show above each answer.
 */
export function FrontierSection() {
  const { frontier } = hope;
  const id = titleId(frontier.anchor);

  return (
    <Section id={frontier.anchor} aria-labelledby={id} rule>
      <SectionHeading id={id} title={frontier.title}>
        {frontier.lede}
      </SectionHeading>

      <div className="mt-14 lg:mt-20">
        <div aria-hidden="true" className="hidden gap-x-10 pb-4 lg:grid lg:grid-cols-12">
          <p className="type-label text-tide-deep lg:col-span-4 lg:col-start-5">
            {frontier.labels.standsAt}
          </p>
          <p className="type-label text-tide-deep lg:col-span-4">{frontier.labels.next}</p>
        </div>

        <Reveal as="ul" className="border-b border-abyss/14">
          {frontier.problems.map((problem, index) => (
            <li
              key={problem.id}
              className="grid gap-x-10 gap-y-6 border-t border-abyss/14 py-9 lg:grid-cols-12 lg:py-10"
            >
              <div className="flex items-center gap-4 lg:col-span-4 lg:items-start">
                <ProblemMark index={MARK[problem.id] ?? index} />
                <h3 className="type-h4 text-abyss lg:pt-2.5">{problem.title}</h3>
              </div>
              {/* On wide screens the answers start level with the title beside the mark. */}
              <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:col-span-8 lg:pt-3">
                <div>
                  <dt className="type-label text-tide-deep lg:sr-only">{frontier.labels.standsAt}</dt>
                  <dd className="type-small mt-2 text-fathom lg:mt-0">
                    {problem.standsAt}
                    <HopeMarks ids={problem.sourceIds} />
                  </dd>
                </div>
                <div>
                  <dt className="type-label text-tide-deep lg:sr-only">{frontier.labels.next}</dt>
                  <dd className="type-small mt-2 text-fathom lg:mt-0">{problem.next}</dd>
                </div>
              </dl>
            </li>
          ))}
        </Reveal>

        <p className="type-body mt-10">
          <TextLink href={frontier.link.href} className="font-medium">
            {frontier.link.label}
          </TextLink>
        </p>
      </div>
    </Section>
  );
}
