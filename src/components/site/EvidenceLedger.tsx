import type { ReactNode } from "react";
import { SourceMarks } from "@/components/site/SourceMarks";
import { Container, TextLink } from "@/components/ui";
import type { ScienceContent, Source } from "@/content/types";
import css from "./EvidenceLedger.module.css";

/**
 * What has been shown, scale by scale, from a cell to an organ to a brain: the
 * year, the result, and under it what it was shown in. The last rung is the
 * whole person, where every line is still open, in the light before sunrise.
 */
export function EvidenceLedger({
  evidence,
  sources,
}: {
  evidence: ScienceContent["evidence"];
  sources: Source[];
}) {
  const { title, lede, groups, frontier } = evidence;

  return (
    <section id="evidence" aria-labelledby="evidence-title">
      <Container className="pt-20 sm:pt-24 lg:pt-32">
        <div className="mb-14 grid gap-x-10 gap-y-5 lg:mb-20 lg:grid-cols-12 lg:items-end">
          <h2 id="evidence-title" className="type-h1 lg:col-span-6">
            {title}
          </h2>
          <p className="type-lede text-balance text-fathom lg:col-span-6 lg:col-start-7 lg:pb-2">{lede}</p>
        </div>
        {groups.map((group) => (
          <Rung key={group.id} title={group.title} status={group.status}>
            {group.rows.map((row) => (
              <Line key={row.id} lead={row.year} text={row.text} note={row.scope} ids={row.sourceIds} sources={sources} />
            ))}
          </Rung>
        ))}
      </Container>

      <div id="open-problems" className={css.frontier}>
        <div className="sea-scene absolute inset-0 -z-10" aria-hidden="true">
          <span className="sea-light" />
          <span className="sea-sun" />
        </div>
        <Container>
          <Rung title={frontier.title} status={frontier.status} lede={frontier.lede} link={frontier.link}>
            {frontier.problems.map((problem) => (
              <Line
                key={problem.id}
                lead={frontier.open}
                text={problem.text}
                note={`${frontier.today}: ${problem.today}`}
                ids={problem.sourceIds}
                sources={sources}
              />
            ))}
          </Rung>
        </Container>
      </div>
    </section>
  );
}

/** One scale. Its name stays in view beside its lines. */
function Rung({
  title,
  status,
  lede,
  link,
  children,
}: {
  title: string;
  status: string;
  lede?: string;
  link?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <div className="grid gap-x-10 border-t border-abyss/20 pt-8 pb-10 lg:grid-cols-12 lg:pt-9 lg:pb-12">
      <div className="self-start print:break-after-avoid lg:sticky lg:top-[calc(var(--header-h)+2.25rem)] lg:col-span-3">
        <h3 className="type-h2">{title}</h3>
        <p className="type-lede mt-1.5 text-tide">{status}</p>
        {lede ? <p className="type-body mt-5 max-w-[17rem]">{lede}</p> : null}
        {link ? (
          <TextLink href={link.href} className="mt-5 inline-block font-medium text-balance max-lg:hidden">
            {link.label}
          </TextLink>
        ) : null}
      </div>
      <ol className="mt-5 lg:col-span-9 lg:-mt-5">{children}</ol>
      {link ? (
        <TextLink href={link.href} className="mt-4 justify-self-start font-medium lg:hidden">
          {link.label}
        </TextLink>
      ) : null}
    </div>
  );
}

function Line({
  lead,
  text,
  note,
  ids,
  sources,
}: {
  lead: ReactNode;
  text: string;
  note?: string;
  ids: string[];
  sources: Source[];
}) {
  const marks = <SourceMarks ids={ids} sources={sources} basePath="" />;

  return (
    <li className="grid grid-cols-[4.75rem_minmax(0,1fr)] items-baseline border-b border-abyss/12 py-5 last:border-0 sm:grid-cols-[8.75rem_minmax(0,1fr)]">
      <span className="type-figure tabular text-[1.75rem] leading-none text-tide sm:text-[3rem]">{lead}</span>
      <div>
        <p className="font-serif text-[1.375rem] leading-[1.25] text-balance sm:text-[1.75rem] sm:leading-[1.2] sm:font-light sm:tracking-[-0.01em]">
          {text}
          {note ? null : marks}
        </p>
        {note ? (
          <p className="type-body mt-1.5 text-fathom">
            {note}
            {marks}
          </p>
        ) : null}
      </div>
    </li>
  );
}
