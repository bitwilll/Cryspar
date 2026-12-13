import { useId, type CSSProperties } from "react";
import { Glints, Horizon, Marker, Plate, Sun, loop, step } from "../primitives";

/* The canvas is 400 wide, cropped to the scene. The horizon is at y = 96. */
const HORIZON = 96;
const SUN = { x: 200, r: 18 } as const;

/*
 * Where the two posts stand in the water, how tall they are, and how far the
 * rings around each reach. The far rings just meet halfway between the posts.
 */
const WATER = 206;
const POSTS = [112, 288] as const;
const POST = 36;
const NEAR = { rx: 26, ry: 6.5 } as const;
const FAR = { rx: 90, ry: 21 } as const;

/* Seconds for one ring to widen and fade. The second post answers half a cycle later. */
const RING = 10;

/**
 * Starting the conversation: two posts standing in still water, each with
 * the rings it sets out, the way a voice carries. Their farthest rings meet
 * halfway. Far off on the horizon, between them, the dawn half risen: what
 * the two are talking about, a possibility kept open, never anything
 * achieved. No one is drawn, and the rings sit around the posts' feet, never
 * around a point, so nothing in the picture reads as a face.
 *
 * It stands beside the steps for starting the conversation and repeats none
 * of their facts, so it carries no label.
 *
 * Motion: the horizon and the rings draw, the posts settle, and the sun rises
 * last. Afterwards the two take turns: a ring widens from one post toward
 * the other and fades past the halfway point, then a ring answers from the
 * other post (one idea); the light breathes and shimmers (the other). With
 * motion reduced, the travelling rings rest out of sight and the still ones
 * remain.
 */
export function TwoVoices({ className, play }: { className?: string; play?: boolean }) {
  const sky = useId();
  return (
    <Plate viewBox="0 56 400 180" className={className} play={play}>
      <defs>
        {/* The sky, so the sun shows only above the water as it rises. */}
        <clipPath id={sky}>
          <rect x="0" y="0" width="400" height={HORIZON} />
        </clipPath>
      </defs>

      {/* The dawn, half risen. Drawn first, so the horizon stays whole across its halo. */}
      <g clipPath={`url(#${sky})`}>
        <Sun cx={SUN.x} cy={HORIZON} r={SUN.r} rise={8} edge order={4} />
      </g>
      <Horizon y={HORIZON} from={20} to={380} order={0} />
      <Glints cx={SUN.x} top={106} rows={4} spread={0.8} order={4.5} />

      {POSTS.map((x, index) => (
        <g key={x}>
          {/* The rings that stay: near, then far. */}
          <ellipse
            cx={x}
            cy={WATER}
            rx={NEAR.rx}
            ry={NEAR.ry}
            opacity="0.55"
            pathLength={1}
            className="art-draw"
            style={step(1 + index * 0.5)}
          />
          <ellipse
            cx={x}
            cy={WATER}
            rx={FAR.rx}
            ry={FAR.ry}
            opacity="0.3"
            pathLength={1}
            className="art-draw"
            style={step(1.5 + index * 0.5)}
          />

          {/* The ring that travels: out from this post, toward the other. */}
          <ellipse
            cx={x}
            cy={WATER}
            rx={FAR.rx}
            ry={FAR.ry}
            className="art-ripple"
            style={
              {
                ...loop({ dur: RING, delay: -index * (RING / 2) }),
                "--art-high": 0.55,
                "--art-rest": 0,
              } as CSSProperties
            }
          />

          <Marker x={x} y={WATER} h={POST} r={4} order={2.5 + index * 0.5} />
        </g>
      ))}
    </Plate>
  );
}
