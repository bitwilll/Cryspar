"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Container } from "@/components/ui";
import type { LegacyContent } from "@/content/types";
import { cn } from "@/lib/cn";
import { useLive } from "@/lib/live";
import { newest } from "@/lib/newest";
import air from "./discs-air.webp";
import under from "./discs-water.webp";
import css from "./reserve.module.css";

/** Where the line stands before anyone has moved it, and the highest it goes, in percent. */
const START = 20;
const MOST = 50;

/** Five lengths of the same slow swell: enough for the widest window and one length of drift. */
const SWELL = "M0 8" + "c70-4.5 150-4 240-.5s160 4.5 240 1s160-5 240-2s170 5.5 240 1.5".repeat(5);


/**
 * What you leave is ten discs of glass standing in the sea. What is above the
 * waterline goes to the people you love now; what is below it waits. The
 * reader moves the line, and the water of the whole section moves with it.
 *
 * Shares only: no amounts, no returns, nothing that could be taken for a
 * forecast. Without scripts it is a picture of one such plan, and there is no
 * control to press in vain.
 */
export function Reserve({
  id,
  labelledBy,
  picture,
  words,
  sea,
  children,
}: {
  id: string;
  labelledBy: string;
  picture: LegacyContent["reserve"]["picture"];
  /** The heading and its paragraph. They stand in the air beside the glass. */
  words: ReactNode;
  /** The living water, for below the line. */
  sea: ReactNode;
  /** What is said further down, in the deep. */
  children: ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  const [kept, setKept] = useState(START);
  const ready = useLive();

  /* The first time it is seen, the water comes in. It shows that the line can move. */
  useEffect(() => {
    const node = section.current;
    const scene = node?.querySelector(`.${css.stand}`);
    if (!node || !scene) return;
    const calm =
      document.documentElement.hasAttribute("data-still") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || scene.getBoundingClientRect().top < window.innerHeight) {
      // The page may have been left while the water was still low.
      delete node.dataset.tide;
      return;
    }
    node.dataset.tide = "low";
    const seen = new IntersectionObserver(
      (entries) => {
        if (!newest(entries).isIntersecting) return;
        node.dataset.tide = "rising";
        seen.disconnect();
      },
      { threshold: 0.55 },
    );
    seen.observe(scene);
    return () => seen.disconnect();
  }, []);

  const beside = kept === 0 ? picture.none : kept === MOST ? picture.half : null;

  return (
    <section
      ref={section}
      id={id}
      aria-labelledby={labelledBy}
      className={css.reserve}
      style={{ "--kept": kept / 100 } as CSSProperties}
    >
      <div className={css.words}>{words}</div>
      <div className={css.scene}>
        <div className={css.body} aria-hidden="true">
          <svg className={css.swell} width={4800} height={24}>
            <path d={`${SWELL}V24H0Z`} />
          </svg>
        </div>
        <div className={cn("on-deep", css.water)} aria-hidden="true">
          {sea}
        </div>
        <Container>
          <div className={css.stand}>
            <p className={cn("text-[1.0625rem] leading-[1.45] text-fathom", css.whole)}>
              {picture.whole} {ready ? picture.move : null}
            </p>
            <div className={css.glass} aria-hidden="true">
              <Image src={air} alt="" sizes="22rem" className={css.air} draggable={false} />
              <Image src={under} alt="" sizes="22rem" className={css.under} draggable={false} />
            </div>
            <p className={css.now}>
              <span className={cn("type-figure block text-abyss", css.figure)}>{100 - kept}%</span>
              <span className="mt-2 block text-[1.0625rem] leading-[1.4] text-balance text-abyss lg:text-[1.1875rem]">
                {picture.now}
              </span>
            </p>
            <p className={css.waiting}>
              {kept > 0 ? (
                <>
                  <span className={cn("type-figure block", css.figure)}>{kept}%</span>
                  <span className="mt-2 block text-[1.0625rem] leading-[1.4] text-balance lg:text-[1.1875rem]">
                    {picture.waiting}
                  </span>
                </>
              ) : null}
              {beside ? (
                /* By itself it stands lower, where the water is dark enough to read on. */
                <span className={cn(css.beside, kept > 0 ? "type-small sm:mt-3" : "type-body sm:mt-12")}>
                  {beside}
                </span>
              ) : null}
            </p>
            {ready ? (
              <input
                type="range"
                min={0}
                max={MOST}
                step={5}
                value={kept}
                aria-label={picture.control}
                aria-valuetext={`${kept}% ${picture.waiting}; ${100 - kept}% ${picture.now}`}
                className={css.control}
                onChange={(event) => {
                  delete section.current?.dataset.tide;
                  setKept(Number(event.target.value));
                }}
              />
            ) : null}
            {ready ? <span className={css.bead} aria-hidden="true" /> : null}
          </div>
        </Container>
        <div className={css.edge} aria-hidden="true">
          <svg className={css.swell} width={4800} height={24}>
            <path d={SWELL} />
          </svg>
          <svg className={cn(css.swell, css.second)} width={4800} height={24}>
            <path d={SWELL} />
          </svg>
        </div>
        <div className={cn("on-deep", css.depths)}>
          <Container>{children}</Container>
        </div>
      </div>
    </section>
  );
}
