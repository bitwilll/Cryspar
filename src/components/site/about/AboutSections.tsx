import { Glass } from "@/components/art/glass/Glass";
import { Deep } from "@/components/site/Sections";
import { SourceMarks } from "@/components/site/SourceMarks";
import { Container, TextLink } from "@/components/ui";
import { about } from "@/content";

const line =
  "font-serif text-[1.5rem] leading-[1.24] font-light tracking-[-0.01em] text-balance text-abyss lg:text-[1.875rem]";

/** What Cryspar does and what it does not, face to face, the second as plain as the first. */
export function WorkLedger() {
  const { does, doesNot } = about.work;
  return (
    <div className="pt-16 pb-24 lg:pt-24 lg:pb-32">
      <Container className="grid gap-y-20 lg:grid-cols-2">
        <section aria-labelledby="does-title" className="lg:pr-16">
          <h2 id="does-title" className="type-h2">
            {does.title}
          </h2>
          <ul className="mt-8 space-y-9 lg:mt-12">
            {does.items.map((item) => (
              <li key={item.title}>
                <p className={line}>{item.title}</p>
                <p className="type-body mt-2.5 max-w-[28rem] text-fathom">
                  {item.body}
                  <SourceMarks ids={item.sourceIds ?? []} sources={about.sources} basePath="" />
                </p>
              </li>
            ))}
          </ul>
        </section>
        <section
          aria-labelledby="does-not-title"
          className="lg:border-l lg:border-abyss/14 lg:pl-16"
        >
          <h2 id="does-not-title" className="type-h2">
            {doesNot.title}
          </h2>
          <ul className="mt-8 space-y-7 lg:mt-12">
            {doesNot.items.map((item) => (
              <li key={item} className={line}>
                {item}
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </div>
  );
}

/** Three rules, below the surface, where they hold whatever the weather. */
export function Rules() {
  const { title, rules } = about.decide;
  return (
    <Deep labelledBy="decide-title">
      <h2 id="decide-title" className="type-h2">
        {title}
      </h2>
      <ol className="mt-14 border-b border-white/18 lg:mt-20">
        {rules.map((rule) => (
          <li
            key={rule.title}
            className="grid items-baseline gap-x-10 gap-y-3 border-t border-white/18 py-8 lg:grid-cols-12 lg:py-11"
          >
            <h3 className="font-serif text-[1.875rem] leading-[1.12] font-light tracking-[-0.015em] text-balance lg:col-span-6 lg:text-[2.75rem]">
              {rule.title}
            </h3>
            <p className="type-lede max-w-[32rem] text-balance text-sky lg:col-span-6">{rule.body}</p>
          </li>
        ))}
      </ol>
    </Deep>
  );
}

/** How to check all of it, without asking us. */
export function CheckUs() {
  const { title, ways } = about.check;
  return (
    <section id="check" aria-labelledby="check-title" className="pt-24 pb-14 lg:pt-36 lg:pb-16">
      <Container>
        <div className="grid items-center gap-x-10 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="check-title" className="type-h2 max-w-[14ch]">
              {title}
            </h2>
            <ul className="mt-10 lg:mt-14">
              {ways.map(({ link, body }) => (
                <li key={link.href} className="border-t border-abyss/14 py-5">
                  <TextLink
                    href={link.href}
                    className="inline-block font-serif text-[1.5rem] leading-[1.25] font-light text-balance text-abyss lg:text-[1.75rem]"
                  >
                    {link.label}
                  </TextLink>
                  <p className="type-body mt-1.5 text-fathom">{body}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="mx-auto w-full max-w-[18rem] lg:col-span-5 lg:max-w-[27rem]">
            <Glass name="passkey" sizes="(min-width: 64rem) 27rem, 18rem" />
          </div>
        </div>
      </Container>
    </section>
  );
}
