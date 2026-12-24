import { Glass } from "@/components/art/glass/Glass";
import { Container, TextLink } from "@/components/ui";
import { howItWorks } from "@/content";

/** What goes on in the world above while nothing changes below, in order of time. */
export function Meanwhile() {
  const { title, items } = howItWorks.meanwhile;

  return (
    <section id="meanwhile" aria-labelledby="meanwhile-title" className="overflow-x-clip">
      <Container className="grid gap-x-10 pt-20 pb-16 sm:pt-24 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:items-start lg:pt-28 lg:pb-16">
        <h2 id="meanwhile-title" className="type-h1 lg:col-span-8">
          {title}
        </h2>
        {/* The third rung of the helix is the one that was changed. */}
        <Glass
          name="helix"
          sizes="(min-width: 64rem) 30rem, 15rem"
          className="mx-auto my-8 h-[24rem]! w-auto! mask-no-repeat mask-b-from-85% lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:my-0 lg:self-end lg:h-[min(48rem,52vw)]! lg:max-w-none lg:justify-self-start"
        />
        <ol className="lg:col-span-8 lg:mt-12">
          {items.map((item) => (
            <li
              key={item.id}
              className="grid gap-x-10 gap-y-2 border-t border-abyss/14 py-8 lg:grid-cols-8"
            >
              <p className="font-serif text-[1.25rem] leading-[1.35] text-tide lg:col-span-2 lg:pt-1.5">{item.when}</p>
              <div className="lg:col-span-6 lg:pr-8">
                <h3 className="font-serif text-[1.75rem] leading-[1.15] font-light tracking-[-0.015em] text-balance lg:text-[2.125rem]">
                  {item.title}
                </h3>
                <p className="type-body mt-3 max-w-[34rem] text-fathom">{item.text}</p>
                {item.link ? (
                  <TextLink href={item.link.href} className="type-body mt-2 inline-block">
                    {item.link.label}
                  </TextLink>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
