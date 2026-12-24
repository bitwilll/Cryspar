import type { CSSProperties } from "react";

/**
 * A few far-off birds beside the sun, flying toward the light. Each is a small
 * filled shape: a body and two wings, and each wing is an arm with a hand that
 * trails it, so a beat rolls out to the tip as it does in a large bird. They
 * beat a few times, then glide, each on its own time, and every bird drifts
 * round its own slow, level loop, so the flock is never still and never turns
 * back on itself.
 *
 * The rules are .sea-birds and .bird in globals.css. The flock's place comes
 * from --birds-x and --birds-y there; lengths here are in em, so that
 * --birds-size scales all of it. With no motion allowed they rest in a glide.
 */

type Bird = {
  /** Place in the flock, in em: across from its middle, and up from it. */
  x: number;
  y: number;
  /** Wingspan in em. */
  span: number;
  /** Seconds for one round of beating and gliding, and how far into it the bird starts. */
  beat: number;
  into: number;
  /** Seconds for one loop through the sky. */
  loop: number;
  /** How far it is turned from us, -1 to 1: the wing on the far side looks shorter. It heads that way. */
  turn: number;
};

const FLOCK: Bird[] = [
  { x: 0, y: 0, span: 1.9, beat: 10.4, into: 1.2, loop: 46, turn: 0.8 },
  { x: 2.3, y: 1.15, span: 1.5, beat: 12.1, into: 6.6, loop: 53, turn: -0.7 },
  { x: -1.95, y: 0.95, span: 1.32, beat: 11.3, into: 3.9, loop: 41, turn: 1 },
  { x: 3.5, y: -0.35, span: 1.08, beat: 13.2, into: 9.4, loop: 58, turn: -0.9 },
  { x: -0.55, y: 2.2, span: 0.92, beat: 9.7, into: 5.1, loop: 49, turn: 0.5 },
];

/** The right wing; the left one is its mirror image. The canvas has the shoulders at 0,0. */
function Wing() {
  return (
    <g className="bird-arm">
      <path d="M-.4-1.5C2.4-2.45 5.1-2.55 7.8-1.8Q8.4-.7 7.7.55C5.1.35 2.6 1.05-.4 1.7Z" />
      <g transform="translate(7.4 -.65)">
        <g className="bird-hand">
          <path d="M-.4-1.2C3.1-1.7 7-.55 10.8 1.9 7 1.4 3.2 1.6-.4 1.2Z" />
        </g>
      </g>
    </g>
  );
}

export function SeaBirds() {
  return (
    <div className="sea-birds">
      {FLOCK.map(({ x, y, span, beat, into, loop, turn }, index) => (
        <div
          key={index}
          className="bird"
          style={
            {
              left: `${x}em`,
              bottom: `${y}em`,
              width: `${span}em`,
              "--beat": `${beat}s`,
              "--into": `${-into}s`,
              "--loop": `${loop}s`,
              "--loop-into": `${-(index * 11.7 + 4)}s`,
            } as CSSProperties
          }
        >
          <div className="bird-along">
            <svg viewBox="-20 -13 40 26" fill="currentColor">
              <g className="bird-body">
                <g transform={`scale(${1 - 0.26 * Math.max(0, turn)} 1)`}>
                  <Wing />
                </g>
                <g transform={`scale(${-1 + 0.26 * Math.max(0, -turn)} 1)`}>
                  <Wing />
                </g>
                {/* The body, seen from behind and a little to one side: head forward, tail toward us. */}
                <path
                  transform={turn < 0 ? "scale(-1 1)" : undefined}
                  d="M3.5-1C2.9-1.9 1.6-2.1.2-1.8-1.5-1.3-2.9-.1-4.3 1.6-2.6 1.6-1.4 2.2 0 2.1 1.9 1.9 3.3.6 3.5-1Z"
                />
              </g>
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}
