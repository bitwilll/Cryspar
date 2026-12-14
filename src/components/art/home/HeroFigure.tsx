import type { CSSProperties } from "react";
import { BodyFigure } from "../body/BodyFigure";
import { cn } from "@/lib/cn";

/**
 * The hero's figure: the site's one shared body outline (art/body), standing
 * still on the horizon beside the low sun, with its reflection in the water.
 * It is the same figure the procedure drawings use, so the first screen
 * already shows who the page is about. It stands still: nothing here
 * pictures waking or return. Decorative, so it carries no label.
 *
 * Like HeroSky it is positioned from the scene's own variables: the soles
 * rest on --horizon-y. The figure is redrawn at each size, not scaled, so the
 * pen stays 1.5 wide. On phones it is a small, far-off figure to the left of
 * the sun, below the words; from `md` it stands to the right, clear of the
 * words and the birds.
 */

const SIZES = [
  { scale: 0.24, show: "md:hidden", left: "left-[30%]" },
  { scale: 0.95, show: "max-md:hidden xl:hidden", left: "left-[89%]" },
  { scale: 1.3, show: "max-xl:hidden", left: "left-[88%]" },
] as const;

function Figure({ scale, reflected }: { scale: number; reflected?: boolean }) {
  const width = Math.round(96 * scale);
  const height = Math.round(239 * scale) + 3;
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="art block text-tide"
      data-art="play"
      aria-hidden="true"
    >
      <BodyFigure
        placement={{ cx: width / 2, top: 2, scale }}
        order={reflected ? 3 : 1}
        wash="fill-white/55"
      />
    </svg>
  );
}

export function HeroFigure() {
  return (
    <>
      {SIZES.map(({ scale, show, left }) => (
        <div key={scale} className={cn("absolute top-(--horizon-y)", left, show)}>
          <div
            className="absolute bottom-0 left-0 -translate-x-1/2"
            style={{ "--art-wait": "1.6s" } as CSSProperties}
          >
            <Figure scale={scale} />
          </div>
          {/* The reflection: the same figure, turned over on the water and fading with depth. */}
          <div
            className="absolute top-0 left-0 -translate-x-1/2 -scale-y-100 opacity-30 [mask-image:linear-gradient(to_top,#000_0%,transparent_62%)]"
            style={{ "--art-wait": "1.6s" } as CSSProperties}
          >
            <Figure scale={scale} reflected />
          </div>
        </div>
      ))}
    </>
  );
}
