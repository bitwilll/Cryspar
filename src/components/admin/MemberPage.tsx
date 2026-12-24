import Link from "next/link";
import type { ReactNode } from "react";
import { PlanCard } from "@/components/account/PlanCard";
import { figure } from "@/components/portal/primitives";
import { ButtonLink } from "@/components/ui";
import {
  type Consultation,
  CONSULTATION_STATES,
  type LegacyDraft,
  type Person,
  PERSON_ROLES,
  type Role,
} from "@/lib/account/model";
import { calledBy } from "@/lib/account/names";
import { cn } from "@/lib/cn";
import { asSentence } from "@/lib/format";
import { mailto } from "@/lib/input";
import type { Activity, MemberFile } from "@/server/core/admin";
import { CloseAccount } from "./CloseAccount";
import { Conversation } from "./Conversation";
import { Documents } from "./Documents";
import { Entries } from "./Entry";
import { Fold } from "./Fold";
import { LongText } from "./LongText";
import { Part } from "./Part";
import { StagePath } from "./StagePath";
import { Steps } from "./Steps";
import { When } from "./When";
import { countOf, dial, inARow } from "./words";

/* ───────────── Who they are ───────────── */

/** Large for a name, and smaller the longer it is. */
function titleSize(name: string): string {
  if (name.length > 60) return "type-h3";
  return name.length > 28 ? "type-h2" : "type-h1";
}

/** Their name, and what the team goes by when it looks them up. */
function Head({ file: { member, passkeys } }: { file: MemberFile }) {
  const { name, email, reference, role, joinedAt, lastSeenAt } = member;
  return (
    <header>
      <h1 className={cn(titleSize(name), "wrap-anywhere")}>{name}</h1>
      <p className="mt-4 leading-normal wrap-anywhere text-abyss lg:mt-5">
        <a href={mailto(email)} className="link max-lg:inline-flex max-lg:min-h-11 max-lg:items-center">
          {email}
        </a>
        <span className="type-label block font-normal text-fathom">As they gave it; not checked</span>
      </p>
      <p className="mt-2.5 max-w-[38rem] leading-normal text-pretty text-fathom">
        Reference <span className="tabular whitespace-nowrap text-abyss">{reference}</span>. Joined{" "}
        <When at={joinedAt} show="day" inSentence="on" />, last seen{" "}
        <When at={lastSeenAt} show="day" inSentence="on" />. Signs in with{" "}
        {countOf(passkeys, "passkey", "passkeys")}.
        {role === "member" ? null : (
          <>
            {" "}
            On{" "}
            <Link href="/admin/team" className="link text-abyss">
              the team
            </Link>{" "}
            as {role === "owner" ? "an owner" : "an admin"}.
          </>
        )}
      </p>
    </header>
  );
}

/* ───────────── People to call ───────────── */

/** How many people stand under the first one before the rest waits to be asked for. */
const OTHERS_SHOWN = 5;

function Phone({ number, className }: { number: string; className?: string }) {
  const href = dial(number);
  const style = "tabular inline-flex min-h-11 items-center text-abyss wrap-anywhere lg:min-h-8";
  return href ? (
    <a href={href} className={cn("link", style, className)}>
      {number}
    </a>
  ) : (
    <span className={cn(style, className)}>{number}</span>
  );
}

function Ways({ person, large = false }: { person: Person; large?: boolean }) {
  if (!person.phone && !person.email) {
    return <p className="type-small text-fathom">No number or address yet.</p>;
  }
  return (
    <p className={cn("flex", large ? "flex-col items-start" : "flex-wrap gap-x-6")}>
      {person.phone ? (
        <Phone number={person.phone} className={large ? cn(figure.small, "lg:min-h-11") : "type-small"} />
      ) : null}
      {person.email ? (
        <a
          href={mailto(person.email)}
          className="link type-small inline-flex min-h-11 items-center text-abyss wrap-anywhere lg:min-h-8"
        >
          {person.email}
        </a>
      ) : null}
    </p>
  );
}

function who(person: Person): string {
  const relation = person.relationship || PERSON_ROLES.find(({ id }) => id === person.role)?.label;
  return `${asSentence(relation ?? "")} ${person.knows ? "Knows about the plan." : "Has not been told about the plan."}`;
}

/** The first name to call stands beside the member's own: in an emergency, it is why this page is opened. */
function CallFirst({ people, callName }: { people: Person[]; callName: string }) {
  const first = people.find((person) => person.first);
  return (
    <section
      aria-labelledby="first-title"
      className="glass self-start rounded-[1.25rem] p-5 sm:p-6 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:mb-10"
    >
      <h2 id="first-title" className="type-h3 wrap-anywhere">
        {first ? `Call ${first.name} first` : people.length > 0 ? "Nobody is marked to be called first" : "Nobody to call yet"}
      </h2>
      <p className="type-small mt-1 text-fathom wrap-anywhere">
        {first
          ? who(first)
          : people.length > 0
            ? `Ask ${callName} who it should be. Everyone they named is under “Others to call”.`
            : `${callName} has not named anyone. On the next call, ask who Cryspar should call first.`}
      </p>
      {first ? (
        <div className="mt-2">
          <Ways person={first} large />
        </div>
      ) : null}
    </section>
  );
}

