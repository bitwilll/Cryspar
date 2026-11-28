import { EstablishedSign, UnknownSign } from "@/components/art/home/EvidenceSigns";
import { Reveal } from "@/components/art/Reveal";
import type { LedgerItem, Source } from "@/content/types";
import { cn } from "@/lib/cn";
import { SourceMarks } from "./SourceMarks";

function Items({
  items,
  sources,
  dashed,
}: {
  items: LedgerItem[];
  sources: Source[];
  dashed?: boolean;
}) {
  return (
    <ul>
      {items.map((item) => (
        <li
          key={item.claim}
          className={cn(
            "border-t border-abyss/14 py-6 first:border-t-0 first:pt-0 last:pb-0",
            dashed && "border-dashed border-abyss/25",
          )}
        >
          <p className="font-serif text-[1.3125rem] leading-[1.32] text-abyss">
            {item.claim}
            <SourceMarks ids={item.sourceIds} sources={sources} />
          </p>
          <p className="type-small mt-2.5 text-fathom">{item.detail}</p>
        </li>
      ))}
    </ul>
  );
}

/**
 * Two columns, deliberately unequal in weight. What is established sits on a
 * solid surface. What is unknown is left open on the sky, ruled with dashes.
 * Each column opens with the same span drawn in its own way: finished and
 * solid on the left, dashed and unfinished on the right. Each sign plays when
 * it is reached, since on a phone the second column is far below the first.
 */
export function EvidenceLedger({
  established,
  unknown,
  sources,
  limit,
}: {
  established: LedgerItem[];
  unknown: LedgerItem[];
  sources: Source[];
  /** Show only the first few of each. */
  limit?: number;
}) {
  const known = limit ? established.slice(0, limit) : established;
  const open = limit ? unknown.slice(0, limit) : unknown;

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-8">
      <section
        aria-labelledby="ledger-established"
        className="glass rounded-[1.25rem] p-7 sm:p-9 lg:p-10"
      >
        <Reveal className="max-w-[20rem]">
          <EstablishedSign />
        </Reveal>
        <h3 id="ledger-established" className="type-h3 mt-6">
          The evidence supports
        </h3>
        <div className="mt-8">
          <Items items={known} sources={sources} />
        </div>
      </section>

      <section aria-labelledby="ledger-unknown" className="p-7 sm:p-9 lg:p-10">
        <Reveal className="max-w-[20rem]">
          <UnknownSign />
        </Reveal>
        <h3 id="ledger-unknown" className="type-h3 mt-6">
          Nobody knows yet
        </h3>
        <div className="mt-8">
          <Items items={open} sources={sources} dashed />
        </div>
      </section>
    </div>
  );
}
