import { Reveal } from "@/components/art/Reveal";
import { TierMark } from "@/components/art/TierMarks";
import { ButtonLink, Check } from "@/components/ui";
import type { Tier } from "@/content/types";
import { getBtcQuote } from "@/lib/btc";
import { cn } from "@/lib/cn";
import { formatBtc, formatDay, formatUsd } from "@/lib/format";

/**
 * The three memberships as one ledger: columns divided by hairlines on a
 * single surface, so they read as one offer at three depths rather than three
 * competing cards.
 */
export async function TierLedger({
  tiers,
  compact = false,
}: {
  tiers: Tier[];
  /** Show fewer inclusions, for the home page. */
  compact?: boolean;
}) {
  const quote = await getBtcQuote();

  return (
    <div>
      <Reveal className="glass grid rounded-[1.25rem] lg:grid-cols-3">
        {tiers.map((tier, index) => {
          const includes = compact ? tier.includes.slice(0, 4) : tier.includes;
          return (
            <article
              key={tier.id}
              aria-labelledby={`tier-${tier.id}`}
              className={cn(
                "flex flex-col p-7 sm:p-9",
                index > 0 && "border-t border-abyss/10 lg:border-t-0 lg:border-l",
              )}
            >
              <TierMark tier={tier.id} flush className="mb-6 size-14" />
              <h3 id={`tier-${tier.id}`} className="type-h3">
                {tier.name}
              </h3>
              <p className="type-small mt-1.5 text-fathom lg:min-h-[3.1em]">{tier.audience}</p>

              <p className="mt-8 flex flex-wrap items-baseline gap-x-2.5">
                {tier.priceIsFrom ? <span className="type-small text-fathom">from</span> : null}
                <span className="type-figure text-[clamp(2.25rem,1.6rem+1.9vw,3rem)] leading-none text-abyss">
                  {formatUsd(tier.priceUsd)}
                </span>
              </p>
              <p className="type-small tabular mt-2.5 min-h-[1.5em] text-fathom">
                {quote
                  ? `About ${formatBtc(tier.priceUsd / quote.usd)} BTC, indicative`
                  : "Payable in US dollars or Bitcoin"}
              </p>

              <p className="type-body mt-7 text-abyss/90">{tier.summary}</p>

              <ul className="mt-7 space-y-3 border-t border-abyss/10 pt-7">
                {includes.map((item) => (
                  <li key={item} className="type-small flex gap-3 text-abyss">
                    <Check className="mt-1 text-tide" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-9">
                <ButtonLink
                  href={`/consultation?tier=${tier.id}`}
                  variant={index === 0 ? "primary" : "quiet"}
                  className="w-full"
                >
                  Ask about {tier.name}
                </ButtonLink>
              </div>
            </article>
          );
        })}
      </Reveal>

      <p className="type-small mt-5 max-w-[46rem] text-fathom">
        {quote
          ? `Bitcoin figures are indicative, at ${formatUsd(Math.round(quote.usd))} per bitcoin on ${formatDay(quote.asOf)}. The amount you pay is fixed at the rate agreed on the day you settle.`
          : "Bitcoin is accepted. The amount you pay is fixed at the rate agreed on the day you settle."}{" "}
        We never publish a payment address on this website.
      </p>
    </div>
  );
}
