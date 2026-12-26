import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { Glass, glass, type GlassName } from "../glass/Glass";
import type { LiveSeaProps } from "./LiveSea";
import { SeaBirds } from "./SeaBirds";
import { StandingSea } from "./StandingSea";

/**
 * How wide each piece is at most where it stands, in rem: on phones and
 * tablets, from 64 to 80rem, and beyond. This only decides which size of the
 * picture is loaded. Look again when an opening gets another height.
 */
const WIDEST: Partial<Record<GlassName, [number, number, number]>> = {
  "figure-dawn": [5.5, 8, 11],
  cell: [15, 31, 31],
  "cell-dividing": [18, 37.5, 37.5],
  family: [18, 36.5, 37.5],
  helix: [10.5, 17.5, 17.5],
  "ice-and-glass": [22.5, 36.5, 53],
  letter: [16.5, 29.5, 29.5],
  passkey: [6, 23.5, 23.5],
};

/**
 * The site's one scene, for use behind content: first light over still water.
 * A sky, a low sun with its halo, a few birds beside it, live water below the
 * horizon and, if asked, the glass figure standing on it.
 *
 * It fills its box: give it `absolute inset-0` in a positioned parent, and
 * draw the content after it. Everything else is set with custom properties, on
 * the scene or on any parent, so that a layout can share them and change them
 * from one screen size to the next:
 *
 *   --sea-h     how much of the scene is water, from the bottom up
 *   --sun-size  the radius of the sun's disc
 *   --sun-move  how long the sun takes when it is moved
 *   --birds-x, --birds-y, --birds-size   the flock: from the sun, above the
 *               horizon, and its scale
 *   --figure-h, --figure-x   the figure's height, and where its middle stands
 *
 * The figure stands still: nothing here pictures waking or return. The scene
 * is decoration, so assistive technology does not meet it. In the "deep" tone
 * there is no sky: the whole box is dark water with light coming down.
 */
export function SeaScene({
  className,
  tone = "dawn",
  sunX = 0.66,
  sunLift = 0.3,
  warmth = 0.3,
  lights,
  birds = true,
  figure = false,
  ripples,
  pulse,
  pulseAt,
}: Omit<LiveSeaProps, "standing"> & {
  birds?: boolean;
  /**
   * What stands on the horizon. "right" is the glass figure at the right,
   * sized by the stylesheet; or say which glass (the figure, unless named),
   * its place across (0 to 1) and its height, in CSS pixels or as a CSS
   * length. Whatever is left out is left to the stylesheet, so a layout can
   * set --figure-x and --figure-h itself.
   */
  figure?: false | "right" | { name?: GlassName; x?: number; height?: number | string };
}) {
  const sea = { tone, sunX, sunLift, warmth, lights, ripples, pulse, pulseAt };

  if (tone === "deep") {
    return (
      <div aria-hidden="true" className={cn("sea-scene", className)} data-tone="deep">
        <StandingSea {...sea} className="absolute inset-0" />
      </div>
    );
  }

  const standing: GlassName = (typeof figure === "object" && figure.name) || "figure-dawn";
  const [phone, laptop, wide] = WIDEST[standing] ?? [18, 24, 36];
  const sizes = `(min-width: 80rem) ${wide}rem, (min-width: 64rem) ${laptop}rem, ${phone}rem`;
  const vars = {
    "--sun-x": `${sunX * 100}%`,
    "--sun-lift": sunLift,
    "--sun-warmth": warmth,
    "--figure-ratio": glass[standing].width / glass[standing].height,
    ...(typeof figure === "object" &&
      figure.x !== undefined && { "--figure-x": `${figure.x * 100}%` }),
    ...(typeof figure === "object" &&
      figure.height !== undefined && {
        "--figure-h": typeof figure.height === "number" ? `${figure.height}px` : figure.height,
      }),
  } as CSSProperties;

  return (
    <div aria-hidden="true" className={cn("sea-scene", className)} style={vars}>
      <div className="sea-sky">
        <div className="sea-light" />
        <div className="sea-sun" />
        {birds ? <SeaBirds /> : null}
      </div>
      <StandingSea {...sea} className="sea-water">
        <div className="sea-rim" />
        {figure ? (
          <>
            {/* The reflection where the live water cannot be drawn; it leaves when the water arrives. */}
            <div className="sea-figure sea-mirror">
              <Glass name={standing} sizes={sizes} />
            </div>
            <div className="sea-figure" data-standing="">
              <Glass name={standing} sizes={sizes} eager />
            </div>
          </>
        ) : null}
      </StandingSea>
    </div>
  );
}
