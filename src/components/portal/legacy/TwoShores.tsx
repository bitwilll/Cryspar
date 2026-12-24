import { type CSSProperties, useId } from "react";
import { SeaScene } from "@/components/art/sea/SeaScene";
import { cn } from "@/lib/cn";
import css from "./two-shores.module.css";

/** Each light is a twentieth of everything, so one step of the slider moves one light. */
export const STEP = 5;

type Spot = {
  /** Where it stands on the near shore, in hundredths of the picture: across, and down. */
  near: [x: number, y: number];
  /** And on the far one. */
  far: [x: number, y: number];
};

/** In the order they cross: the ones by the water first. Placed by hand, never in a row. */
const LIGHTS: Spot[] = [
  { near: [45, 85], far: [79, 23] },
  { near: [30.5, 66.5], far: [88.5, 22] },
  { near: [39.5, 80], far: [70.5, 22.5] },
  { near: [25.5, 69.5], far: [94.5, 24] },
  { near: [16, 56], far: [83.5, 25.5] },
  { near: [33.5, 77], far: [75, 25] },
  { near: [20.5, 62.8], far: [91.5, 17.6] },
  { near: [35, 86], far: [66.5, 24] },
  { near: [11, 54.5], far: [81.5, 17] },
  { near: [27.5, 78], far: [97.5, 21.5] },
  { near: [13, 62.5], far: [86, 26.5] },
  { near: [18, 68], far: [72.5, 18.8] },
  { near: [21, 76], far: [77, 21] },
  { near: [6, 51.5], far: [90, 26.5] },
  { near: [14, 73], far: [95.5, 17.4] },
  { near: [8, 59.5], far: [68.5, 21.5] },
  { near: [26, 86], far: [84.5, 21] },
  { near: [4.5, 66.5], far: [79.5, 27.5] },
  { near: [0.5, 56], far: [93, 21] },
  { near: [9, 79], far: [87, 17.6] },
];

/** The far shore's lights stand by the water below this line, and on the hill above it. */
const WATERLINE = 20;

/**
 * An estate as twenty lights beside still water. The ones on the near shore go
 * to the people someone loves; the ones on the far shore would wait for them.
 *
 * The picture stands in the page's column, and its sky and sea run the full
 * width of the window behind the shell. It is decoration: the slider and the
 * sentences beside it say the same in words.
 */
export function TwoShores({
  waiting,
  className,
}: {
  /** How many of the lights are on the far shore, 0 to 20. */
  waiting: number;
  className?: string;
}) {
  const id = useId();
  const paint = (name: string) => ({ id: `${id}-${name}`, fill: `url(#${id}-${name})` });
  const [back, front, hill, land, edge] = ["back", "front", "hill", "land", "edge"].map(paint);

  return (
    <div aria-hidden="true" className={cn(css.picture, className)}>
      <SeaScene
        className={cn(css.sea, "absolute inset-x-0 top-0 -z-1")}
        birds={false}
        sunX={0.67}
        sunLift={0.1}
        warmth={0.42}
      />
      <div className={css.stage}>
        <svg className={css.far} viewBox="0 0 640 120" preserveAspectRatio="none">
          <defs>
            <Fade id={back.id} from={20} to={80} stops={["#9ccae3", "#d6ebf6"]} />
            <Fade id={front.id} from={46} to={80} stops={["#5f9fc3", "#8fc0db"]} />
          </defs>
          <path
            d="M90 80C130 78 150 62 190 48S262 22 308 24 372 40 410 42 468 26 520 30 600 58 640 62V80Z"
            fill={back.fill}
          />
          <path
            d="M0 80C50 79 84 74 122 68S196 52 238 54 304 66 350 64 430 46 486 50 580 66 640 66V80Z"
            fill={front.fill}
          />
          <path
            d="M0 80C50 81 84 83 122 86S196 94 238 93 304 87 350 88 430 97 486 95 580 87 640 87V80Z"
            fill={front.fill}
            opacity="0.35"
          />
        </svg>
        <svg className={css.near} viewBox="0 0 800 300" preserveAspectRatio="none">
          <defs>
            <Fade id={hill.id} from={0} to={90} stops={["#7ab6d5", "#4c96bd"]} />
            <Fade id={land.id} from={50} to={296} stops={["#4c96bd", "#2a7ba7", "#1f709b", "#1f709b00"]} />
            <Fade id={edge.id} from={60} to={280} stops={["#ffffffb3", "#ffffffb3", "#ffffff66", "#ffffff00"]} />
          </defs>
          <path d="M-3000 26H0C50 10 98 4 150 12S240 36 292 46 372 58 420 66L300 90H-3000Z" fill={hill.fill} />
          <path
            d="M-3000 62H0C90 52 190 54 290 60S416 66 432 74 396 86 372 92 470 98 536 110 602 130 570 142 500 154 486 162 640 170 706 194 740 226 660 238 560 254 560 268 610 286 640 300H-3000Z"
            fill={land.fill}
          />
          <path
            d="M416 68C426 70 432 72 432 74S396 86 372 92 470 98 536 110 602 130 570 142 500 154 486 162 640 170 706 194 740 226 660 238 560 254 560 268"
            className={css.edge}
            stroke={edge.fill}
          />
        </svg>
        {LIGHTS.map(({ near, far }, index) => (
          <span
            key={index}
            className={css.light}
            data-far={index < waiting ? "" : undefined}
            data-afloat={far[1] > WATERLINE ? "" : undefined}
            style={
              {
                "--near-x": near[0],
                "--near-y": near[1],
                "--near-size": 0.55 + near[1] / 140,
                "--far-x": far[0],
                "--far-y": far[1],
              } as CSSProperties
            }
          >
            <span className={css.ring} />
          </span>
        ))}
      </div>
    </div>
  );
}

/** An upright gradient in the units of the drawing, its colours evenly spaced. */
function Fade({ id, from, to, stops }: { id: string; from: number; to: number; stops: string[] }) {
  return (
    <linearGradient id={id} x1="0" y1={from} x2="0" y2={to} gradientUnits="userSpaceOnUse">
      {stops.map((color, index) => (
        <stop key={index} offset={index / (stops.length - 1)} stopColor={color} />
      ))}
    </linearGradient>
  );
}
