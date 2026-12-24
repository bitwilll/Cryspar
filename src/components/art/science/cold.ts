/*
 * How far cold slows chemistry, after Best 2008 (Rejuvenation Research 11:493):
 * the Arrhenius equation, for an enzyme with an activation energy of 54,810
 * joules per mole. Its table 1 gives, for what takes 6 minutes at 37 °C,
 * 1.8 hours at 0 °C, 4.5 years at −80 °C, 34,000 years at −120 °C and 10^23
 * years at −196 °C; these functions return the same.
 */
const ENERGY_OVER_GAS = 54_810 / 8.314;
const BODY = 310;
const MINUTES_PER_YEAR = 525_960;

/** The two ends of the scale, in °C. */
export const WARM = 37;
export const COLD = -196;

/** Where a temperature lies between them: 0 at 37 °C, 1 at −196 °C. */
export const depthOf = (celsius: number) => (WARM - celsius) / (WARM - COLD);

/** How long, in minutes, what takes six minutes at 37 °C would take. */
function sixMinutesAt(celsius: number): number {
  return 6 * Math.exp(ENERGY_OVER_GAS * (1 / (celsius + 273) - 1 / BODY));
}

export const yearsAt = (celsius: number) => sixMinutesAt(celsius) / MINUTES_PER_YEAR;

const LARGE = [
  [1e21, "billion trillion"],
  [1e18, "million trillion"],
  [1e15, "thousand trillion"],
  [1e12, "trillion"],
  [1e9, "billion"],
  [1e6, "million"],
] as const;

/** Two significant digits: 1.8, 45, 340, 34,000. */
function figure(value: number): string {
  const step = 10 ** (Math.floor(Math.log10(value)) - 1);
  const rounded = Math.round(value / step) * step;
  return rounded.toLocaleString("en-US", { maximumFractionDigits: rounded < 10 ? 1 : 0 });
}

const say = (value: number, unit: string) => {
  const number = figure(value);
  return { number, unit: number === "1" ? unit : `${unit}s` };
};

/** The same time in words: { number: "4.5", unit: "years" }. */
export function longTime(celsius: number): { number: string; unit: string } {
  const minutes = sixMinutesAt(celsius);
  if (minutes < 59.5) return say(minutes, "minute");
  if (minutes < 1430) return say(minutes / 60, "hour");
  if (minutes < 60 * 1440) return say(minutes / 1440, "day");
  const years = minutes / MINUTES_PER_YEAR;
  if (years < 0.97) return say(years * 12, "month");
  for (const [size, name] of LARGE) {
    if (years >= size * 0.995) return { number: figure(years / size), unit: `${name} years` };
  }
  return say(years, "year");
}
