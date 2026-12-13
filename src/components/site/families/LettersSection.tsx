import { LetterInProgress } from "@/components/art/families/LetterInProgress";
import { Reveal } from "@/components/art/Reveal";
import { ButtonLink, Section } from "@/components/ui";
import type { FamiliesContent } from "@/content/types";
import { titleId } from "./parts";

/**
 * Letters forward: the one thing on this page a visitor can do today, in the
 * portal preview. The drawing stands first on wide screens; the words come
 * first everywhere else, and first for assistive technology.
 *
 * The prompts are first lines to write from, introduced as such and set
 * without quotation marks, so no one could take them for anyone's words.
 * Letters are offered as something to try in the preview, with the note about
 * sample data beside the button, never as a member feature.
 */
export function LettersSection({ letters }: { letters: FamiliesContent["letters"] }) {
  const id = titleId(letters.anchor);

  return (
    <Section id={letters.anchor} aria-labelledby={id} rule>
      <div className="grid items-center gap-x-10 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-6 lg:col-start-7 lg:row-start-1">
          <h2 id={id} className="type-h2 max-w-[16ch]">
            {letters.title}
          </h2>
          <p className="type-lede mt-6 max-w-[34rem] text-fathom">{letters.body}</p>

          <p className="type-small mt-9 text-fathom">{letters.promptsLabel}</p>
          <dl className="mt-3 max-w-[34rem] border-b border-abyss/12">
            {letters.prompts.map((item) => (
              <div
                key={item.to}
                className="grid gap-x-6 gap-y-1 border-t border-abyss/12 py-4 sm:grid-cols-[9.5rem_1fr] sm:items-baseline"
              >
                <dt className="type-small font-medium text-abyss">{item.to}</dt>
                <dd className="font-serif text-[1.1875rem] leading-snug font-light text-pretty text-abyss">
                  {item.prompt}
                </dd>
              </div>
            ))}
          </dl>

          <ButtonLink href={letters.action.href} variant="quiet" className="mt-9">
            {letters.action.label}
          </ButtonLink>
          <p className="type-small mt-4 max-w-[34rem] text-fathom">{letters.note}</p>
        </div>

        <Reveal className="max-w-[24rem] lg:col-span-5 lg:col-start-1 lg:row-start-1">
          <LetterInProgress />
        </Reveal>
      </div>
    </Section>
  );
}
