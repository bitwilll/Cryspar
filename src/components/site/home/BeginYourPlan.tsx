import { PortalGlimpse } from "@/components/site/PortalGlimpse";
import { ButtonLink, Container, TextLink } from "@/components/ui";
import { home, site } from "@/content/site";
import { beginLink } from "@/server/begin";

/**
 * The smaller first step: four quiet minutes alone. While accounts are not
 * open on a deployment the button leads to the tour instead, and what is only
 * true of an account stays unsaid.
 */
export function BeginYourPlan() {
  const { title, asks, note, signIn, sample, caption } = home.begin;
  const begin = beginLink();
  const open = begin.href === site.begin.href;

  return (
    <section aria-labelledby="begin-title" className="overflow-x-clip py-20 sm:py-24 lg:py-32">
      <Container className="grid gap-x-10 lg:grid-cols-12 lg:grid-rows-[1fr_auto_auto_1fr]">
        <h2 id="begin-title" className="type-h2 lg:col-span-5 lg:col-start-8 lg:row-start-2">
          {title}
        </h2>
        <PortalGlimpse
          caption={caption}
          className="mt-10 min-w-0 lg:col-span-7 lg:col-start-1 lg:row-span-4 lg:row-start-1 lg:mt-0"
        />
        <div className="mt-10 lg:col-span-5 lg:col-start-8 lg:row-start-3 lg:mt-9">
          <ul className="border-b border-abyss/14">
            {asks.map((ask) => (
              <li
                key={ask}
                className="border-t border-abyss/14 py-3.5 font-serif text-[1.375rem] leading-[1.3] text-abyss"
              >
                {ask}
              </li>
            ))}
          </ul>
          {open ? <p className="type-body mt-6 text-fathom">{note}</p> : null}
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
            <ButtonLink href={begin.href}>{begin.label}</ButtonLink>
            {open ? (
              <TextLink href={sample.href} className="inline-flex min-h-11 items-center font-medium">
                {sample.label}
              </TextLink>
            ) : null}
          </div>
          {open ? <p className="type-body mt-6 max-w-[26rem] text-fathom">{signIn}</p> : null}
        </div>
      </Container>
    </section>
  );
}
