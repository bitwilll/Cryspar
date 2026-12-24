import type { CSSProperties } from "react";

/*
 * A drawing of the brain's electrical activity while a person is cooled for
 * surgery and rewarmed, after Stecker 2001: continuous, then in bursts, then
 * silent, and back in the reverse order. The shape follows the paper; the
 * wiggles themselves are drawn, not recorded.
 */
function trace(width: number, height: number, cycles: number): string {
  const middle = height / 2;
  const step = width / (cycles * 7);
  let phase = 0;
  let path = `M0 ${middle}`;
  for (let x = step; x <= width; x += step) {
    const at = x / width;
    const from = Math.min(at, 1 - at) / 0.5; // 0 at either end, 1 in the middle
    const slowing = 1 - 0.45 * from;
    phase += (step / width) * cycles * Math.PI * 2 * slowing;
    const steady = 1 - Math.min(1, Math.max(0, (from - 0.42) / 0.1));
    const burst = from > 0.42 && from < 0.76 ? Math.max(0, Math.sin(((from - 0.42) / 0.34) * Math.PI * 3)) ** 0.7 * (1.25 - from * 0.55) : 0;
    const strength = Math.max(steady * (0.62 + 0.2 * Math.sin(phase * 0.13)), burst);
    const wave = Math.sin(phase) * 0.6 + Math.sin(phase * 1.73 + 1.1) * 0.34 + Math.sin(phase * 0.41 + 2) * 0.32;
    path += `L${Math.round(x * 10) / 10} ${Math.round((middle - wave * strength * middle * 0.8) * 10) / 10}`;
  }
  return path;
}

const wide = trace(1440, 240, 74);
const narrow = trace(390, 150, 30);

export function BrainLine() {
  return (
    <>
      <svg viewBox="0 0 1440 240" className="hidden w-full sm:block" fill="none" aria-hidden="true">
        <Line d={wide} width={2} />
      </svg>
      <svg viewBox="0 0 390 150" className="w-full sm:hidden" fill="none" aria-hidden="true">
        <Line d={narrow} width={1.5} />
      </svg>
    </>
  );
}

function Line({ d, width }: { d: string; width: number }) {
  return (
    <path
      d={d}
      pathLength={1}
      stroke="#1b6a94"
      strokeWidth={width}
      strokeLinejoin="round"
      className="art-draw"
      style={{ "--art-dur": "6500ms" } as CSSProperties}
    />
  );
}
