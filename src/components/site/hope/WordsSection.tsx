import { Section, TextLink } from "@/components/ui";
import { hope } from "@/content";
import { cn } from "@/lib/cn";

/** Three sentences to say at a kitchen table. Each stands a little further in, as an answer follows an answer. */
export function WordsSection() {
  const { anchor, title, lede, lines, link } = hope.words;
  const steps = ["", "lg:ml-[calc(100%/12*2)]", "lg:ml-[calc(100%/12*4)]"];

  return (
    <Section id={anchor} aria-labelledby="words-title">
      <div className="flex flex-wrap items-baseline gap-x-8 gap-y-3">
        <h2 id="words-title" className="type-h2">
          {title}
        </h2>
        <p className="type-lede text-fathom">{lede}</p>
      </div>
      <ul className="mt-12 space-y-10 lg:mt-16 lg:space-y-14">
        {lines.map((line, index) => (
          <li key={line} className={cn("max-w-[46rem]", steps[index])}>
            <p className="font-serif text-[clamp(1.75rem,1.3rem+1.9vw,2.875rem)] leading-[1.18] font-light tracking-[-0.016em] text-balance [text-indent:-0.42em]">
              “{line}”
            </p>
          </li>
        ))}
      </ul>
      <p className="type-body mt-12 lg:mt-16">
        <TextLink href={link.href} className="font-medium">
          {link.label}
        </TextLink>
      </p>
    </Section>
  );
}
