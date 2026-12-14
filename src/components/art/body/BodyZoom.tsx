import type { CSSProperties } from "react";
import { helix } from "../research/helix";
import { Plate, loop, step } from "../primitives";
import { BodyFigure } from "./BodyFigure";
import { at, type Point } from "./geometry";

/**
 * Where gene editing comes in, as a zoom: the same body as the stages, then
 * one cell enlarged from it, then a short length of its DNA enlarged again,
 * with one chosen place on it. Each panel is 240 x 300.
 *
 * `BodyZoomWide` draws the three side by side on one 720 x 300 canvas, with
 * faint lines that open out from each ring to the next panel, as a
 * magnifying glass does. `BodyZoomPanel` draws one panel alone, for narrow
 * screens, where the panels stack under one another.
 *
 * The dawn point is the one chosen place in the DNA: possibility, as on the
 * rest of /research. It is the drawing's only warm shape, and it pictures a
 * place research asks about, never a result.
 *
 * Motion: each panel draws in turn; the chosen place breathes.
 */

export type ZoomStepId = "body" | "cell" | "dna";

const PANEL = 240;

/** The body panel's ring: one place in the chest, in figure units. */
const BODY_RING: Point = [12, 88];
const BODY_RING_R = 9;
/** The cell and its nucleus, in panel units. */
const CELL = { cx: 120, cy: 150, r: 78 };
const NUCLEUS = { cx: 128, cy: 140, r: 30 };
const CELL_RING = { cx: 136, cy: 134, r: 8 };
/** Small bodies in the cell, as quiet ovals: [cx, cy, rx, ry, angle]. */
const ORGANELLES = [
  [76, 118, 9, 4, -20],
  [82, 186, 11, 4.5, 25],
  [150, 200, 8, 3.5, -10],
  [176, 128, 7, 3, 40],
  [108, 214, 5, 2.5, 0],
] as const;
/** Threads of DNA inside the nucleus, drawn faint. */
const THREADS = [
  "M110 132c4-6 10 4 15-2s8 6 13 0",
  "M114 150c4 5 9-5 14 0s9 5 13-1",
  "M118 120c3 4 7-3 11 1",
] as const;

const DNA = helix({ x0: 18, x1: 222, cy: 150, amp: 26, period: 92, rungsPerPeriod: 8 });
/** The chosen place: the rung nearest the middle of the panel. */
const CHOSEN = DNA.rungs.reduce((best, rung) =>
  Math.abs(rung[0] - 120) < Math.abs(best[0] - 120) ? rung : best,
);

const bodyPlacement = (x: number) => ({ cx: x + 120, top: 30, scale: 1 });

function BodyPanel({ x, order }: { x: number; order: number }) {
  const [rx, ry] = at(bodyPlacement(x), BODY_RING);
  return (
    <g>
      <BodyFigure placement={bodyPlacement(x)} order={order} opacity={0.55} />
      <circle cx={rx} cy={ry} r={BODY_RING_R} stroke="none" className="art-fade fill-white/70" style={step(order + 2)} />
      <circle
        cx={rx}
        cy={ry}
        r={BODY_RING_R}
        transform={`rotate(-90 ${rx} ${ry})`}
        pathLength={1}
        className="art-draw"
        style={step(order + 2)}
      />
    </g>
  );
}

