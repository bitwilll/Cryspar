import type { CSSProperties } from "react";
import { Plate, loop, step } from "../primitives";
import { BodyFigure } from "./BodyFigure";
import { COLD_WATER, DEWAR, GLASS, HEART, VESSELS, at, place, type Placement } from "./geometry";

/**
 * The four stages at the time, drawn on one body: the same figure each time,
 * with what changes drawn on it. Matched to the stage ids in
 * src/content/science.ts; an id with no drawing draws nothing.
 *
 * - stabilize: circulation kept going by machine, a ring of travelling
 *   dashes in the chest, and cold water as level lines either side.
 * - perfuse: the body's own blood vessels as one line branching from the
 *   chest to the head, arms and legs, the solution travelling out along each.
 * - vitrify: the figure filled with a pale glass wash and the scattered,
 *   still dots of a glass. No lattice: there is no ice.
 * - store: the figure, seen through the liquid nitrogen, upright in a dewar
 *   with two walls and the vacuum between them; the level is kept topped up.
 *
 * These are procedure diagrams, so they stay cool and exact, with no dawn.
 * Each carries the stage's own words as its label (science.ts, `plain`).
 *
 * Sizes: "plate" is a 240 x 300 portrait shown about 240px wide, beside the
 * stage's words. "sign" is the same drawing at half the size, 120 x 150, for
 * the stages on the home page. The figure is redrawn at each size, not
 * scaled, so the pen stays 1.5 wide. `deep` sets the washes for the deep
 * band, where the drawing is white on dark water.
 *
 * Motion: the figure draws, then what changes in it. One thing keeps moving
 * in three of them: the circulation, the solution along the vessels, the
 * level that is kept topped up. The glass stays still.
 */

const FRAMES = {
  plate: { viewBox: "0 0 240 300", placement: { cx: 120, top: 30, scale: 1 } },
  sign: { viewBox: "0 0 120 150", placement: { cx: 60, top: 15, scale: 0.5 } },
} as const;

export type BodyStageSize = keyof typeof FRAMES;

/** A ring path length that "3 9" dashes travel without a seam. */
const seamless = (r: number) => Math.max(12, Math.round((2 * Math.PI * r) / 12) * 12);

function Stabilize({ placement, order }: { placement: Placement; order: number }) {
  const [hx, hy] = at(placement, HEART);
  const r = Math.round(14 * placement.scale * 10) / 10;
  return (
    <>
      <BodyFigure placement={placement} order={order} />
      <g>
        {COLD_WATER.flatMap(([y, from, to, opacity], index) =>
          [1, -1].map((side) => (
            <path
              key={`${index}-${side}`}
              d={place(placement, [
                ["M", side * from, y],
                ["L", side * to, y],
              ])}
              opacity={opacity}
              pathLength={1}
              className="art-draw"
              style={step(order + 2 + index * 0.3, 0.9)}
            />
          )),
        )}
      </g>
      <circle
        cx={hx}
        cy={hy}
        r={r}
        opacity="0.3"
        transform={`rotate(-90 ${hx} ${hy})`}
        pathLength={1}
        className="art-draw"
        style={step(order + 3)}
      />
      <g className="art-fade" style={step(order + 4)}>
        <circle
          cx={hx}
          cy={hy}
          r={r}
          pathLength={seamless(r)}
          strokeDasharray="3 9"
          className="art-flow"
          style={loop({ dur: 6 })}
        />
      </g>
    </>
  );
}

