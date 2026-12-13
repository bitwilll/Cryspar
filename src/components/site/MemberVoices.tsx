import { Section, SectionHeading } from "@/components/ui";
import { voices } from "@/content";
import type { MemberVoice } from "@/content/types";

const speaker: Record<MemberVoice["relationship"], string | null> = {
  member: null,
  family: "Family of a member",
  adviser: "Adviser to a member",
};

/**
 * Testimonials from real members, their families and advisers, published
 * with consent (src/content/voices.ts). Renders nothing while that list is
 * empty, so a page can place it now and it appears once the first consented
 * words are added. Every quote shows who is speaking and any connection to
 * Cryspar beside it, never in a footnote.
 */
export function MemberVoices({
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
  const shown = limit ? voices.slice(0, limit) : voices;
  if (shown.length === 0) return null;

  return (
    <Section id={id} aria-labelledby={`${id}-title`} rule={rule}>
      <SectionHeading id={`${id}-title`} title={title}>
        {lede}
      </SectionHeading>
      <ul className="mt-14 grid gap-x-10 gap-y-14 lg:mt-20 lg:grid-cols-2">
        {shown.map((voice) => (
          <li key={`${voice.name}-${voice.consentOn}`}>
            <figure className="border-t border-abyss/14 pt-8">
              <blockquote className="font-serif text-[1.5rem] leading-[1.38] text-abyss">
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