function People({ people }: { people: Person[] }) {
  return (
    <ul className="-my-3 divide-y divide-abyss/10">
      {people.map((person) => (
        <li key={person.id} className="py-3">
          <h3 className="text-[1.0625rem] font-medium text-abyss wrap-anywhere">{person.name}</h3>
          <p className="type-small text-fathom wrap-anywhere">{who(person)}</p>
          <Ways person={person} />
        </li>
      ))}
    </ul>
  );
}

function Others({ people }: { people: Person[] }) {
  const rest = people.slice(OTHERS_SHOWN);
  return (
    <div className="grid gap-4">
      <People people={people.slice(0, OTHERS_SHOWN)} />
      {rest.length > 0 ? (
        <Fold show={`Show ${countOf(rest.length, "more person", "more people")}`} hide="Show fewer">
          <div className="pt-4">
            <People people={rest} />
          </div>
        </Fold>
      ) : null}
    </div>
  );
}

/* ───────────── The legacy draft ───────────── */

function begun({ reserveShare, heirs, fallback, holdsBitcoin, notes }: LegacyDraft): boolean {
  return reserveShare > 0 || heirs.length > 0 || holdsBitcoin || fallback !== "" || notes !== "";
}

function Legacy({ legacy: { reserveShare, heirs, fallback, holdsBitcoin, notes } }: { legacy: LegacyDraft }) {
  return (
    <dl className="type-small grid gap-4">
      <div>
        <dt className="text-fathom">Held in reserve</dt>
        <dd className="mt-0.5 text-abyss">
          {reserveShare}% of the estate{fallback ? `. If it is never needed, it goes to: ${fallback}` : null}
        </dd>
      </div>
      <div>
        <dt className="text-fathom">To heirs now</dt>
        <dd className="mt-0.5 text-abyss">
          {100 - reserveShare}% of the estate
          {heirs.length > 0 ? (
            <ul className="mt-1.5">
              {heirs.map((heir) => (
                <li key={heir.id} className="flex justify-between gap-4 border-t border-abyss/10 py-1.5">
                  <span className="min-w-0 wrap-anywhere">
                    {heir.name}
                    {heir.relationship ? <span className="text-fathom">, {heir.relationship.toLowerCase()}</span> : null}
                  </span>
                  <span className="tabular">{heir.share}%</span>
                </li>
              ))}
            </ul>
          ) : (
            ", with no heirs named yet"
          )}
        </dd>
      </div>
      {holdsBitcoin ? (
        <div>
          <dt className="text-fathom">Bitcoin</dt>
          <dd className="mt-0.5 text-abyss">Holds some</dd>
        </div>
      ) : null}
      {notes ? (
        <div>
          <dt className="text-fathom">For the first meeting with a lawyer</dt>
          <dd className="mt-0.5 text-abyss">
            <LongText>{notes}</LongText>
          </dd>
        </div>
      ) : null}
    </dl>
  );
}

/* ───────────── Consultations ───────────── */

/** How many requests stand on the page before the older ones wait to be asked for. */
const REQUESTS_SHOWN = 3;