function Perfuse({ placement, order }: { placement: Placement; order: number }) {
  const [hx, hy] = at(placement, HEART);
  const paths = VESSELS.map((vessel) => place(placement, vessel));
  return (
    <>
      <BodyFigure placement={placement} order={order} />
      <g opacity="0.45">
        {paths.map((d, index) => (
          <path key={d} d={d} pathLength={1} className="art-draw" style={step(order + 2 + index * 0.25)} />
        ))}
      </g>
      <circle
        cx={hx}
        cy={hy}
        r={Math.max(1.6, 2.5 * placement.scale)}
        stroke="none"
        className="art-fade fill-current"
        style={step(order + 2)}
      />
      <g className="art-fade" style={step(order + 4)}>
        {paths.map((d, index) => (
          <path
            key={d}
            d={d}
            strokeDasharray="3 9"
            className="art-flow"
            style={loop({ dur: 5, delay: -index * 0.7 })}
          />
        ))}
      </g>
    </>
  );
}

function Vitrify({
  placement,
  order,
  glass,
}: {
  placement: Placement;
  order: number;
  glass: string;
}) {
  const r = placement.scale < 1 ? 1.1 : 1.4;
  return (
    <>
      <BodyFigure placement={placement} order={order} wash={glass} />
      <g stroke="none" className="fill-current">
        {GLASS.map((point, index) => {
          const [x, y] = at(placement, point);
          return (
            <circle
              key={`${x}-${y}`}
              cx={x}
              cy={y}
              r={r}
              className="art-rise"
              style={{ ...step(order + 2 + index * 0.08), "--art-rise": "3px" } as CSSProperties}
            />
          );
        })}
      </g>
    </>
  );
}

function Store({
  placement,
  order,
  liquid,
}: {
  placement: Placement;
  order: number;
  liquid: string;
}) {
  // The figure stands a little smaller and lower, so the vessel fits around it.
  const inside: Placement = {
    cx: placement.cx,
    top: placement.top + 22 * placement.scale,
    scale: placement.scale * 0.92,
  };
  return (
    <>
      <path
        d={`${place(inside, DEWAR.liquid)}Z`}
        stroke="none"
        className={`art-fade ${liquid}`}
        style={step(order + 3)}
      />
      <path d={place(inside, DEWAR.outer)} pathLength={1} className="art-draw" style={step(order)} />
      <path
        d={place(inside, DEWAR.inner)}
        opacity="0.3"
        pathLength={1}
        className="art-draw"
        style={step(order + 0.6)}
      />
      <path d={place(inside, DEWAR.lid)} pathLength={1} className="art-draw" style={step(order + 1.2)} />
      <BodyFigure placement={inside} order={order + 1.5} opacity={0.55} />
      <g className="art-breathe" style={{ ...loop({ dur: 9 }), "--art-low": 0.35 } as CSSProperties}>
        <path
          d={place(inside, DEWAR.level)}
          opacity="0.7"
          pathLength={1}
          className="art-draw"
          style={step(order + 3, 1.2)}
        />
      </g>
    </>
  );
}

export function BodyStage({
  stage,
  size = "plate",
  deep = false,
  label,
  play,
  order = 0,
  className,
}: {
  /** A stage id from science.ts. */
  stage: string;
  size?: BodyStageSize;
  /** White on the deep band: lighter washes. */
  deep?: boolean;
  /** The stage's `plain.label`. */
  label?: string;
  play?: boolean;
  /** Position in the arrival, so a row of drawings plays in sequence. */
  order?: number;
  className?: string;
}) {
  const { viewBox, placement } = FRAMES[size];
  const glass = deep ? "fill-white/15" : "fill-white/70";
  const liquid = deep ? "fill-white/10" : "fill-sky/60";

  let drawing = null;
  if (stage === "stabilize") drawing = <Stabilize placement={placement} order={order} />;
  if (stage === "perfuse") drawing = <Perfuse placement={placement} order={order} />;
  if (stage === "vitrify") drawing = <Vitrify placement={placement} order={order} glass={glass} />;
  if (stage === "store") drawing = <Store placement={placement} order={order} liquid={liquid} />;
  if (!drawing) return null;

  return (
    <Plate viewBox={viewBox} label={label} play={play} className={className}>
      {drawing}
    </Plate>
  );
}
