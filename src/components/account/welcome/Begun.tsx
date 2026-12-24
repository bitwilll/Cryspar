"use client";

import type { RefObject } from "react";
import { buttonStyles, ButtonLink } from "@/components/ui";
import type { Pace } from "@/lib/account/model";
import { quietStyles } from "./Question";
import { STEPS } from "./screens";

/** What comes next, by the pace they have just chosen. Whoever chose none is shown their portal. */
const NEXT: Record<Pace, { text: string; href: string; label: string }> = {
  talk: {
    text: "Next comes a private conversation, at a time that suits you. Bring anyone you like, and every question you have.",
    href: "/portal/messages#consultation",
    label: "Request a private consultation",
  },
  read: {
    text: "Take the time you need. When you feel like reading on, the case for hope names every source.",
    href: "/hope",
    label: "Read why hope is reasonable",
  },
  family: {
    text: "Next comes the conversation at home. There are words to begin with on the page for families.",
    href: "/families#talking",
    label: "Read how to begin that conversation",
  },
};

const PORTAL = { href: "/portal", label: "Open your portal" };
const WRITTEN =
  "Everything you have written is in your portal, and you can change any of it whenever you like.";
const SKIPPED =
  "The questions you skipped are in your portal. Answer any of them, in any order, whenever you like.";

const COUNT = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/**
 * What the water shows, in words. The portal has a light for each thing in
 * place, and those are fewer, so this says where the answers go.
 */
function onTheWater(lights: number): string {
  return lights < 2
    ? "One light is on the water, for the plan you have begun."
    : `${COUNT[lights]} lights are on the water, one for each answer. In your portal there is a light for each thing you have put in place.`;
}

/**
 * The last scene. Links into the portal load it afresh: what the browser
 * remembers of it was made before the plan was finished.
 */
export function Begun({
  pace,
  lights,
  codeKept,
  toCode,
  heading,
}: {
  pace: Pace | null;
  /** How many lights are on the water. */
  lights: number;
  codeKept: boolean;
  /** Goes back to the step that shows the recovery code. */
  toCode: () => void;
  heading: RefObject<HTMLHeadingElement | null>;
}) {
  const next = pace ? NEXT[pace] : null;
  const first = next ?? PORTAL;
  const primary = "h-13 w-full px-9 text-[1.0625rem] sm:w-auto";
  return (
    <div className="transition duration-700 ease-calm motion-reduce:transition-none starting:translate-y-2 starting:opacity-0">
      <h1 ref={heading} tabIndex={-1} className="type-h1 max-w-[34rem] text-abyss outline-none">
        Your plan has begun.
      </h1>
      <p className="type-lede mt-5 max-w-[33rem] text-balance text-abyss/85">
        {next?.text ?? (lights > STEPS / 2 ? WRITTEN : SKIPPED)}
      </p>
      <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-2">
        {first.href.startsWith("/portal") ? (
          <a href={first.href} className={buttonStyles({ className: primary })}>
            {first.label}
          </a>
        ) : (
          <ButtonLink href={first.href} className={primary}>
            {first.label}
          </ButtonLink>
        )}
        {next ? (
          <a href={PORTAL.href} className={quietStyles}>
            {PORTAL.label}
          </a>
        ) : null}
      </div>
      <p className="type-body mt-7 max-w-[29rem] text-pretty text-abyss/80 sm:mt-9">
        {onTheWater(lights)}
        <span className="block">
          {lights < STEPS
            ? "The rest can wait, and nothing is agreed or owed."
            : "Nothing is agreed or owed."}
          {codeKept ? null : (
            <>
              {" "}
              When you have a pen near,{" "}
              <button type="button" className="link text-abyss" onClick={toCode}>
                save your recovery code
              </button>
              .
            </>
          )}
        </span>
      </p>
    </div>
  );
}
