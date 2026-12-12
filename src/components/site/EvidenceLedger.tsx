import { EstablishedSign, FrontierSign } from "@/components/art/home/EvidenceSigns";
import { Reveal } from "@/components/art/Reveal";
import type { LedgerItem, Source } from "@/content/types";
import { cn } from "@/lib/cn";
import { SourceMarks } from "./SourceMarks";

function Items({
  items,
  sources,
  basePath,
  dashed,
}: {
  items: LedgerItem[];
  sources: Source[];
  basePath?: string;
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
            <SourceMarks ids={item.sourceIds} sources={sources} basePath={basePath} />
          </p>
          <p className="type-small mt-2.5 text-fathom">{item.detail}</p>
        </li>
      ))}
    </ul>
  );
}

/**
 * Two columns, deliberately different in weight. What has been shown sits on
 * a solid surface. The frontier is open sky, where the work is now; its rules
 * are dashed because that line is still being extended. Each column opens
 * with the same span drawn in its own way: carried all the way across on the
 * left, still being built on the right. Each sign plays when it is reached,
 * since on a phone the second column is far below the first. The home page
 * shows the first few items of each column (`limit`); /science shows them all.
 */
export function EvidenceLedger({
  established,
  frontier,
  sources,
  basePath,
  limit,
}: {
  established: LedgerItem[];
  frontier: LedgerItem[];
  sources: Source[];
  /** The page whose source list the marks jump to; /science when omitted. */
  basePath?: string;
  /** Show only the first few of each. */
  limit?: number;
}) {
  const shown = limit ? established.slice(0, limit) : established;
  const ahead = limit ? frontier.slice(0, limit) : frontier;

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
          What has been shown
        </h3>
        <div className="mt-8">
          <Items items={shown} sources={sources} basePath={basePath} />
        </div>
      </section>

      <section aria-labelledby="ledger-frontier" className="p-7 sm:p-9 lg:p-10">
        <Reveal className="max-w-[20rem]">
          <FrontierSign />
        </Reveal>
        <h3 id="ledger-frontier" className="type-h3 mt-6">
          The frontier
        </h3>
        <div className="mt-8">
          <Items items={ahead} sources={sources} basePath={basePath} dashed />
        </div>
      </section>
    </div>
  );
}
