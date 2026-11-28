import { useId, type CSSProperties } from "react";
import { Plate, loop, step } from "../primitives";
import { arrive } from "./timing";

/**
 * The drawn part of the hero: the low sun on the horizon, the first of its
 * light on the water, and thin cloud bands. It is layered over the CSS scene
 * in Hero.tsx and positioned from that scene's own variables (--sun-x and
 * --horizon-y), so the drawn sun always sits at the centre of the glow.
 * Decorative, so it carries no label.
 *
 * The canvas is 640 x 400 with the horizon at y = 340 and the sun at x = 320.
 * Everything leans to the right, away from the words: the low band crosses
 * the sun's face and trails off to the right, and the higher bands sit to the
 * right of the sun, below the headline. The higher bands and the halo only
 * appear where the screen is wide enough for that sky to be empty.
 *
 * Motion: the sun's edge draws and its disc arrives just after the glow, a
 * band of cloud settles across it, and its light reaches the water. Then the
 * halo breathes, the light shimmers, the clouds drift and a few birds glide
 * beside the sun.
 */

/* Light on the water under the sun: [y, x1, x2, opacity], widening toward the viewer. */
const LIGHT = [
  [352, 311, 329, 0.7],
  [363, 302, 335, 0.6],
  [377, 294, 352, 0.5],
] as const;

/* Far-off birds to the right of the sun, clear of the words: [x, y, size, wingbeat delay]. */
const BIRDS: Array<[number, number, number, number]> = [
  [432, 286, 1.25, 0],
  [462, 266, 1, -0.9],
  [408, 262, 0.8, -1.7],
  [478, 294, 0.7, -0.4],
];

export function HeroSky() {
  const sky = useId();
  return (
    <div
      className="absolute top-(--horizon-y) left-(--sun-x) w-[416px] -translate-x-1/2 -translate-y-[85%] sm:w-[512px] lg:w-[640px] xl:w-[768px]"
      style={{ "--art-wait": "0.9s" } as CSSProperties}
    >
      <Plate viewBox="0 0 640 400" play>
        <defs>
          <clipPath id={sky}>
            <rect x="0" y="0" width="640" height="340" />
          </clipPath>
        </defs>

        <g clipPath={`url(#${sky})`}>
          {/*
           * The shared Sun, written out so that its halo can be left off on
           * narrow screens, where it would reach up behind the buttons.
           */}
          <g stroke="none" className="art-fade" style={step(1)}>
            <circle
              cx="320"
              cy="340"
              r="105"
              className="art-breathe fill-dawn/40 max-lg:hidden"
              style={{ ...loop({ dur: 9 }), "--art-low": 0.55 } as CSSProperties}
            />
            <circle cx="320" cy="340" r="62" className="fill-dawn" />
          </g>
          <path
            d="M258 340a62 62 0 0 1 124 0"
            opacity="0.55"
            pathLength={1}
            className="art-draw"
            style={step(0)}
          />
        </g>

        {/* A low band across the face of the sun, trailing off to the right. */}
        <g opacity="0.4">
          <g
            className="art-drift"
            style={{ ...loop({ dur: 38 }), "--art-shift": "8px" } as CSSProperties}
          >
            <path d="M240 321h118M304 308h136" pathLength={1} className="art-draw" style={arrive(3)} />
          </g>
        </g>

        {/* Higher bands, far off. Wide screens only: on narrow ones this sky holds the words. */}
        <g opacity="0.3" className="max-lg:hidden">
          <g
            className="art-drift"
            style={{ ...loop({ dur: 46, delay: -12 }), "--art-shift": "14px" } as CSSProperties}
          >
            <path d="M452 222h92M484 234h128" pathLength={1} className="art-draw" style={arrive(6)} />
          </g>
          <g
            className="art-drift"
            style={{ ...loop({ dur: 58, delay: -30 }), "--art-shift": "12px" } as CSSProperties}
          >
            <path d="M356 134h68M380 146h112" pathLength={1} className="art-draw" style={arrive(8)} />
          </g>
        </g>

        {/* Birds beside the sun: the flock glides, each bird beats its wings slowly. */}
        <g className="art-glide" style={loop({ dur: 24 })}>
          {BIRDS.map(([x, y, size, delay], index) => (
            <g key={index} transform={`translate(${x} ${y}) scale(${size})`}>
              <g className="art-flap" style={loop({ dur: 2.6 + index * 0.3, delay })}>
                <path
                  d="M-9 0q4.5-6 9-1q4.5-5 9 1"
                  opacity={0.85 - index * 0.12}
                  className="art-fade"
                  style={arrive(9 + index)}
                />
              </g>
            </g>
          ))}
        </g>

        {/* The first of the sun's light on the water, among the glints of the CSS scene. */}
        {LIGHT.map(([y, x1, x2, opacity], row) => (
          <g key={y} opacity={opacity}>
            <g className="art-breathe" style={loop({ dur: 5 + row * 1.5, delay: -row * 1.3 })}>
              <line
                x1={x1}
                x2={x2}
                y1={y}
                y2={y}
                pathLength={1}
                className="art-draw"
                style={arrive(4 + row * 0.6)}
              />
            </g>
          </g>
        ))}
      </Plate>
    </div>
  );
}
