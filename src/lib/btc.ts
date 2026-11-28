import { cacheLife } from "next/cache";

export type BtcQuote = {
  /** US dollars per bitcoin. */
  usd: number;
  /** ISO day the rate was read, for example "2026-11-28". */
  asOf: string;
};

async function fromMempool(): Promise<BtcQuote | null> {
  const response = await fetch("https://mempool.space/api/v1/prices", {
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) return null;
  const data: unknown = await response.json();
  if (typeof data !== "object" || data === null) return null;
  const { USD, time } = data as { USD?: unknown; time?: unknown };
  if (typeof USD !== "number" || USD <= 0 || typeof time !== "number") return null;
  return { usd: USD, asOf: new Date(time * 1000).toISOString().slice(0, 10) };
}

async function fromCoinbase(): Promise<BtcQuote | null> {
  const response = await fetch("https://api.coinbase.com/v2/prices/BTC-USD/spot", {
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) return null;
  const data: unknown = await response.json();
  const amount = Number((data as { data?: { amount?: string } })?.data?.amount);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  return { usd: amount, asOf: new Date().toISOString().slice(0, 10) };
}

/**
 * An indicative Bitcoin price, read by the server (never by the visitor's
 * browser) and cached for about an hour. Returns null when no source answers;
 * the pages then simply say that Bitcoin is accepted.
 */
export async function getBtcQuote(): Promise<BtcQuote | null> {
  "use cache";
  cacheLife("hours");

  for (const source of [fromMempool, fromCoinbase]) {
    try {
      const quote = await source();
      if (quote) return quote;
    } catch {
      // Try the next source.
    }
  }
  return null;
}
