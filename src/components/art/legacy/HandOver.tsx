import Image, { type StaticImageData } from "next/image";
import type { CSSProperties } from "react";
import { Reveal } from "@/components/art/Reveal";
import { cn } from "@/lib/cn";
import css from "./hand-over.module.css";
import midBeats from "./hand-over-mid-beats.webp";
import midCalm from "./hand-over-mid-calm.webp";
import narrowBeats from "./hand-over-phone-beats.webp";
import narrowCalm from "./hand-over-phone-calm.webp";
import wideBeats from "./hand-over-wide-beats.webp";
import wideCalm from "./hand-over-wide-calm.webp";

/** Where a beat lies across the frame, in percent, and when it comes in, in seconds. */
type Beat = [from: number, to: number, at: number];

const WIDE: Beat[] = [
  [18, 29, 0.2],
  [31.5, 38.5, 1.5],
  [38.5, 45.2, 2.4],
  [45.2, 53, 3.3],
  [67, 82, 6],
];

const MID: Beat[] = [
  [3, 21, 0.2],
  [23, 36, 1.5],
  [36, 47, 2.4],
  [47, 60, 3.3],
  [77, 97, 6],
];

const NARROW: Beat[] = [
  [0, 19.5, 0.2],
  [19.5, 34, 1.5],
  [34, 48, 2.4],
  [48, 63, 3.3],
  [72, 100, 6],
];

function Frame({
  calm,
  beats,
  when,
  sizes,
  className,
}: {
  calm: StaticImageData;
  beats: StaticImageData;
  when: Beat[];
  sizes: string;
  className: string;
}) {
  return (
    <div className={cn(css.frame, className)}>
      <Image src={calm} alt="" sizes={sizes} />
      {when.map(([from, to, at]) => (
        <Image
          key={at}
          src={beats}
          alt=""
          sizes={sizes}
          className={css.beat}
          style={{ "--from": `${from}%`, "--to": `${to}%`, "--at": `${at}s` } as CSSProperties}
        />
      ))}
    </div>
  );
}

/**
 * A light set afloat, a ring for each check-in, a silence, and the light on
 * the other side. The sentence under it says the same, so the picture is not
 * announced to assistive technology.
 */
export function HandOver({ className }: { className?: string }) {
  return (
    <Reveal className={className}>
      <div className={css.water} aria-hidden="true">
        <Frame calm={narrowCalm} beats={narrowBeats} when={NARROW} sizes="100vw" className={css.narrow} />
        <Frame calm={midCalm} beats={midBeats} when={MID} sizes="100vw" className={css.mid} />
        <Frame
          calm={wideCalm}
          beats={wideBeats}
          when={WIDE}
          sizes="120rem"
          className={css.wide}
        />
      </div>
    </Reveal>
  );
}
