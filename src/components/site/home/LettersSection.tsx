import { LettersForward } from "@/components/art/hope/LettersForward";
import { Reveal } from "@/components/art/Reveal";
import { PortalGlimpse } from "@/components/site/PortalGlimpse";
import { ButtonLink, Section } from "@/components/ui";
import { hope, site } from "@/content";

/**
 * N5, the second peak: something meaningful to do today. Three people a
 * letter could be for, each with a first line to write from, set as the
 * opening of a letter. Then the way into the portal preview to write one, with
 * a plain note that the preview keeps letters in this browser only. Beside
 * them, a letter carried on the water toward first light, and a still from the
 * preview marked as sample data. Letters are offered as something to try in
 * the preview, never as a promised member feature.
 *
 * Wide screens: two columns that run independently, so the first lines follow
 * the lede closely however tall the drawing is. The words, the first lines and
 * the button on the left; the drawing and the still on the right. Phones and
 * tablets: heading, lede, the drawing, the first lines and the button, then
 * the still. The drawing is decorative and hidden from assistive technology,
 * so it is drawn twice, once for each arrangement, and each shows only where
 * it belongs.
 */
export function LettersSection() {
  const { letters } = hope;

  return (
    <Section id="letters" aria-labelledby="letters-title">
      <div className="grid gap-x-10 gap-y-14 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-6">
          <h2 id="letters-title" className="type-h2">
            {letters.title}
          </h2>
          <p className="type-lede mt-6 max-w-[34rem] text-fathom">{letters.lede}</p>

          <Reveal className="mt-12 max-w-[30rem] lg:hidden">
            <LettersForward />
          </Reveal>

          <ul className="mt-12 space-y-8">
            {letters.recipients.map((recipient) => (
              <li key={recipient.id}>
                <p className="type-label text-fathom">{recipient.to}</p>
                <p className="mt-2 max-w-[30rem] font-serif text-[1.5rem] leading-[1.3] font-light text-abyss">
                  “{recipient.prompt}”
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-4">
            <ButtonLink href={letters.action.href}>{letters.action.label}</ButtonLink>
            <p className="type-small max-w-[17rem] text-fathom">{site.lettersNote}</p>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          {/* Never wider than its 400-unit canvas, so the pen stays at 1.5 px. */}
          <Reveal className="hidden max-w-[25rem] lg:block">
            <LettersForward />
          </Reveal>
          <PortalGlimpse action={letters.home.portal} className="lg:mt-14" />
        </div>
      </div>
    </Section>
  );
}
