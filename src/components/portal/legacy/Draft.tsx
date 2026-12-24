"use client";

import { useSyncExternalStore } from "react";
import { Mark } from "@/components/Logo";
import { Button } from "@/components/ui";
import { isEmpty, named } from "@/lib/account/legacy";
import type { LegacyDraft } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { OnPaper } from "../paper/OnPaper";
import { inOneParagraph, ofTheWhole } from "./words";

const NOT_A_WILL = "It is not a will, and nothing in it is signed.";

const never = () => () => {};
const today = () => new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

/** The draft reading itself back while it is written, and the page it prints. */
export function Draft({ draft, name, className }: { draft: LegacyDraft; name: string; className?: string }) {
  const empty = isEmpty(draft);
  return (
    <aside aria-labelledby="draft-title" className={className}>
      <div className="relative flex flex-col rounded-lg bg-white px-7 pt-8 pb-6 shadow-lift ring-1 ring-abyss/8 sm:px-9 sm:pt-9">
        <h2 id="draft-title" className="type-h3">
          Your draft, read back
        </h2>
        <p
          className={cn(
            "mt-5 border-t border-abyss/12 pt-5 font-serif text-[1.125rem] leading-[1.7] wrap-anywhere",
            empty && "text-fathom italic",
          )}
        >
          {empty
            ? "Move a light or add a name, and this page will say it back to you in plain English."
            : inOneParagraph(draft)}
        </p>
        <p className="type-small mt-5 text-pretty text-fathom">For your own lawyer. {NOT_A_WILL}</p>
        <div className="mt-6 flex items-end justify-between gap-4">
          {empty ? <span /> : <Button onClick={() => window.print()}>Print the draft</Button>}
          <Mark className="size-6 text-tide/60" />
        </div>
      </div>
      <PrintedDraft draft={draft} name={name} />
    </aside>
  );
}

/** One page for the first meeting. */
function PrintedDraft({ draft, name }: { draft: LegacyDraft; name: string }) {
  const day = useSyncExternalStore(never, today, () => "");
  const { reserveShare, notes } = draft;
  const heirs = named(draft.heirs);
  const cell = "py-1.5 align-baseline font-normal not-last:pr-4";

  return (
    <OnPaper className="font-serif text-[11.5pt] leading-[1.55]">
      <p className="text-[24pt] leading-[1.15] font-light">Legacy plan, in draft</p>
      <p className="mt-2 text-[12pt] wrap-anywhere">
        {name}
        {day ? `, ${day}` : null}
      </p>
      <p className="mt-7 text-[13pt] leading-[1.6] wrap-anywhere">
        {isEmpty(draft) ? "Nothing is decided here yet." : inOneParagraph(draft)}
      </p>
      {heirs.length ? (
        <table className="mt-7 w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-black/40">
              <th className={cell}>The people I love</th>
              <th className={cn(cell, "text-right whitespace-nowrap")}>Share</th>
              {reserveShare > 0 ? <th className={cn(cell, "text-right whitespace-nowrap")}>Of everything</th> : null}
            </tr>
          </thead>
          <tbody>
            {heirs.map((heir) => (
              <tr key={heir.id} className="break-inside-avoid border-b border-black/15">
                <th scope="row" className={cn(cell, "wrap-anywhere")}>
                  {heir.name.trim()}
                  {heir.relationship.trim() ? `, ${heir.relationship.trim().toLowerCase()}` : null}
                </th>
                <td className={cn(cell, "tabular text-right whitespace-nowrap")}>{heir.share}%</td>
                {reserveShare > 0 ? (
                  <td className={cn(cell, "tabular text-right whitespace-nowrap")}>
                    {ofTheWhole(heir.share, reserveShare)}
                  </td>
                ) : null}
              </tr>
            ))}
            {reserveShare > 0 ? (
              <tr className="break-inside-avoid border-b border-black/15">
                <th scope="row" className={cell} colSpan={2}>
                  Held in reserve for me, in case I return
                </th>
                <td className={cn(cell, "tabular text-right whitespace-nowrap")}>{reserveShare}%</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      ) : null}
      {notes.trim() ? (
        <section className="mt-7">
          <p className="text-[14pt]">For the first meeting</p>
          <p className="mt-1.5 whitespace-pre-line wrap-anywhere">{notes.trim()}</p>
        </section>
      ) : null}
      <p className="mt-8 border-t border-black/40 pt-3 text-[10pt]">
        A draft of my wishes, to take to my own lawyer. {NOT_A_WILL}
      </p>
    </OnPaper>
  );
}
