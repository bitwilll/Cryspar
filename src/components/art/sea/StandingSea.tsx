"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { LiveSea, type LiveSeaProps, type SeaStanding } from "./LiveSea";

const same = (a: SeaStanding[], b: SeaStanding[]) =>
  a.length === b.length &&
  a.every(({ src, x, width, height }, index) => {
    const other = b[index];
    return src === other.src && x === other.x && width === other.width && height === other.height;
  });

/**
 * LiveSea with things standing on its horizon. Every image inside an element
 * marked `data-standing` among the children is measured where the page lays it
 * out, and handed to the water to be mirrored there, in the very file the
 * browser chose to show. The children lie over the water, in the same box as
 * this component.
 */
export function StandingSea({
  children,
  ...sea
}: Omit<LiveSeaProps, "standing"> & { children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [standing, setStanding] = useState<SeaStanding[]>([]);

  useEffect(() => {
    const node = box.current;
    const water = node?.firstElementChild;
    if (!node || !water) return;
    const images = Array.from(node.querySelectorAll<HTMLImageElement>("[data-standing] img"));

    const read = () => {
      const from = water.getBoundingClientRect().left;
      const next = images.flatMap((image) => {
        const { left, width, height } = image.getBoundingClientRect();
        const src = image.currentSrc;
        return src && width ? [{ src, x: left - from + width / 2, width, height }] : [];
      });
      setStanding((was) => (same(was, next) ? was : next));
    };

    const size = new ResizeObserver(read);
    size.observe(node);
    for (const image of images) {
      size.observe(image);
      image.addEventListener("load", read);
    }
    return () => {
      size.disconnect();
      for (const image of images) image.removeEventListener("load", read);
    };
    // Looked at again whenever the parent draws, since what stands there may have changed.
  }, [children]);

  return (
    <div ref={box} className="absolute inset-0">
      <LiveSea {...sea} standing={standing} />
      {children}
    </div>
  );
}
