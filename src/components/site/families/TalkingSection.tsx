import { TwoVoices } from "@/components/art/families/TwoVoices";
import { Reveal } from "@/components/art/Reveal";
import { Section, TextLink } from "@/components/ui";
import { hope } from "@/content";
import type { FamiliesContent } from "@/content/types";
import { FamilyMarks, titleId } from "./parts";

/**
 * Starting the conversation, at #talking (other pages link here). The words
 * and the drawing stand on the left, and stay in view on wide screens while
 * the steps go by on the right. The steps are numbered because they are an
 * order to follow. They end with the way to "Words for when someone asks" on
 * /hope, built from hope.words so the link follows that section if it moves.
 */
export function TalkingSection({ talking }: { talking: FamiliesContent["talking"] }) {
  const id = titleId(talking.anchor);
  const wordsHref = hope.words ? `/hope#${hope.words.anchor}` : "/hope";

  return (
    <Section id={talking.anchor} aria-labelledby={id} rule>
      <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2.5rem)]">
            <h2 id={id} className="type-h2 max-w-[14ch]">
              {talking.title}
            </h2>
            <p className="type-lede mt-6 max-w-[32rem] text-fathom">{talking.lede}</p>
            <Reveal className="mt-10 max-w-[24rem] sm:max-w-[28rem] lg:mt-14 lg:max-w-none">
              <TwoVoices />
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <ol role="list" className="border-b border-abyss/14">
            {talking.steps.map((step, index) => (
              <li
                key={step.title}
                className="grid grid-cols-[2.25rem_1fr] gap-x-4 border-t border-abyss/14 py-7 sm:grid-cols-[3rem_1fr] sm:gap-x-5"
              >
                <span
                  aria-hidden="true"
                  className="type-figure pt-0.5 text-[1.625rem] leading-none text-tide"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="type-h4 text-abyss">{step.title}</h3>
                  <p className="type-body mt-2 max-w-[36rem] text-fathom">
                    {step.body}
                    <FamilyMarks ids={step.sourceIds} />
                  </p>
                  {step.link ? (
                    <p className="type-body mt-3">
                      <TextLink href={step.link.href} className="font-medium">
                        {step.link.label}
                      </TextLink>
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>

          <div className="glass mt-12 rounded-[1.25rem] p-7 sm:p-9">
            <h3 className="type-h4 text-abyss">{talking.words.title}</h3>
            <p className="type-body mt-2 max-w-[34rem] text-fathom">{talking.words.body}</p>
            <p className="type-body mt-4">
              <TextLink href={wordsHref} className="font-medium">
                {talking.words.label}
              </TextLink>
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}
