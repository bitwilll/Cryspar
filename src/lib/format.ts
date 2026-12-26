const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

/** 1000000 → "$1,000,000" */
export function formatUsd(amount: number): string {
  return usd.format(amount);
}

/** 10.4167 → "10.42"; 104.2 → "104" */
export function formatBtc(amount: number): string {
  const digits = amount >= 100 ? 0 : amount >= 10 ? 1 : 2;
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** Ends a sentence, with a period only where its last word brings no mark of its own: "Robert Morgan Jr." */
export function asSentence(sentence: string): string {
  return /[.?!…]$/.test(sentence) ? sentence : `${sentence}.`;
}

/** 1391 → "1,391 characters" */
export function characters(count: number): string {
  return `${count.toLocaleString("en-US")} ${count === 1 ? "character" : "characters"}`;
}

/** −196 with a real minus sign, never a hyphen. */
export function formatTemperature(celsius: number): string {
  const rounded = Math.round(celsius);
  return `${rounded < 0 ? "−" : ""}${Math.abs(rounded)}`;
}

const longDate = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

/** "2026-03-14" → "March 14, 2026". Dates are stored as plain ISO days. */
export function formatDay(isoDay: string): string {
  return longDate.format(new Date(`${isoDay}T00:00:00Z`));
}