function CellPanel({ x, order }: { x: number; order: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <circle cx={CELL.cx} cy={CELL.cy} r={CELL.r} stroke="none" className="art-fade fill-white/70" style={step(order)} />
      <circle
        cx={CELL.cx}
        cy={CELL.cy}
        r={CELL.r}
        transform={`rotate(-90 ${CELL.cx} ${CELL.cy})`}
        pathLength={1}
        className="art-draw"
        style={step(order)}
      />
      <g opacity="0.3" className="art-fade" style={step(order + 1.5)}>
        {ORGANELLES.map(([cx, cy, rx, ry, angle]) => (
          <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${angle} ${cx} ${cy})`} />
        ))}
      </g>
      <circle
        cx={NUCLEUS.cx}
        cy={NUCLEUS.cy}
        r={NUCLEUS.r}
        stroke="none"
        className="art-fade fill-sky/60"
        style={step(order + 1)}
      />
      <circle
        cx={NUCLEUS.cx}
        cy={NUCLEUS.cy}
        r={NUCLEUS.r}
        opacity="0.55"
        transform={`rotate(-90 ${NUCLEUS.cx} ${NUCLEUS.cy})`}
        pathLength={1}
        className="art-draw"
        style={step(order + 1)}
      />
      <g opacity="0.3">
        {THREADS.map((d) => (
          <path key={d} d={d} pathLength={1} className="art-draw" style={step(order + 2)} />
        ))}
      </g>
      <circle
        cx={CELL_RING.cx}
        cy={CELL_RING.cy}
        r={CELL_RING.r}
        transform={`rotate(-90 ${CELL_RING.cx} ${CELL_RING.cy})`}
        pathLength={1}
        className="art-draw"
        style={step(order + 2.5)}
      />
    </g>
  );
}

function DnaPanel({ x, order }: { x: number; order: number }) {
  const [cx, y1, y2] = CHOSEN;
  const cy = (y1 + y2) / 2;
  return (
    <g transform={`translate(${x} 0)`}>
      {DNA.strands.map((d) => (
        <path key={d} d={d} opacity="0.3" pathLength={1} className="art-draw" style={step(order)} />
      ))}
      <g opacity="0.55" className="art-fade" style={step(order + 1)}>
        {DNA.rungs
          .filter(([rungX]) => rungX !== cx)
          .map(([rungX, top, bottom]) => (
            <line key={rungX} x1={rungX} x2={rungX} y1={top} y2={bottom} />
          ))}
      </g>
      {DNA.near.map((d, index) => (
        <path key={d} d={d} pathLength={1} className="art-draw" style={step(order + 0.5 + index * 0.15)} />
      ))}
      {/* The chosen place: one rung, drawn as the light. */}
      <g className="art-breathe" style={{ ...loop({ dur: 8 }), "--art-low": 0.6 } as CSSProperties}>
        <circle cx={cx} cy={cy} r="6" stroke="none" className="art-fade fill-dawn" style={step(order + 3)} />
      </g>
      <circle cx={cx} cy={cy} r="9" pathLength={1} className="art-draw" style={step(order + 3)} />
    </g>
  );
}

/** A panel alone is cropped to its subject, so the stack carries no empty sky. */
const VIEWS: Record<ZoomStepId, string> = {
  body: `0 0 ${PANEL} 300`,
  cell: `0 66 ${PANEL} 168`,
  dna: `0 108 ${PANEL} 84`,
};

/** One panel alone, for narrow screens. */
export function BodyZoomPanel({
  step: id,
  label,
  className,
}: {
  step: ZoomStepId;
  label?: string;
  className?: string;
}) {
  return (
    <Plate viewBox={VIEWS[id]} label={label} className={className}>
      {id === "body" ? <BodyPanel x={0} order={0} /> : null}
      {id === "cell" ? <CellPanel x={0} order={0} /> : null}
      {id === "dna" ? <DnaPanel x={0} order={0} /> : null}
    </Plate>
  );
}

/** The three panels side by side, joined by the lines of the zoom. */
export function BodyZoomWide({ label, className }: { label?: string; className?: string }) {
  const [rx, ry] = at(bodyPlacement(0), BODY_RING);
  const cellX = PANEL;
  const dnaX = PANEL * 2;
  // Each ring opens out to the whole of the next panel's subject.
  const toCell = `M${rx} ${ry - BODY_RING_R}L${cellX + CELL.cx} ${CELL.cy - CELL.r}M${rx} ${ry + BODY_RING_R}L${cellX + CELL.cx} ${CELL.cy + CELL.r}`;
  const ringX = cellX + CELL_RING.cx;
  const toDna = `M${ringX} ${CELL_RING.cy - CELL_RING.r}L${dnaX + 18} 112M${ringX} ${CELL_RING.cy + CELL_RING.r}L${dnaX + 18} 188`;
  return (
    <Plate viewBox={`0 0 ${PANEL * 3} 300`} label={label} className={className}>
      <BodyPanel x={0} order={0} />
      <path d={toCell} opacity="0.3" pathLength={1} className="art-draw" style={step(3)} />
      <CellPanel x={cellX} order={4} />
      <path d={toDna} opacity="0.3" pathLength={1} className="art-draw" style={step(7)} />
      <DnaPanel x={dnaX} order={8} />
    </Plate>
  );
}