function Requests({ consultations }: { consultations: Consultation[] }) {
  return (
    <ul className="-my-2.5 divide-y divide-abyss/10">
      {consultations.map(({ id, state, createdAt, phone, message, note }) => (
        <li key={id} className="py-2.5">
          <p className="flex flex-wrap items-center justify-between gap-x-6">
            <Link
              href={`/admin/consultations?state=${state}&open=${id}`}
              className="link inline-flex min-h-11 items-center text-abyss lg:min-h-8"
            >
              <span>
                Asked <When at={createdAt} show="day" inSentence="on" />
              </span>
            </Link>
            <span className="type-small">{CONSULTATION_STATES.find((choice) => choice.id === state)?.label}</span>
          </p>
          <div className="type-small grid gap-y-1 text-fathom">
            {phone ? (
              <p className="flex flex-wrap items-center gap-x-1.5">
                Reach them at <Phone number={phone} />
              </p>
            ) : null}
            {message ? <LongText length={600}>{`“${message}”`}</LongText> : null}
            {note ? <LongText length={600} className="text-abyss">{`Our note: ${note}`}</LongText> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ───────────── The page ───────────── */

/** Something of theirs that waits for the team, and the way to it. */
type Waiting = { text: ReactNode; way: string; href: string };

function whatWaits({ file, callName, voiceWaiting }: { file: MemberFile; callName: string; voiceWaiting: string | null }) {
  const unread = file.messages.find((message) => message.from === "member" && !message.readAt);
  // The newest stands first in the file, and whoever has asked twice has waited since the first time.
  const request = file.consultations.findLast(({ state }) => state === "new");
  const waiting: Waiting[] = [];
  if (unread) {
    waiting.push({
      text: (
        <>
          {callName} wrote <When at={unread.sentAt} show="day" inSentence="on" /> and is waiting for an answer.
        </>
      ),
      way: "Read and answer",
      href: "#conversation",
    });
  }
  if (request) {
    waiting.push({
      text: (
        <>
          {callName} asked for a consultation <When at={request.createdAt} show="day" inSentence="on" />, and nobody has
          answered yet.
        </>
      ),
      way: "Open the request",
      href: `/admin/consultations?open=${request.id}`,
    });
  }
  if (voiceWaiting) {
    waiting.push({
      text: `${callName} wrote something for the website, and it waits to be read.`,
      way: "Read and decide",
      href: `/admin/voices#voice-${voiceWaiting}`,
    });
  }
  return waiting;
}

/** What they have not done yet, in one sentence: an empty part of the page would say no more. */
function notYet({ member, plan, letters }: MemberFile): string[] {
  const answered = Object.values(plan.answers).some((answer) => answer?.length);
  return [
    member.onboarded ? "" : `${answered ? "finished" : "answered"} the first questions`,
    plan.wishes ? "" : "said what should happen when Cryspar is called",
    begun(plan.legacy) ? "" : "begun a legacy draft",
    letters > 0 ? "" : "written a letter",
  ].filter(Boolean);
}

/** The person, beside the work: whom else to call, what they wish, want and have arranged. */
function About({ file, callName }: { file: MemberFile; callName: string }) {
  const { plan, people, letters } = file;
  const others = people.filter((person) => !person.first);
  const missing = notYet(file);
  return (
    <>
      {others.length > 0 ? (
        <Part id="others" title="Others to call">
          <Others people={others} />
        </Part>
      ) : null}
      {plan.wishes ? (
        <Part id="wishes" title={`What ${callName} would like to happen`}>
          <LongText className="text-abyss">{plan.wishes}</LongText>
        </Part>
      ) : null}
      {Object.values(plan.answers).some((answer) => answer?.length) ? (
        <section aria-labelledby="plan-title" className="border-t border-abyss/15 py-8">
          {/* The card says whose plan it is, in letters as large as a heading. */}
          <h2 id="plan-title" className="sr-only">
            What {callName} wants
          </h2>
          <PlanCard answers={plan.answers} person={people.find((person) => person.first)?.name} />
        </section>
      ) : null}
      {begun(plan.legacy) ? (
        <Part id="legacy" title="Legacy" note="A draft for a lawyer. Nothing in it is signed.">
          <Legacy legacy={plan.legacy} />
        </Part>
      ) : null}
      {letters > 0 ? (
        <Part id="letters" title="Letters">
          <p className="type-small text-fathom">
            {callName} has written {countOf(letters, "letter", "letters")}. Letters are kept in the
            member’s account; nobody on the team has a screen that opens them.
          </p>
        </Part>
      ) : null}
      {missing.length > 0 ? (
        <p className="type-small border-t border-abyss/15 pt-6 pb-8 text-fathom">
          {callName} has not {inARow(missing, "or")} yet.
        </p>
      ) : null}
    </>
  );
}

/** The ways down a long page. */
function OnThisPage({ callName }: { callName: string }) {
  const parts = [
    { id: "stage", label: "Stage" },
    { id: "steps", label: "What is in place" },
    { id: "documents", label: "Documents" },
    { id: "conversation", label: "Conversation" },
    { id: "consultations", label: "Consultations" },
    // On wide screens this stands beside the work.
    { id: "about", label: `About ${callName}`, className: "xl:hidden" },
  ];
  return (
    <nav aria-label="On this page" className="mt-7 mb-4">
      <ul className="flex flex-wrap gap-x-5">
        {parts.map(({ id, label, className }) => (
          <li key={id} className={className}>
            <a href={`#${id}`} className="link type-small inline-flex min-h-11 items-center text-tide-deep lg:min-h-9">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Everything the team may see about one person, and everything it may change.
 *
 * At the top, who they are, whom to call first and what waits. Under it runs
 * the work: where they are on the way, their steps, papers, the conversation.
 * The person stands beside it, and after it on a narrow screen.
 */
export function MemberPage({
  file,
  activity,
  emails,
  voiceWaiting,
  role,
}: {
  file: MemberFile;
  /** What the team did lately for this member, newest first. */
  activity: Activity[];
  /** Whether an email tells them that a reply is there. */
  emails: boolean;
  /** The id of their words when those wait to be reviewed. */
  voiceWaiting: string | null;
  /** The role of whoever is looking. */
  role: Role;
}) {
  const { member, plan, people, milestones, documents, consultations, messages } = file;
  const { id, name, reference } = member;
  const callName = calledBy(name, plan.answers.callName);
  const waiting = whatWaits({ file, callName, voiceWaiting });
  const olderRequests = consultations.slice(REQUESTS_SHOWN);

  return (
    <>
      <p className="type-small mb-3">
        <Link href="/admin/members" className="link inline-flex min-h-11 items-center text-tide-deep lg:min-h-8">
          All members
        </Link>
      </p>

      <div className="grid gap-x-14 max-xl:gap-y-8 xl:grid-cols-[minmax(0,1fr)_21rem] xl:grid-rows-[auto_auto_1fr]">
        <Head file={file} />
        <CallFirst people={people} callName={callName} />

        <div className="min-w-0 xl:col-start-1 xl:row-span-2 xl:row-start-2">
          {waiting.length > 0 ? (
            <ul className="divide-y divide-abyss/10 rounded-[1.25rem] bg-amber-wash px-5 sm:px-6 xl:mt-8">
              {waiting.map(({ text, way, href }) => {
                // To a place on this page the browser's own link brings the keyboard along.
                const Way = href.startsWith("#") ? "a" : Link;
                return (
                  <li key={href} className="grid items-baseline gap-x-6 py-2.5 sm:grid-cols-[minmax(0,1fr)_auto]">
                    <p className="text-abyss">{text}</p>
                    <Way
                      href={href}
                      className="link type-small inline-flex min-h-11 items-center justify-self-start font-medium text-abyss lg:min-h-9"
                    >
                      {way}
                    </Way>
                  </li>
                );
              })}
            </ul>
          ) : null}
          <OnThisPage callName={callName} />

          <Part
            id="stage"
            title="Stage"
            note={`Choose another one to move ${callName}. You see first what ${callName} will read.`}
          >
            <StagePath memberId={id} callName={callName} stage={member.stage} />
          </Part>
          <Part id="steps" title="What is in place" note={`${callName} sees these steps in the portal, with your notes.`}>
            <Steps memberId={id} callName={callName} milestones={milestones} />
          </Part>
          <Part id="documents" title="Documents" note="A register only: what each paper is, who holds it and where it stands.">
            <Documents memberId={id} callName={callName} documents={documents} />
          </Part>
          <Part id="conversation" title="Conversation">
            <Conversation
              memberId={id}
              name={name}
              callName={callName}
              messages={messages}
              emails={emails}
              headingId="conversation-title"
            />
          </Part>
          <Part id="consultations" title="Consultations">
            {consultations.length === 0 ? (
              <p className="type-body text-fathom">{callName} has not asked for one.</p>
            ) : (
              <div className="grid gap-4">
                <Requests consultations={consultations.slice(0, REQUESTS_SHOWN)} />
                {olderRequests.length > 0 ? (
                  <Fold
                    show={`Show ${countOf(olderRequests.length, "older request", "older requests")}`}
                    hide="Show fewer"
                  >
                    <div className="pt-4">
                      <Requests consultations={olderRequests} />
                    </div>
                  </Fold>
                ) : null}
              </div>
            )}
          </Part>
        </div>

        <div
          id="about"
          className="min-w-0 *:break-inside-avoid md:max-xl:columns-2 md:max-xl:gap-x-12 xl:col-start-2 xl:row-start-3"
        >
          <About file={file} callName={callName} />
          {activity.length > 0 ? (
            <Part id="activity" title="What the team did lately">
              <Entries entries={activity} callName={callName} />
            </Part>
          ) : null}
        </div>
      </div>

      {role === "owner" && member.role === "member" ? (
        <Part
          id="close"
          title="Close this account"
          note={`For when ${callName} asks you to and cannot do it alone.`}
        >
          <p className="type-body mb-5 max-w-[38rem] text-fathom">
            The plan, the people, the letters, the messages and everything else in the account are
            deleted at once, and nobody can bring them back.
          </p>
          <CloseAccount memberId={id} callName={callName} reference={reference} />
        </Part>
      ) : null}
    </>
  );
}

/** What stands in place of a file that is no longer there. */
export function NoSuchMember() {
  return (
    <>
      <h1 className="type-h1 max-w-[46rem]">There is no member at this address.</h1>
      <p className="type-lede mt-4 max-w-[36rem] text-fathom">
        The account may have been closed, or the address was cut short on its way to you.
      </p>
      <ButtonLink href="/admin/members" className="mt-8">
        See all members
      </ButtonLink>
    </>
  );
}
