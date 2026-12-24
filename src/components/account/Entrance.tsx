"use client";

import { createContext, type ReactNode, use, useEffect, useState } from "react";
import type { SeaPoint } from "@/components/art/sea/LiveSea";
import { SeaScene } from "@/components/art/sea/SeaScene";

const NONE: SeaPoint[] = [];
/** On open water, clear of the glass and what the sea mirrors of it. */
const ARRIVED: SeaPoint[] = [{ x: 0.13, depth: 0.4 }];

const Arrival = createContext({ arrived: false, arrive: () => {} });

/** Call this when a passkey was accepted: a light appears on the water while the next page loads. */
export function useArrive(): () => void {
  return use(Arrival).arrive;
}

/**
 * Sends someone who has no more to do at the door to where they were going.
 * What is on the page stays until the next page is there. A form that has just
 * let them in sends them on itself, so then this does nothing.
 */
export function Onward({ to }: { to: string }) {
  const { arrived } = use(Arrival);
  useEffect(() => {
    if (!arrived) window.location.replace(to);
  }, [arrived, to]);
  return null;
}

/**
 * The scene all account forms share: first light over still water, and a
 * fingerprint in glass standing on it. It belongs to the layout, so the water
 * runs on undisturbed from one form to the next.
 *
 * A band at the top on phones, high enough for the glass to stand clear of the
 * logo; on wide screens the left side of the window, thinning out into the sky
 * the form stands on.
 */
export function Entrance({ children }: { children: ReactNode }) {
  const [arrived, setArrived] = useState(false);

  useEffect(() => {
    // Pressing Back after signing in can bring this page back exactly as it was left.
    const onReturn = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", onReturn);
    return () => window.removeEventListener("pageshow", onReturn);
  }, []);

  return (
    <Arrival value={{ arrived, arrive: () => setArrived(true) }}>
      <SeaScene
        className="absolute inset-x-0 top-0 h-[36svh] min-h-60 sm:min-h-36 [--figure-h:min(6.5rem,12.5svh)] [--figure-x:50%] [--sea-h:42%] [--sun-size:2rem] lg:fixed lg:inset-y-0 lg:right-auto lg:h-auto lg:w-[60%] lg:mask-[linear-gradient(90deg,#000_40%,rgb(0_0_0/0.93)_52%,rgb(0_0_0/0.72)_64%,rgb(0_0_0/0.4)_77%,rgb(0_0_0/0.13)_89%,transparent)] lg:[--figure-h:min(46svh,25rem)] lg:[--figure-x:44%] lg:[--sea-h:36svh] lg:[--sun-size:3.5rem]"
        figure={{ name: "passkey" }}
        birds={false}
        sunX={0.62}
        sunLift={0.28}
        warmth={0.4}
        lights={arrived ? ARRIVED : NONE}
        pulse={arrived ? 1 : 0}
      />
      {children}
    </Arrival>
  );
}
