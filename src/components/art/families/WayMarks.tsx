import type { FamilyWay } from "@/content/types";
import { Mark, step } from "../primitives";

/* A sealed sheet: its outline, its folded corner, two written lines and a seal. */
function Sheet({
  x,
  y,
  width,
  height,
  order,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  order: number;
}) {
  const fold = 6;
  const outline = `M${x} ${y}h${width - fold}l${fold} ${fold}v${height - fold}H${x}z`;
  return (
    <g>
      <path d={outline} stroke="none" className="art-fade fill-white/70" style={step(order)} />
      <path d={outline} pathLength={1} className="art-draw" style={step(order)} />
      <path
        d={`M${x + width - fold} ${y}v${fold}h${fold}M${x + 4} ${y + 11}h${width - 9}M${x + 4} ${y + 16.5}h${width - 12}`}
        opacity="0.55"
        pathLength={1}
        className="art-draw"
        style={step(order + 0.6)}
      />
    </g>
  );
}

/* A seal: a ring and its centre, settling into place. */
function Seal({ cx, cy, order }: { cx: number; cy: number; order: number }) {
  return (
    <g className="art-rise" style={step(order, 0.9)}>
      <circle cx={cx} cy={cy} r="3" className="fill-white/70" />
      <circle cx={cx} cy={cy} r="1.1" stroke="none" className="fill-tide" />
    </g>
  );
}

/**
 * One sign for each way a family can hold membership, in the order of
 * `together.ways` in src/content/families.ts. Each accompanies its heading,
 * so they carry no label.
 *
 * - Each in their own name: two sheets side by side, each with its own seal.
 *   Two memberships, two agreements.
 * - One arrangement for the household: one sheet with three seals on it. One
 *   arrangement, and still each adult's own consent: a seal for each.
 *
 * Neither carries dawn, and nothing moves once they have arrived: they show
 * an arrangement in place.
 *
 * Motion: the sheets draw, their lines follow, then the seals settle one by
 * one.
 */
export function WayMark({
  id,
  index = 0,
  className,
}: {
  id: FamilyWay["id"];
  /** The sign's place in the row, so the row draws in order. */
  index?: number;
  className?: string;
}) {
  const at = (part: number) => index * 3 + part;

  if (id === "own-name") {
    return (
      <Mark className={className}>
        <Sheet x={3.5} y={8} width={19} height={31} order={at(0)} />
        <Sheet x={25.5} y={8} width={19} height={31} order={at(0.5)} />
        <Seal cx={12.5} cy={31} order={at(1.5)} />
        <Seal cx={34.5} cy={31} order={at(1.9)} />
      </Mark>
    );
  }

  return (
    <Mark className={className}>
      <Sheet x={7} y={5} width={34} height={38} order={at(0)} />
      <Seal cx={15} cy={35} order={at(1.3)} />
      <Seal cx={24} cy={35} order={at(1.6)} />
      <Seal cx={33} cy={35} order={at(1.9)} />
    </Mark>
  );
}
