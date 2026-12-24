import Image from "next/image";
import seal from "@/components/art/families/seal.webp";
import { Section, TextLink } from "@/components/ui";
import type { FamiliesContent } from "@/content/types";
import { sample } from "@/lib/account/sample";
import { beginLink } from "@/server/begin";
import css from "./letter.module.css";

/** One letter, whole: the first of the sample member's, as Riley would find it. */
export function LettersSection({ letters }: { letters: FamiliesContent["letters"] }) {
  const begin = beginLink();
  const letter = sample.letters.find(({ sealedAt }) => sealedAt) ?? sample.letters[0];

  return (
    <Section id={letters.anchor} aria-labelledby="letters-title" className="overflow-x-clip">
      <div className="grid items-center gap-x-10 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="letters-title" className="type-h2">
            {letters.title}
          </h2>
          <p className="type-lede mt-6 max-w-[34rem] text-fathom">{letters.lede}</p>
          <p className="type-body mt-6 max-w-[34rem] text-fathom">{letters.note}</p>
          <p className="mt-5 flex flex-wrap gap-x-7">
            <TextLink href={begin.href} className="inline-flex min-h-11 items-center font-medium">
              {begin.label}
            </TextLink>
            <TextLink href={letters.link.href} className="inline-flex min-h-11 items-center font-medium">
              {letters.link.label}
            </TextLink>
          </p>
        </div>
        <figure className={`${css.sheet} lg:col-span-7 lg:col-start-6`}>
          <figcaption className="type-h3 text-tide">{letter.title}</figcaption>
          <blockquote className="mt-7 space-y-6 font-serif text-[clamp(1.4375rem,1.2rem+1vw,2rem)] leading-[1.42] font-light text-pretty text-abyss">
            {letter.body.split("\n\n").map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </blockquote>
          {/* The seal of the glass letter, rendered by itself. */}
          <Image src={seal} alt="" sizes="6rem" className={css.seal} draggable={false} />
        </figure>
      </div>
    </Section>
  );
}
