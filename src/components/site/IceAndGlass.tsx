import { Reveal } from "@/components/art/Reveal";
import { Molecules } from "@/components/art/science/Molecules";
import { SourceMarks } from "@/components/site/SourceMarks";
import { Container } from "@/components/ui";
import { science } from "@/content";

/** Why cold alone is not enough: the same water as ice, and as glass. */
export function IceAndGlass() {
  const { title, text, sourceIds, ice, glass } = science.ice;

  return (
    <section aria-labelledby="ice-title" className="overflow-hidden py-20 sm:py-24 lg:py-32">
      <Container className="grid gap-x-10 gap-y-7 lg:grid-cols-12 lg:items-end">
        <h2 id="ice-title" className="type-h1 lg:col-span-6">
          {title}
        </h2>
        <p className="type-lede max-w-[36rem] text-fathom lg:col-span-6 lg:col-start-7">
          {text}
          <SourceMarks ids={sourceIds} sources={science.sources} basePath="" />
        </p>
      </Container>

      <div className="mt-14 grid gap-y-14 md:grid-cols-2 lg:mt-20">
        {([["ice", ice], ["glass", glass]] as const).map(([kind, words]) => (
          <div key={kind}>
            <Reveal
              className={
                kind === "ice"
                  ? "mask-no-repeat mask-r-from-88% mask-t-from-70% mask-b-from-70% md:mask-l-from-70%"
                  : "mask-no-repeat mask-l-from-88% mask-t-from-70% mask-b-from-70% md:mask-r-from-70%"
              }
            >
              <Molecules as={kind} className="block h-[17rem] w-full sm:h-[24rem] lg:h-[29rem]" />
            </Reveal>
            <div
              className={`mt-5 px-6 sm:px-8 lg:mt-7 ${kind === "ice" ? "lg:ml-auto lg:max-w-[39rem] lg:px-12" : "md:pl-5 lg:pr-12"}`}
            >
              <h3 className="type-h2">{words.title}</h3>
              <p className="type-lede mt-3 max-w-[27rem] text-fathom">{words.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
