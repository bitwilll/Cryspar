import Link from "next/link";
import type { Activity } from "@/server/core/admin";
import { When } from "./When";
import { tell } from "./words";

/**
 * What to add to the name of whoever did it. The log keeps the name they had
 * at the time, and people can change their own name, so it also says who that
 * is today. Someone who has closed their account is told apart by reference.
 */
function nowCalled({ actor, actorReference, actorNow }: Activity): string {
  if (actorNow === null) return actorReference && ` (${actorReference})`;
  return actorNow === actor ? "" : ` (now ${actorNow})`;
}

/**
 * One entry of the log, as a sentence: who did what, and for whom. In a
 * member's own file `callName` is how the page calls them, and needs no link.
 */
export function Entry({ entry, callName }: { entry: Activity; callName?: string }) {
  const [before, after] = tell(entry);
  const { memberId, memberName, memberReference } = entry;
  const name = callName ?? memberName ?? memberReference;
  return (
    <span className="wrap-anywhere">
      <span className="font-medium text-abyss">{entry.actor}</span>
      {nowCalled(entry)} {before}
      {after ? (
        <>
          {" "}
          {memberId && !callName ? (
            <Link href={`/admin/members/${memberId}`} className="link text-abyss">
              {name}
            </Link>
          ) : (
            name || "someone who has since closed their account"
          )}
          {after}
        </>
      ) : null}
    </span>
  );
}

/** The latest of the log. The time stands beside each sentence, and under it in a narrow column. */
export function Entries({ entries, callName }: { entries: Activity[]; callName?: string }) {
  return (
    <ol className="@container -my-2.5 divide-y divide-abyss/10">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="type-small grid items-baseline gap-x-6 py-2.5 text-fathom @md:grid-cols-[minmax(0,1fr)_auto]"
        >
          <Entry entry={entry} callName={callName} />
          <When at={entry.at} className="type-label font-normal" />
        </li>
      ))}
    </ol>
  );
}
