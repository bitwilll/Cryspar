import type { CSSProperties } from "react";
import { Glass } from "@/components/art/glass/Glass";
import { Reveal } from "@/components/art/Reveal";
import { TextLink } from "@/components/ui";
import type { Tier } from "@/content/types";
import { getBtcQuote } from "@/lib/btc";
import { cn } from "@/lib/cn";
import { formatBtc, formatUsd } from "@/lib/format";
import { TIER_GLASS } from "./tierGlass";
import styles from "./Tiers.module.css";

/**
 * The three memberships as three pieces of glass on one waterline, each with
 * its name, its price, who it is for and, in full, the one thing that sets it
 * apart. The short form is for the home page.
 *
 * Whoever shows this sets the terms beside it. With `onSea`, the page has laid
 * its own water behind the pieces; otherwise they stand on a still sheet of it.
 */
export async function Tiers({
  tiers,
  short = false,
  onSea = false,
}: {
  tiers: Tier[];
  short?: boolean;
  onSea?: boolean;
}) {
  const quote = short ? null : await getBtcQuote();

  return (
    <Reveal as="ul" className={cn(styles.tiers, onSea && styles.onSea, short && styles.short, "isolate")}>
      {tiers.map((tier, index) => (
        <li key={tier.id} className={styles.tier} style={{ "--art-i": index } as CSSProperties}>
          <div className={styles.water} aria-hidden="true" />
          <div className={styles.stand}>
            <Glass
              name={TIER_GLASS[tier.id]}
              sizes="(min-width: 64rem) 22rem, 18rem"
              eager={onSea}
              className="art-rise"
            />
          </div>
          <h3 className="type-h2 mt-6 text-[2.25rem]">{tier.name}</h3>
          <p className="type-figure mt-2 text-[2.25rem] leading-tight">
            {tier.priceIsFrom ? <span className="text-[1.25rem]">from </span> : null}
            {formatUsd(tier.priceUsd)}
          </p>
          <p className="type-small tabular mt-1 text-fathom">
            {quote ? `${tier.priceIsFrom ? "From" : "About"} ${formatBtc(tier.priceUsd / quote.usd)} BTC. ` : null}
            {tier.priceNote ? `${tier.priceNote}.` : null}
          </p>
          <p className="type-body mt-5 max-w-[22rem]">{tier.audience}.</p>
          {short ? null : (
            <>
              <p className="type-body mt-2 max-w-[22rem] text-fathom">{tier.apart}.</p>
              <TextLink
                href={`/consultation?tier=${tier.id}`}
                className="mt-4 inline-flex min-h-11 items-center font-medium"
              >
                Ask about {tier.name}
              </TextLink>
            </>
          )}
        </li>
      ))}
    </Reveal>
  );
}
