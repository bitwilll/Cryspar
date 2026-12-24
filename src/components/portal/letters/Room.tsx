"use client";

import type { ReactNode } from "react";
import { useShown } from "../paper/useShown";
import css from "./room.module.css";

/**
 * A page with nothing around it. While it is on screen the portal's pane,
 * logo and bar of sections step aside, so whatever stands in it has to offer
 * the way back itself.
 */
export function Room({ children }: { children: ReactNode }) {
  const room = useShown<HTMLDivElement>();
  return (
    <div ref={room} data-shown="" className={css.room}>
      {children}
    </div>
  );
}
