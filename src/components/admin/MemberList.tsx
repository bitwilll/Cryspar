"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { inputStyles, StatusMessage, useNotice } from "@/components/portal/controls";
import { PageHeader } from "@/components/portal/primitives";
import { Button, ButtonLink } from "@/components/ui";
import { type Stage, STAGES } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { findMembers } from "@/server/actions/admin";
import type { MemberRow } from "@/server/core/admin";
import { setQuery } from "./address";
import { UnreadCount } from "./rows";
import { wayRuleStyles, wayStyles } from "./ways";
import { When } from "./When";
import { countOf, membershipLabel, opening, peopleAre, stageLabel } from "./words";

/** listMembers gives no more than this at once. */
const MOST = 300;

/** Letters without their accents, so that "tomas" also finds Tomás. */
function plain(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/** Members in whose name, address or reference every typed word appears. */
function matching(members: MemberRow[], search: string): MemberRow[] {
  const words = plain(search).split(/\s+/).filter(Boolean);
  if (words.length === 0) return members;
  return members.filter(({ name, email, reference }) => {
    const text = plain(`${name} ${email} ${reference}`);
    return words.every((word) => text.includes(word));
  });
}

/** Everyone, or the people at one stage. The choice is in the address, so a view can be sent to a colleague. */
function StageLinks({
  stage,
  byStage,
}: {
  stage: Stage | null;
  byStage: Record<Stage, number>;
}) {
  const everyone = Object.values(byStage).reduce((sum, count) => sum + count, 0);
  const choices = [
    { id: null, label: "Everyone", count: everyone },
    ...STAGES.map(({ id, label }) => ({ id, label, count: byStage[id] })),
  ];
  return (
    <nav aria-label="Stage" className="max-w-full">
      <ul className="inline-flex max-w-full flex-wrap gap-1 rounded-[1.5rem] bg-abyss/6 p-1">
        {choices.map(({ id, label, count }) => {
          const current = id === stage;
          return (
            <li key={label}>
              <Link
                href={id ? `/admin/members?stage=${id}` : "/admin/members"}
                scroll={false}
                aria-current={current ? "true" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-2 rounded-full px-3 text-[0.9375rem] font-medium transition-colors duration-200 sm:px-4",
                  current ? "bg-white text-abyss shadow-lift" : "text-fathom hover:text-abyss",
                )}
              >
                {label}
                <span className="tabular font-normal max-sm:sr-only">{count.toLocaleString("en-US")}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

const columns = "xl:grid-cols-[minmax(0,1fr)_8rem_8rem_6.5rem_7rem_7rem] xl:items-center xl:gap-x-5";

/**
 * One account. On wide screens every fact has a column of its own. On narrow
 * ones there are two: who it is at the left, where they are at the right.
 */
function Row({ member }: { member: MemberRow }) {
  const { id, name, email, reference, stage, interest, role, unread } = member;
  return (
    <li
      className={cn(
        wayStyles,
        wayRuleStyles,
        "grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 py-3 xl:py-2.5",
        columns,
      )}
    >
      <div className="min-w-0 max-xl:contents">
        <p className="min-w-0 wrap-anywhere">
          <Link
            href={`/admin/members/${id}`}
            className="font-medium text-abyss after:absolute after:inset-0 after:rounded-xl"
          >
            {name}
            {role === "member" ? null : <span className="font-normal text-fathom"> (on the team)</span>}
          </Link>
          {unread > 0 ? (
            // Without a height of its own, it leaves the lines of a long name alone.
            <span className="ml-2.5 inline-flex h-0 items-center align-middle">
              <UnreadCount count={unread} />
            </span>
          ) : null}
        </p>
        <p className="type-small truncate text-fathom max-xl:row-start-2 max-md:col-span-2">{email}</p>
      </div>
      <p className="type-small tabular whitespace-nowrap text-fathom max-xl:row-start-3">{reference}</p>
      <p className="type-small text-abyss max-xl:col-start-2 max-xl:row-start-1 max-xl:text-right">
        {stageLabel(stage)}
      </p>
      <p className="type-small text-fathom max-xl:col-start-2 max-xl:row-start-2 max-xl:text-right max-md:hidden">
        {membershipLabel(interest) || "Not said"}
      </p>
      <p className="type-small text-fathom max-xl:col-start-2 max-xl:row-start-3 max-xl:text-right">
        <span className="xl:hidden">
          Seen <When at={member.lastSeenAt} show="day" inSentence />
        </span>
        <When at={member.lastSeenAt} show="day" className="max-xl:hidden" />
      </p>
      <p className="type-small text-fathom max-xl:hidden">
        <When at={member.joinedAt} show="day" />
      </p>
    </li>
  );
}

/**
 * The people who match, or undefined while nobody has looked yet. The page has
 * the newest accounts, and when there are older ones the server looks through
 * all of them. `failed` when it could not: then these are the newest only.
 */
function useSearch(members: MemberRow[], search: string, stage: Stage | null) {
  const [answer, setAnswer] = useState<{ asked: string; members: MemberRow[] | null } | null>(null);
  const words = search.trim();
  const asked = words && members.length >= MOST ? JSON.stringify([stage, words]) : "";

  useEffect(() => {
    if (!asked) return;
    let wanted = true;
    const soon = setTimeout(async () => {
      const result = await findMembers(words, stage).catch(() => null);
      if (wanted) setAnswer({ asked, members: result?.ok ? result.data : null });
    }, 300);
    return () => {
      wanted = false;
      clearTimeout(soon);
    };
  }, [asked, words, stage]);

  const here = matching(members, search);
  if (!asked) return { found: here, failed: false };
  if (answer?.asked !== asked) return { found: here.length > 0 ? here : undefined, failed: false };
  return { found: answer.members ?? here, failed: answer.members === null };
}

/** Everyone who has an account. What someone types to find a person never ends up in an address. */
export function MemberList({
  members,
  stage,
  byStage,
  closed,
}: {
  members: MemberRow[];
  stage: Stage | null;
  byStage: Record<Stage, number>;
  /** An owner has just closed an account, and comes from its file. */
  closed: boolean;
}) {
  const [search, setSearch] = useState("");
  const { notice, announce } = useNotice();
  const list = useRef<HTMLUListElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const { found, failed } = useSearch(members, search, stage);
  const searching = search.trim() !== "";

  const sayClosed = useEffectEvent(() => announce("The account is closed. All of it is deleted"));
  useEffect(() => {
    if (!closed) return;
    // Said once. The address forgets it, so that a reload does not say it again.
    setQuery({ closed: null });
    sayClosed();
  }, [closed]);

  /** Enter goes to the first person found. */
  function toFirst(event: FormEvent) {
    event.preventDefault();
    list.current?.querySelector("a")?.focus();
  }

  function clearSearch() {
    setSearch("");
    input.current?.focus();
  }

  return (
    <>
      <PageHeader title="Members">
        {stage
          ? `${peopleAre(byStage[stage])} at the stage “${stageLabel(stage)}”.`
          : "Everyone who has opened an account, newest first."}
      </PageHeader>
      <StatusMessage notice={notice} className="not-empty:mb-6 empty:min-h-0" />

      <div className="flex flex-wrap items-end gap-x-6 gap-y-5">
        <form
          method="dialog"
          role="search"
          onSubmit={toFirst}
          className="w-full xl:w-auto xl:max-w-md xl:min-w-64 xl:flex-1"
        >
          <label htmlFor={id} className="type-label mb-1.5 block text-abyss">
            Find by name, address or reference
          </label>
          <input
            ref={input}
            id={id}
            type="search"
            autoComplete="off"
            spellCheck={false}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className={inputStyles}
          />
        </form>
        <StageLinks stage={stage} byStage={byStage} />
      </div>

      <p role="status" className="sr-only">
        {searching && found ? `${opening(countOf(found.length, "person", "people"))} found` : ""}
      </p>

      {!found ? (
        <p className="type-body mt-12 text-fathom transition-opacity delay-300 duration-200 motion-reduce:transition-none starting:opacity-0">
          Looking through everyone who joined earlier
        </p>
      ) : found.length > 0 ? (
        <section aria-label="Accounts" className="mt-8 border-t border-abyss/15 pt-1">
          <div
            aria-hidden="true"
            className={cn("type-label hidden border-b border-abyss/10 py-3 text-fathom xl:grid", columns)}
          >
            <span>Name</span>
            <span>Reference</span>
            <span>Stage</span>
            <span>Interested in</span>
            <span>Last seen</span>
            <span>Joined</span>
          </div>
          <ul ref={list}>
            {found.map((member) => (
              <Row key={member.id} member={member} />
            ))}
          </ul>
        </section>
      ) : searching ? (
        <div className="mt-12 max-w-[34rem]">
          <h2 className="type-h3">Nobody here matches “{search.trim()}”.</h2>
          <p className="type-body mt-2 text-fathom">
            {stage
              ? `This looks only at the stage “${stageLabel(stage)}”. Someone at another stage is under “Everyone”.`
              : "Try part of the name, or the reference they see in their own portal."}
          </p>
          <Button variant="quiet" className="mt-5" onClick={clearSearch}>
            Clear the search
          </Button>
        </div>
      ) : (
        <div className="mt-12 max-w-[34rem]">
          {stage ? null : <h2 className="type-h3 mb-2">Nobody has opened an account yet.</h2>}
          <p className="type-body text-fathom">
            {stage
              ? "You move someone here from their own file."
              : "When someone signs up on the website, they appear here."}
          </p>
          <ButtonLink href={stage ? "/admin/members" : "/sign-up"} variant="quiet" className="mt-5">
            {stage ? "Show everyone" : "See the sign-up page"}
          </ButtonLink>
        </div>
      )}

      {found && (found.length > 0 || failed) ? (
        <p className="type-small mt-5 max-w-[42rem] text-fathom">
          {failed
            ? `Only the newest ${MOST} could be searched just now. Check your connection, then change what you typed to look again. `
            : found.length >= MOST
              ? searching
                ? `These are the newest ${MOST} who match. Type more to find someone who joined earlier. `
                : `These are the newest ${MOST}. The search looks through everyone${stage ? " at this stage" : ""}. `
              : null}
          Email addresses are as people gave them; nobody has checked them.
        </p>
      ) : null}
    </>
  );
}
