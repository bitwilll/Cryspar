import { Section, SectionHeading } from "@/components/ui";
import type { MemberVoice } from "@/content/types";
import { cn } from "@/lib/cn";
import { publicVoices } from "@/server/voices";

const speaker: Record<MemberVoice["relationship"], string | null> = {
  member: null,
  family: "Family of a member",
  adviser: "Adviser to a member",
};

/** From this many letters on, a quote is for reading and no longer for setting large. */
const LONG = 280;

/**
 * Testimonials from real members, their families and advisers, published
 * with consent: those a member submitted in the portal and Cryspar approved
 * in the admin portal, and those recorded by hand (src/content/voices.ts).
 * Renders nothing while there are none, so a page can place it now and it
 * appears with the first consented words. Every quote shows who is speaking
 * and any connection to Cryspar beside it, never in a footnote.
 *
 * They stand in pairs. An odd one out comes first, across both columns and
 * larger, so that the first voice of all is not left alone in half a row.
 */
export async function MemberVoices({
  id = "voices",
  title = "In their own words",
  lede,
  limit,
  rule = true,
}: {
  id?: string;
  title?: string;
  lede?: string;
  /** Show only the first few. */
  limit?: number;
  rule?: boolean;
}) {
  const voices = await publicVoices();
  const shown = limit ? voices.slice(0, limit) : voices;
  if (shown.length === 0) return null;
  const odd = shown.length % 2 === 1;

  return (
    <Section id={id} aria-labelledby={`${id}-title`} rule={rule}>
      <SectionHeading id={`${id}-title`} title={title}>
        {lede}
      </SectionHeading>
      <ul className="mt-14 grid gap-x-10 gap-y-14 lg:mt-20 lg:grid-cols-2">
        {shown.map((voice, index) => (
          <li
            key={voice.quote}
            className={cn(odd && index === 0 && "lg:col-span-2")}
          >
            <figure className="border-t border-abyss/14 pt-8">
              <blockquote
                className={cn(
                  "font-serif text-pretty text-abyss",
                  odd && index === 0 && voice.quote.length < LONG
                    ? "max-w-[54rem] text-[clamp(1.75rem,1.2rem+2.2vw,2.75rem)] leading-[1.24] font-light"
                    : "max-w-[42rem] text-[1.5rem] leading-[1.38]",
                )}
              >
                <p>“{voice.quote}”</p>
              </blockquote>
              <figcaption className="type-small mt-6 text-fathom">
                <span className="font-medium text-abyss">{voice.name}</span>
                {voice.context ? <>, {voice.context}</> : null}
                {speaker[voice.relationship] ? (
                  <span className="mt-1.5 block">{speaker[voice.relationship]}</span>
                ) : null}
                {voice.connection ? (
                  <span className="mt-1.5 block">{voice.connection}</span>
                ) : null}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  );
}
