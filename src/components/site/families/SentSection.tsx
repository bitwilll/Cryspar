import { Split } from "@/components/site/Sections";
import { Section, TextLink } from "@/components/ui";
import type { FamiliesContent } from "@/content/types";

/** For the one who was sent the page: what it is, and what it asks of them, which is nothing. */
export function SentSection({ sent }: { sent: FamiliesContent["sent"] }) {
  return (
    <Section id={sent.anchor} aria-labelledby="sent-title" className="overflow-x-clip">
      <Split glass="letter" side="left">
        <h2 id="sent-title" className="type-h2">
          {sent.title}
        </h2>
        <p className="mt-6 font-serif text-[1.5rem] leading-[1.35] text-balance text-abyss">{sent.lede}</p>
        <div className="type-body mt-6 max-w-[34rem] space-y-4 text-fathom">
          {sent.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <p className="mt-5 flex flex-wrap gap-x-7">
          {sent.links.map(({ href, label }) => (
            <TextLink key={href} href={href} className="inline-flex min-h-11 items-center font-medium">
              {label}
            </TextLink>
          ))}
        </p>
      </Split>
    </Section>
  );
}
