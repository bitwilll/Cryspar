import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/cn";
import cellDividingAfloat from "./images/cell-dividing-afloat.webp";
import cellDividing from "./images/cell-dividing.webp";
import cell from "./images/cell.webp";
import family from "./images/family.webp";
import figureDawn from "./images/figure-dawn.webp";
import helix from "./images/helix.webp";
import iceAndGlass from "./images/ice-and-glass.webp";
import letter from "./images/letter.webp";
import partEnzymes from "./images/part-enzymes.webp";
import partRibosome from "./images/part-ribosome.webp";
import partRings from "./images/part-rings.webp";
import partWall from "./images/part-wall.webp";
import passkey from "./images/passkey.webp";
import stage0 from "./images/stage-0.webp";
import stage10 from "./images/stage-10.webp";
import stage130 from "./images/stage-130.webp";
import stage196 from "./images/stage-196.webp";
import stage37 from "./images/stage-37.webp";
import tierContinuum from "./images/tier-continuum.webp";
import tierHorizon from "./images/tier-horizon.webp";
import tierMeridian from "./images/tier-meridian.webp";

/**
 * The glass: the site's rendered artwork.
 *
 * Vitrification turns water to glass rather than ice, so everything rendered
 * for Cryspar is glass, standing on or above still water at first light. The
 * renders are our own, made in Blender from the scripts in /art, with clear
 * backgrounds so the page's own sky shows around them.
 *
 * The figure is the only body on the site: faceless, without likeness to
 * anyone. It stands still; no render pictures waking or return, and none is
 * a photograph of a Cryspar facility.
 *
 * `figure-dawn`, `family` and `cell-dividing` end exactly where they touch the
 * ground, so the bottom edge of the image can stand on a horizon. Where there
 * is none, `cell-dividing-afloat` is the same cell with its underside whole.
 * The five stages share one frame, so they can be laid over each other and
 * cross-faded.
 */
export const glass = {
  /** On pale sections. */
  "figure-dawn": figureDawn,
  family,
  "ice-and-glass": iceAndGlass,
  helix,
  cell,
  "cell-dividing": cellDividing,
  "cell-dividing-afloat": cellDividingAfloat,
  "part-wall": partWall,
  "part-rings": partRings,
  "part-enzymes": partEnzymes,
  "part-ribosome": partRibosome,
  letter,
  passkey,
  "tier-horizon": tierHorizon,
  "tier-meridian": tierMeridian,
  "tier-continuum": tierContinuum,
  /** On deep sections: the four stages of the procedure, and the body before them. */
  "stage-37": stage37,
  "stage-10": stage10,
  "stage-0": stage0,
  "stage-130": stage130,
  "stage-196": stage196,
} satisfies Record<string, StaticImageData>;

export type GlassName = keyof typeof glass;

export function Glass({
  name,
  alt = "",
  sizes,
  eager = false,
  className,
}: {
  name: GlassName;
  /** Say what it shows when it carries meaning; leave empty when it is decoration. */
  alt?: string;
  /** The width it is shown at, as in <img sizes>. Always give it. */
  sizes: string;
  /** For the one image that is on screen when the page opens. */
  eager?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={glass[name]}
      alt={alt}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      draggable={false}
      className={cn("pointer-events-none h-auto w-full select-none", className)}
    />
  );
}
