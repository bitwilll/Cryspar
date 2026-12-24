"use client";

import { useSyncExternalStore } from "react";
import { LIMITS } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { useIsTour, usePortalActions } from "../actions";
import { inputStyles, pageStyles, RoomLeft } from "../controls";
import { PartHeader } from "../primitives";
import { SaveNote } from "../saving/SaveNote";
import { useKept } from "../saving/useKept";

const never = () => () => {};

/** What they would like to happen, in their own words. Saved while they write. */
export function Wishes({ wishes, updatedAt }: { wishes: string; updatedAt: string }) {
  const { saveWishes } = usePortalActions();
  const tour = useIsTour();
  const { value: text, change, saving, flush, choice } = useKept(wishes, updatedAt, saveWishes);
  // Words typed before the page has woken up would be lost, so until then the field can only be read.
  const awake = useSyncExternalStore(never, () => true, () => false);

  return (
    <section id="wishes" aria-labelledby="wishes-title" className="mt-20 scroll-mt-10 lg:mt-28">
      <PartHeader id="wishes-title" title="What you would like to happen">
        <span id="wishes-about">
          Whom to call, what to play, what to keep. Cryspar’s team can read this page, so nobody will have
          to guess.
        </span>
      </PartHeader>
      <textarea
        aria-labelledby="wishes-title"
        aria-describedby="wishes-about wishes-room"
        maxLength={LIMITS.wishes}
        readOnly={!awake}
        value={text}
        onChange={(event) => change(event.target.value)}
        onBlur={flush}
        className={cn(
          inputStyles,
          pageStyles,
          "mt-6 min-h-56 max-w-[46rem] rounded-[1.25rem] p-5 sm:p-7",
        )}
      />
      <div className="mt-3 flex max-w-[46rem] flex-wrap justify-between gap-x-6 gap-y-2">
        <SaveNote
          saving={saving}
          rest={tour ? undefined : "Saved as you write"}
          choice={choice}
          other={
            <details className="mt-3">
              <summary className="link type-small inline-flex min-h-11 cursor-pointer items-center">
                Read the other one
              </summary>
              <p className="mt-2 font-serif text-[1.1875rem] leading-[1.6] wrap-anywhere whitespace-pre-wrap text-abyss">
                {choice?.other || "The page is empty there."}
              </p>
            </details>
          }
        />
        <RoomLeft id="wishes-room" length={text.length} most={LIMITS.wishes} />
      </div>
    </section>
  );
}
