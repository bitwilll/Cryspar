"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import css from "./on-paper.module.css";
import { useShown } from "./useShown";

/** What a page prints: this, and nothing else of it. Unseen on the screen. */
export function OnPaper({ className, children }: { className?: string; children: ReactNode }) {
  const sheet = useShown<HTMLDivElement>();
  return (
    <div ref={sheet} data-shown="" className={cn(css.sheet, className)}>
      {children}
    </div>
  );
}
