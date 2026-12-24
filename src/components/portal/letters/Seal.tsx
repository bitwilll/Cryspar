import { useId } from "react";
import { cn } from "@/lib/cn";

/** One uneven round, as wax is: the seal's edge, and each ripple in it, smaller and turned. */
const ROUND =
  "M35.9 0C35.5 7 31.6 14.3 27.5 20C23.4 25.7 17.6 31.4 11.1 34.1C4.5 36.9 -5.1 38.5 -11.8 36.4C-18.6 34.2 -25.6 27.4 -29.3 21.3C-33.1 15.2 -34.5 7 -34.4 0C-34.3 -7 -32.7 -15.2 -28.9 -21C-25 -26.8 -17.9 -32.3 -11.2 -34.6C-4.6 -36.8 4.3 -36.6 11.2 -34.5C18.1 -32.3 25.8 -27.5 29.9 -21.8C34.1 -16 36.3 -7 35.9 0Z";

const RIPPLES = [
  { size: 0.76, turn: 14 },
  { size: 0.55, turn: -20 },
  { size: 0.35, turn: 48 },
];

/**
 * The seal on a closed letter: rings on still water, pressed into warm glass.
 * The same seal closes the glass letter in the artwork.
 */
export function Seal({ className }: { className?: string }) {
  const id = useId();
  const shade = "color-mix(in srgb, var(--color-sunrise) 82%, var(--color-amber-ink))";
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={cn("overflow-visible", className)}>
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0.5" stopColor="var(--color-sunrise)" stopOpacity="0.55" />
          <stop offset="0.72" stopColor="var(--color-dawn)" stopOpacity="0.34" />
          <stop offset="1" stopColor="var(--color-dawn)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-under`}>
          <stop offset="0.62" stopColor="var(--color-abyss)" stopOpacity="0.3" />
          <stop offset="1" stopColor="var(--color-abyss)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-wax`} cx="0.42" cy="0.36" r="0.7">
          <stop offset="0" stopColor="#fffaea" />
          <stop offset="0.5" stopColor="var(--color-dawn)" />
          <stop offset="0.86" stopColor="color-mix(in srgb, var(--color-dawn), var(--color-sunrise))" />
          <stop offset="1" stopColor="var(--color-sunrise)" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="60" fill={`url(#${id}-glow)`} />
      <g transform="translate(60 60)" fill="none">
        <circle cy="5" r="41" fill={`url(#${id}-under)`} />
        <path d={ROUND} fill={`url(#${id}-wax)`} />
        {/* The edge turns away from the light; just inside it, the light runs round. */}
        <path d={ROUND} transform="scale(0.965)" stroke={shade} strokeOpacity="0.34" strokeWidth="2.6" />
        <path d={ROUND} transform="scale(0.9)" stroke="#fffaec" strokeOpacity="0.7" strokeWidth="1.8" />
        {RIPPLES.map(({ size, turn }) => (
          <g key={size} transform={`rotate(${turn}) scale(${size})`} strokeLinejoin="round">
            <g transform={`rotate(${-turn}) translate(1.4 2.4) rotate(${turn})`} stroke={shade}>
              <path d={ROUND} strokeOpacity="0.2" strokeWidth={6.4 / size} />
              <path d={ROUND} strokeOpacity="0.3" strokeWidth={3.4 / size} />
            </g>
            <path d={ROUND} stroke="#fffaec" strokeOpacity="0.5" strokeWidth={3.4 / size} />
            <path d={ROUND} stroke="#fffdf5" strokeWidth={1.5 / size} />
          </g>
        ))}
        <circle r="7.2" fill="#fffbee" />
        <circle cx="-1.6" cy="-2" r="3.6" fill="#fff" />
      </g>
    </svg>
  );
}
