import { cacheLife } from "next/cache";

export type BtcQuote = {
  /** US dollars per bitcoin. */
  usd: number;
  /** ISO day the rate was read, for example "2026-11-28". */
  asOf: string;
};

const WAIT = 4000;
const WEEK = 60 * 60 * 24 * 7;

async function fromMempool(): Promise<BtcQuote> {
  const response = await fetch("https://mempool.space/api/v1/prices", {
    signal: AbortSignal.timeout(WAIT),
  });
  const data = (await response.json()) as { USD?: unknown; time?: unknown } | null;
  if (!response.ok || typeof data?.USD !== "number" || data.USD <= 0 || typeof data.time !== "number") {
    throw new Error("mempool.space gave no price");
  }
  return { usd: data.USD, asOf: new Date(data.time * 1000).toISOString().slice(0, 10) };
}

async function fromCoinbase(): Promise<BtcQuote> {
  const response = await fetch("https://api.coinbase.com/v2/prices/BTC-USD/spot", {
    signal: AbortSignal.timeout(WAIT),
  });
  const data = (await response.json()) as { data?: { amount?: string } } | null;
  const amount = Number(data?.data?.amount);
  if (!response.ok || !Number.isFinite(amount) || amount <= 0) {
    throw new Error("Coinbase gave no price");
  }
  return { usd: amount, asOf: new Date().toISOString().slice(0, 10) };
}

/**
 * An indicative Bitcoin price, read by the server (never by the visitor's
 * browser). Both sources are asked at once and the first price is taken, so
 * one that is slow or down costs nothing. It is read again about once an hour,
 * behind a visit: the page shows the day it was read, so nobody has to wait
 * for a newer one. Returns null when no source answers: the pages then simply
 * say that Bitcoin is accepted, and it is asked again within minutes.
 */
export async function getBtcQuote(): Promise<BtcQuote | null> {
  "use cache";

  try {
    const quote = await Promise.any([fromMempool(), fromCoinbase()]);
    cacheLife({ stale: 300, revalidate: 60 * 60, expire: WEEK });
    return quote;
  } catch {
    cacheLife({ stale: 300, revalidate: 60, expire: WEEK });
    return null;
  }
}
