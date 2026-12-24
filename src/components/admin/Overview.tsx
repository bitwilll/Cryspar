import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { SeaScene } from "@/components/art/sea/SeaScene";
import { placed, SUN } from "@/components/portal/overview/water";
import { ButtonLink } from "@/components/ui";
import { type Stage, STAGES } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import type { Activity, AdminOverview, MemberRow } from "@/server/core/admin";
import type { VoiceForReview } from "@/server/core/voices";
import { Entries } from "./Entry";
import styles from "./overview.module.css";
import { Part } from "./Part";
import type { Wait } from "./waiting";
import { wayRuleStyles, wayStyles } from "./ways";
import { When } from "./When";
import { countOf, membershipLabel, opening, peopleAre } from "./words";

/** How many rows a part shows before it leaves the rest to a section of its own. */
const SHOWN = 6;

/**
 * Who is waiting, and the sea a member's own overview opens on. There every
 * light is something in place; here it is somebody who waits. The fewer they
 * are, the higher the sun: once everyone has an answer, it is day.
 */
function Opening({ waits }: { waits: Wait[] }) {
  const [longest] = waits;
  const sunLift = 0.1 + 0.8 / (1 + waits.length / 2);
  return (
    <section className={styles.opening}>
      <SeaScene
        className={styles.scene}
        sunX={SUN}
        sunLift={sunLift}
        warmth={0.75 - 0.5 * sunLift}
        lights={placed(waits.length)}
        pulse={waits.length}
      />
      <h1 className="type-h1 max-w-[46rem]">{peopleAre(waits.length)} waiting.</h1>
      <p
        className={cn(
          "type-lede mt-4 max-w-[40rem] text-balance wrap-anywhere text-abyss/85 lg:mt-5",
          // Beside the sun on a phone, which stands this high only then.
          !longest && "max-sm:max-w-[13rem]",
        )}
      >
        {longest ? (
          <>
            {longest.name} has waited {waits.length > 1 ? "longest, " : null}since{" "}
            <When at={longest.since} show="since" inSentence />.
          </>
        ) : (
          "Every request and every message has been answered."
        )}
      </p>
      {longest ? (
        <ButtonLink href={longest.href} className="mt-7 max-w-full">
          <span className="truncate">Answer {longest.name}</span>
        </ButtonLink>
      ) : null}
    </section>
  );
}

/** One person in a list. The whole row leads to what is waiting, or to them. */
function Row({ href, name, at, children }: { href: string; name: string; at?: string; children: ReactNode }) {
  return (
    <li className={cn(wayStyles, wayRuleStyles, "grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-5 py-3")}>
      <Link
        href={href}
        className="font-medium wrap-anywhere text-abyss after:absolute after:inset-0 after:rounded-xl"
      >
        {name}
      </Link>
      {at ? <When at={at} show="since" className="type-small text-fathom" /> : null}
      <p className="type-small col-span-2 line-clamp-2 wrap-anywhere text-fathom">{children}</p>
    </li>
  );
}

function Rows({ children }: { children: ReactNode }) {
  return <ul className="-my-3">{children}</ul>;
}

/** What is not shown, and where it is. */
function More({ count, children }: { count: number; children: ReactNode }) {
  return count > 0 ? (
    <p className="type-small mt-6 text-fathom">
      And {countOf(count, "more", "more")}, {children}.
    </p>
  ) : null;
}

/** How a count of people at each stage reads. */
const AT_STAGE: Record<Stage, [one: string, many: string]> = {
  exploring: ["is exploring", "are exploring"],
  consultation: ["is in conversation", "are in conversation"],
  agreement: ["has the agreement", "have the agreement"],
  member: ["is a member", "are members"],
};

