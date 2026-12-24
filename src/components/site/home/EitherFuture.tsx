import Image from "next/image";
import { Glass } from "@/components/art/glass/Glass";
import water from "@/components/art/home/water-either.webp";
import { Container, TextLink } from "@/components/ui";
import { home } from "@/content/site";
import { cn } from "@/lib/cn";
import css from "./home.module.css";

function Future({
  title,
  lines,
  className,
}: {
  title: string;
  lines: string[];
  className?: string;
}) {
  return (
    <div className={className}>
      <h3 className="font-serif text-[1.75rem] leading-[1.2] text-balance text-abyss lg:text-[2rem]">
        {title}
      </h3>
      <ul className="mt-5 space-y-2.5 text-[1.0625rem] leading-[1.5] text-balance text-abyss/92 lg:text-[1.125rem]">
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The two futures a plan is made for, and the same family standing between
 * them on the same shore. The light is on the side of what might become
 * possible; nobody in the picture goes anywhere.
 */
export function EitherFuture() {
  const { title, lede, never, possible, link } = home.futures;
  // Turned around: they were lit from the left, and here the sun is on their other side.
  const family = <Glass name="family" sizes="(min-width: 64rem) 36rem, 90vw" className="-scale-x-100" />;

  return (
    <section aria-labelledby="futures-title" className="overflow-x-clip pt-20 sm:pt-24 lg:pt-32">
      <Container className="lg:text-center">
        <h2 id="futures-title" className="type-h2">
          {title}
        </h2>
        <p className="type-lede mt-5 max-w-[34rem] text-balance text-fathom lg:mx-auto">{lede}</p>
      </Container>

      <Container className="mt-14 lg:hidden">
        <Future {...never} />
      </Container>

      <div className={cn("mt-10 lg:mt-16", css.shore)}>
        <div className={css.light} aria-hidden="true" />
        <div className={css.water} aria-hidden="true">
          <Image src={water} alt="" sizes="max(118vw, 60rem)" />
        </div>
        <Container className="relative grid items-end lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,36rem)_minmax(0,1fr)]">
          <Future {...never} className="max-lg:hidden lg:pb-24" />
          <div className={cn("mx-auto w-full max-w-[36rem]", css.family)}>
            {family}
            <div className={css.mirror} aria-hidden="true">
              {family}
            </div>
          </div>
          <Future {...possible} className="max-lg:hidden lg:pb-24 lg:pl-10" />
        </Container>
      </div>

      <Container className="relative lg:-mt-10 lg:text-center">
        <Future {...possible} className="mt-2 lg:hidden" />
        <TextLink href={link.href} className="font-medium max-lg:mt-8 max-lg:inline-block">
          {link.label}
        </TextLink>
      </Container>
    </section>
  );
}
