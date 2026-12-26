import { FieldsChart } from "@/components/art/research/FieldsChart";
import { Strand } from "@/components/art/research/Strand";
import { Glass } from "@/components/art/glass/Glass";
import { Deep } from "@/components/site/Sections";
import { SourceMarks } from "@/components/site/SourceMarks";
import { Section, SectionHeading, TextLink } from "@/components/ui";
import { research } from "@/content";

/** Citation marks that point to the sources at the foot of /research. */
function Marks({ ids }: { ids: string[] }) {
  return <SourceMarks ids={ids} sources={research.sources} basePath="" />;
}

/** What repair would have to do: the size of it, across the whole page. */
export function RepairSection() {
  const { title, lede, figure, figureName, figureText, figureSourceIds, already, alreadySourceIds } =
    research.scale;

  return (
    <Section aria-labelledby="repair-title">
      <SectionHeading id="repair-title" title={title}>
        {lede}
      </SectionHeading>
      <p className="mt-14 lg:mt-20">
        <span
          aria-hidden="true"
          className="type-figure block text-[min(12.1vw,9.75rem)] leading-[0.95] tracking-[-0.045em] whitespace-nowrap text-tide lg:text-[min(10.6vw,9.75rem)]"
        >
          {figure}
        </span>
        <span className="sr-only">{figureName} </span>
        <span className="mt-4 block max-w-[30ch] font-serif text-[clamp(1.5rem,1.2rem+1.4vw,2.375rem)] leading-[1.2] font-light tracking-[-0.012em] text-balance lg:mt-6">
          {figureText}
          <Marks ids={figureSourceIds} />
        </span>
      </p>
      <p className="type-lede mt-12 max-w-[38rem] text-fathom lg:mt-16 lg:ml-[calc((100%+2.5rem)/12*7)] lg:max-w-none">
        {already}
        <Marks ids={alreadySourceIds} />
      </p>
    </Section>
  );
}

/** Gene editing, understood by doing it once. */
export function LetterSection() {
  const letter = research.letter;
  const said = ({ text, sourceIds }: { text: string; sourceIds: string[] }) => (
    <>
      {text}
      <Marks ids={sourceIds} />
    </>
  );

  return (
    <Deep id={letter.anchor} labelledBy="letter-title">
      <h2 id="letter-title" className="type-h1 max-w-[16ch] lg:max-w-none">
        {letter.title}
      </h2>
      <p className="type-lede mt-6 max-w-[38rem] text-white/90 lg:max-w-[46rem]">
        {letter.lede}
        <Marks ids={letter.ledeSourceIds} />
      </p>
      <div className="mt-10 lg:mt-6">
        <Strand
          strand={letter.strand}
          wrong={letter.wrong}
          right={letter.right}
          from={letter.guide.from}
          length={letter.guide.length}
          control={letter.control}
          labels={{ find: letter.find, change: letter.change, again: letter.again, tally: letter.tally }}
          texts={{
            searching: said(letter.searching),
            close: letter.close,
            found: said(letter.found),
            changed: said(letter.changed),
          }}
        />
      </div>
      <p className="type-small mt-10 max-w-[38rem] text-sky">{letter.note}</p>
    </Deep>
  );
}

/** Three fields, on one scale of years. */
export function FieldsSection() {
  const { fields } = research;

  return (
    <Section id={fields.anchor} aria-labelledby="fields-title" className="overflow-x-clip">
      <h2 id="fields-title" className="type-h1 max-w-[14ch] lg:max-w-none">
        {fields.title}
      </h2>
      <p className="type-lede mt-6 max-w-[34rem] text-fathom">{fields.lede}</p>
      <div className="mt-14 lg:mt-16">
        <FieldsChart fields={fields} mark={(ids) => <Marks ids={ids} />} />
      </div>
      {/* Over the water that the chart ends in. */}
      <p className="type-body relative mt-10">
        <TextLink href={fields.link.href} className="font-medium">
          {fields.link.label}
        </TextLink>
      </p>
    </Section>
  );
}

/** Our four questions, each with what is known already. */
export function QuestionsSection() {
  const { anchor, title, lede, items } = research.questions;

  return (
    <Section id={anchor} aria-labelledby="questions-title">
      <SectionHeading id="questions-title" title={title}>
        {lede}
      </SectionHeading>
      <ol className="mt-12 border-b border-abyss/14 lg:mt-20">
        {items.map((item) => (
          <li
            key={item.id}
            className="grid gap-x-10 gap-y-4 border-t border-abyss/14 py-9 lg:grid-cols-12 lg:py-12"
          >
            <h3 className="font-serif text-[clamp(1.625rem,1.25rem+1.6vw,2.625rem)] leading-[1.14] font-light tracking-[-0.015em] text-balance lg:col-span-7">
              {item.question}
            </h3>
            <p className="type-body text-fathom lg:col-span-5 lg:pt-2">
              {item.body}
              <Marks ids={item.sourceIds} />
            </p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/** What the program does not do, and what it promises. */
export function RulesSection() {
  const { title, lede, items } = research.rules;

  return (
    <Section aria-labelledby="rules-title" className="overflow-x-clip">
      <div className="grid items-center gap-x-10 gap-y-14 lg:grid-cols-12">
        <div className="mx-auto w-full max-w-[24rem] lg:col-span-5 lg:-ml-40 lg:w-[calc(100%+10rem)] lg:max-w-none">
          <Glass name="cell" sizes="(min-width: 64rem) 40rem, 24rem" />
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <h2 id="rules-title" className="type-h2">
            {title}
          </h2>
          <p className="type-lede mt-5 max-w-[34rem] text-fathom">{lede}</p>
          <ul className="mt-9 border-b border-abyss/14">
            {items.map((item) => (
              <li
                key={item.id}
                className="border-t border-abyss/14 py-5 font-serif text-[clamp(1.25rem,1.1rem+0.6vw,1.5rem)] leading-[1.32] text-pretty"
              >
                {item.text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