/** Everyone who has an account, in two sentences. Each count leads to the people in it. */
function Standing({ members, joinedThisWeek, onboarded, byStage }: AdminOverview) {
  if (members === 0) return "Nobody has opened an account yet.";
  const stages = STAGES.filter(({ id }) => byStage[id] > 0);
  const unfinished = members - onboarded;
  return (
    <>
      {opening(countOf(members, "person has", "people have"))} an account{members === 1 ? " and " : ": "}
      {stages.map(({ id }, index) => (
        <Fragment key={id}>
          {index === 0 ? null : index === stages.length - 1 ? " and " : ", "}
          <Link href={`/admin/members?stage=${id}`} className="link">
            {members === 1
              ? AT_STAGE[id][0]
              : countOf(byStage[id], ...AT_STAGE[id], members).replace(" ", "\u00a0")}
          </Link>
        </Fragment>
      ))}
      .
      {members === 1
        ? null
        : ` Of these, ${joinedThisWeek === 0 ? "none joined" : countOf(joinedThisWeek, "joined", "joined", members)} this week${
            unfinished > 0 ? ` and ${countOf(unfinished, "has", "have", members)} not finished the first questions` : ""
          }.`}
    </>
  );
}

/**
 * What the team sees first: who is waiting, in the order to answer them. Then
 * what else is open, how things stand, and what happened lately.
 */
export function Overview({
  overview,
  waits,
  voices,
  agreements,
  activity,
}: {
  overview: AdminOverview;
  /** Everyone who waits for an answer, the longest wait first. */
  waits: Wait[];
  /** Words waiting to be read for the website, the longest wait first. */
  voices: VoiceForReview[];
  /** Members whose agreement is being signed. */
  agreements: MemberRow[];
  activity: Activity[];
}) {
  return (
    <>
      <Opening waits={waits} />

      {waits.length > 0 ? (
        <Part id="waiting" title={waits.length > 1 ? "Longest wait first" : "Waiting for you"}>
          <Rows>
            {waits.slice(0, SHOWN).map(({ person, name, since, did, words, href }) => (
              <Row key={person} href={href} name={name} at={since}>
                {words ? `${did}: “${words}”` : `${did}.`}
              </Row>
            ))}
          </Rows>
          <More count={waits.length - SHOWN}>
            under{" "}
            <Link href="/admin/consultations" className="link text-abyss">
              Consultations
            </Link>{" "}
            and{" "}
            <Link href="/admin/messages" className="link text-abyss">
              Messages
            </Link>
          </More>
        </Part>
      ) : null}

      {voices.length > 0 ? (
        <Part id="voices" title={`${opening(countOf(voices.length, "voice", "voices"))} to read for the website`}>
          <Rows>
            {voices.slice(0, SHOWN).map(({ id, displayName, quote, consentedAt }) => (
              <Row key={id} href={`/admin/voices#voice-${id}`} name={displayName} at={consentedAt}>
                “{quote}”
              </Row>
            ))}
          </Rows>
          <More count={voices.length - SHOWN}>
            under{" "}
            <Link href="/admin/voices" className="link text-abyss">
              Voices
            </Link>
          </More>
        </Part>
      ) : null}

      {agreements.length > 0 ? (
        <Part
          id="agreements"
          title={`${opening(countOf(agreements.length, "agreement", "agreements"))} in progress`}
        >
          <Rows>
            {agreements.slice(0, SHOWN).map(({ id, name, interest, lastSeenAt }) => (
              <Row key={id} href={`/admin/members/${id}`} name={name}>
                {membershipLabel(interest) ? `${membershipLabel(interest)}, last` : "Last"} seen{" "}
                <When at={lastSeenAt} show="day" inSentence="on" />
              </Row>
            ))}
          </Rows>
          <More count={agreements.length - SHOWN}>
            under{" "}
            <Link href="/admin/members?stage=agreement" className="link text-abyss">
              Members
            </Link>
          </More>
        </Part>
      ) : null}

      <Part id="standing" title="How things stand">
        <p className="font-serif text-[1.25rem] leading-[1.6] text-pretty sm:text-[1.375rem]">
          <Standing {...overview} />
        </p>
      </Part>

      <Part
        id="lately"
        title="Lately"
        note={
          activity.length > 0 ? (
            <Link href="/admin/activity" className="link inline-flex min-h-11 items-center lg:min-h-0">
              All activity
            </Link>
          ) : null
        }
      >
        {activity.length > 0 ? (
          <Entries entries={activity} />
        ) : (
          <p className="type-body text-fathom">Nothing yet. Whatever the team changes is written down here.</p>
        )}
      </Part>
    </>
  );
}
