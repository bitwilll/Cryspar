import { LettersForward } from "@/components/art/hope/LettersForward";
import { Reveal } from "@/components/art/Reveal";
import { ButtonLink, Section } from "@/components/ui";
import { hope, site } from "@/content";
import { titleId } from "../HopeParts";

/**
 * 7. Letters forward, the second emotional peak. Three people to write to,
 * each with a first line to begin from, and a way to try one in the portal
 * preview, with the plain note that a letter written there stays in this
 * browser. Beside them, a sealed letter carried toward the light, and the
 * section's one line on what a letter passes on.
 *
 * Laid out as home N5, without the portal still. Wide screens: the heading,
 * then the first lines and the button, on the left; the drawing and its line
 * on the right, across both rows. Phones: heading, lede, the drawing and its
 * line, then the first lines and the button. The grid gap alone spaces the
 * parts, so none of them sets an outer margin.
 */
export function LettersSection() {
  const { letters } = hope;
  const id = titleId(letters.anchor);

  return (
    <Section id={letters.anchor} aria-labelledby={id} rule>
      <div className="grid gap-x-10 gap-y-14 lg:grid-cols-12 lg:gap-y-12">
        <div className="lg:col-span-6 lg:row-start-1">
          <h2 id={id} className="type-h2">
            {letters.title}
          </h2>
          <p className="type-lede mt-6 max-w-[34rem] text-fathom">{letters.lede}</p>
        </div>

        <div className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:pt-3">
          <Reveal className="max-w-[30rem] lg:max-w-none">
            <LettersForward />
          </Reveal>
          <p className="mt-8 max-w-[26rem] font-serif text-[1.375rem] leading-snug font-light text-abyss">
            {letters.note}
          </p>
        </div>

        <div className="lg:col-span-6 lg:row-start-2">
          <dl className="border-b border-abyss/14">
            {letters.recipients.map((recipient) => (
              <div key={recipient.id} className="border-t border-abyss/14 py-6">
                <dt className="type-label text-fathom">{recipient.to}</dt>
                <dd className="mt-2 max-w-[30rem] font-serif text-[1.375rem] leading-snug font-light text-abyss">
                  “{recipient.prompt}”
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <ButtonLink href={letters.action.href} variant="quiet">
              {letters.action.label}
            </ButtonLink>
            <p className="type-small max-w-[17rem] text-fathom">{site.lettersNote}</p>
          </div>
        </div>
      </div>
    </Section>
  );
}
