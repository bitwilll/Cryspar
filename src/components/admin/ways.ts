/**
 * A row that leads somewhere as a whole. It lights up a little outside the
 * column, so that its words stay in line with everything else on the page.
 */
export const wayStyles = "relative -mx-3 rounded-xl px-3 transition-colors duration-200 hover:bg-white/60";

/** The hairline between two such rows, as wide as the column. */
export const wayRuleStyles =
  "not-first:before:absolute not-first:before:inset-x-3 not-first:before:top-0 not-first:before:h-px not-first:before:bg-abyss/10";
