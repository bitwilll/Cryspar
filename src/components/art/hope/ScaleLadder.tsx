import { Horizon, Onward, Plate, step } from "../primitives";

/* The canvas is 280 x 440, portrait. The ladder stands in the water at y = 404. */
const WATER = 404;
/* The rails, upright and parallel. A splayed or tapered ladder would read as a funnel or a glass. */
const LEFT = 98;
const RIGHT = 182;

/*
 * The rungs stay 28 units apart from y = 380 upward, the solid rails end 16
 * units above the top rung, and the dashes run 88 units beyond. The canvas
 * holds up to ten.
 */
const LOWEST = 380;
const GAP = 28;
const MOST = 10;

const round = (value: number) => Math.round(value * 100) / 100;

/** The ladder for a number of rungs: each rung bottom to top, with its place in the arrival. */
function layout(count: number) {
  const rungs = Array.from({ length: count }, (_, index) => ({
    y: LOWEST - index * GAP,
    order: round(2 + index * 0.45),
  }));
  const railTop = LOWEST - (count - 1) * GAP - 16;
  return {
    rungs,
    railTop,
    openTop: railTop - 88,
    /* The dashes arrive just after the top rung. */
    onwardOrder: round(2 + (count - 1) * 0.45 + 0.6),
  };
}

/**
 * What the cold already keeps, as a ladder standing in still water: one rung
 * for each row of the rung list beside it, in the list's order, from routine
 * practice at the bottom up through results shown in research. The rungs are
 * evenly spaced, not to scale. Above the top rung the rails carry on in
 * traveling dashes into open sky, unlabelled: a frontier is never drawn as
 * reached, and nothing up there is named.
 *
 * `rungs` is the number of rows the list shows (on /hope, the recovery
 * results; the structure-only result stands apart, and the frontier is not a
 * rung). The page passes the list's length, so the two always agree.
 *
 * A data picture, so it stays cool: no dawn, no wash and no fill. The status
 * of each rung is in the list. The list is the labeled ladder, so the drawing
 * carries no label.
 *
 * Used on /hope, sticky beside the rung list in "What the cold already keeps".
 * /science keeps its own ladder.
 *
 * Motion: the water draws, the rails rise out of it, and the rungs arrive one
 * by one from the bottom up. Afterwards the dashes keep traveling upward.
 */
export function ScaleLadder({
  rungs: count = 8,
  className,
  play,
}: {
  /** How many rungs to draw: the number of rows in the list beside it, 1 to 10. */
  rungs?: number;
  className?: string;
  play?: boolean;
}) {
  const { rungs, railTop, openTop, onwardOrder } = layout(
    Math.min(MOST, Math.max(1, Math.round(count))),
  );

  return (
    <Plate viewBox="0 0 280 440" className={className} play={play}>
      <Horizon y={WATER} to={280} order={0} />

      {/* The rails, drawn upward from the water so the ladder rises, and their reflection. */}
      <path
        d={`M${LEFT} ${WATER}V${railTop}M${RIGHT} ${WATER}V${railTop}`}
        pathLength={1}
        className="art-draw"
        style={step(1, 1.6)}
      />
      <path
        d={`M${LEFT} ${WATER + 8}v16M${RIGHT} ${WATER + 8}v16`}
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(1)}
      />

      {rungs.map(({ y, order }) => (
        <path
          key={y}
          d={`M${LEFT} ${y}H${RIGHT}`}
          pathLength={1}
          className="art-draw"
          style={step(order, 0.5)}
        />
      ))}

      {/* Open sky above: the rails carry on, still being drawn. */}
      <Onward d={`M${LEFT} ${railTop}V${openTop}`} order={onwardOrder} dur={8} />
      <Onward d={`M${RIGHT} ${railTop}V${openTop}`} order={onwardOrder} dur={8} />
    </Plate>
  );
}
