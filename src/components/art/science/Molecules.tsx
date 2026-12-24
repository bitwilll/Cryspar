import { useId, type CSSProperties } from "react";
import { network } from "./network";

const WIDTH = 720;
const HEIGHT = 440;

const sheets = {
  ice: network({ width: WIDTH, height: HEIGHT, size: 48, disorder: 0 }),
  glass: network({ width: WIDTH, height: HEIGHT, size: 48, disorder: 1, seed: 11 }),
};

/**
 * Water as ice, or as glass, molecule by molecule. Inside a Reveal the ice
 * grows outward from one seed, as a crystal does, and the glass sets
 * everywhere at once.
 */
export function Molecules({ as, className }: { as: "ice" | "glass"; className?: string }) {
  const light = useId();
  const { bonds, molecules } = sheets[as];

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={light} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={HEIGHT}>
          <stop stopColor="#5fb0dc" />
          <stop offset="1" stopColor="#135377" />
        </linearGradient>
      </defs>
      {bonds.map((bond, ring) => (
        <g
          key={ring}
          className="art-fade"
          style={{ "--art-i": as === "ice" ? ring * 2.2 : 1, "--art-dur": as === "ice" ? "700ms" : "2600ms" } as CSSProperties}
          stroke={`url(#${light})`}
        >
          <path d={bond} strokeWidth="1.75" strokeOpacity="0.6" />
          <path d={molecules[ring]} strokeWidth="9" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}
