import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui";
import { DOCUMENT_STATES, type MemberDocument } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { Light } from "../Light";
import { OnDay } from "../messages/OnDay";
import { PageHeader } from "../primitives";

/*
 * No document is kept here, and none can be opened. The page is about where
 * each one stands and who holds the paper, so that is all it ever offers.
 */

type Base = "/portal" | "/tour";

/** From here on a document is in place, and its light is on. */
const SIGNED = DOCUMENT_STATES.findIndex(({ id }) => id === "signed");

/** Who has the paper, or will have it. The team types the name. */
function keeper({ heldBy, state }: MemberDocument): string {
  const signed = DOCUMENT_STATES.findIndex(({ id }) => id === state) >= SIGNED;
  if (!heldBy) return signed ? "Who holds the signed original is not noted yet." : "";
  if (/^(you|the member)$/i.test(heldBy)) {
    return signed ? "You hold the signed original." : "Once it is signed, you keep the original.";
  }
  return signed
    ? `${heldBy} holds the signed original.`
    : `Once it is signed, ${heldBy.replace(/^Your /, "your ")} holds the original.`;
}

/** A row of the list: a few words in the margin, and what they are about beside them. */
function Entry({ margin, children }: { margin: ReactNode; children: ReactNode }) {
  return (
    <li className="grid gap-x-6 gap-y-4 border-t border-abyss/12 pt-5 pb-7 lg:grid-cols-[10.5rem_minmax(0,1fr)] lg:pt-7 lg:pb-8">
      <div>{margin}</div>
      {children}
    </li>
  );
}

/** How far a document has come: four places on a short line, and a light where it is now. */
function Where({ document: { state, updatedAt } }: { document: MemberDocument }) {
  const at = DOCUMENT_STATES.findIndex(({ id }) => id === state);
  return (
    <div className="flex items-center gap-x-4 lg:block">
      <span
        aria-hidden="true"
        className="relative block h-3.5 w-24 flex-none before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-abyss/30 lg:mb-2.5 lg:w-28"
      >
        {DOCUMENT_STATES.map(({ id }, index) => (
          <span
            key={id}
            className="absolute inset-y-0 grid w-3.5 place-items-center"
            style={{ left: `calc((100% - 0.875rem) * ${index / (DOCUMENT_STATES.length - 1)})` }}
          >
            {index === at ? (
              <Light lit={at >= SIGNED} className="bg-white" />
            ) : (
              <span className="size-1 rounded-full bg-abyss/45" />
            )}
          </span>
        ))}
      </span>
      <p className="type-small text-abyss">
        {DOCUMENT_STATES[at].label}
        <span className="type-label block font-normal! text-fathom">
          Updated <OnDay at={updatedAt} inSentence />
        </span>
      </p>
    </div>
  );
}

/** A document that waits for the member, with the way to answer. */
function ToReview({
  document,
  only,
  base,
}: {
  document: MemberDocument;
  /** The only one that waits. */
  only: boolean;
  base: Base;
}) {
  const { id, name, note } = document;
  // The tour's page is the same for everyone, so it does not take a document along.
  const write = base === "/tour" ? "/tour/messages#write" : `${base}/messages?about=${id}#write`;
  return (
    <Entry margin={<Where document={document} />}>
      <div className="max-w-[40rem] min-w-0">
        <h2 className={cn("wrap-anywhere", only ? "type-h2" : "type-h3")}>{name}</h2>
        {note ? <Note className="mt-3">{note}</Note> : null}
        <p className="type-body mt-3 wrap-anywhere text-fathom">{keeper(document)}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <ButtonLink href={write} variant={only ? "primary" : "quiet"}>
            Write to us about it
            {only ? null : <span className="sr-only">, {name}</span>}
          </ButtonLink>
          <p className="type-small text-balance text-fathom">
            The portal does not keep the document itself. If you have no copy yet, ask for one in the same message.
          </p>
        </div>
      </div>
    </Entry>
  );
}

/** What someone on the team wrote about it, set like the letters they write. */
function Note({ className, children }: { className?: string; children: string }) {
  return (
    <p
      className={cn(
        "font-serif text-[1.1875rem] leading-[1.55] text-pretty whitespace-pre-line wrap-anywhere text-abyss",
        className,
      )}
    >
      {children}
    </p>
  );
}

const NUMBERS = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

function lede(waiting: number): string {
  if (waiting === 0) {
    return "Nothing here is waiting for you. Cryspar’s team keeps the list up to date, with who holds each signed original.";
  }
  const [count, read] =
    waiting === 1
      ? ["One is", "Read it through"]
      : [`${NUMBERS[waiting - 1] ?? waiting} are`, "Read each one through"];
  return `${count} ready for your review. ${read}, then write to us: what to change, or that it is right as it stands.`;
}

/**
 * Where a member's documents stand. What waits for them comes first, in large;
 * the rest is a list to look something up in.
 */
export function DocumentsView({
  base,
  documents,
  asked = false,
}: {
  base: Base;
  /** The ones to review first. */
  documents: MemberDocument[];
  /** They have asked for a consultation, or had one. Only matters while there is no document. */
  asked?: boolean;
}) {
  if (documents.length === 0) return <Nothing base={base} asked={asked} />;

  const review = documents.filter(({ state }) => state === "review");
  const rest = documents.filter(({ state }) => state !== "review");
  return (
    <>
      <PageHeader title="Where each document stands">{lede(review.length)}</PageHeader>
      <ul className="border-b border-abyss/12">
        {review.map((document) => (
          <ToReview key={document.id} document={document} only={review.length === 1} base={base} />
        ))}
        {rest.map((document) => (
          <Entry key={document.id} margin={<Where document={document} />}>
            <div className="grid min-w-0 gap-x-8 gap-y-1 xl:grid-cols-2">
              <h2 className="type-h4 wrap-anywhere">{document.name}</h2>
              <div className="min-w-0">
                <p className="type-body wrap-anywhere text-fathom">{keeper(document)}</p>
                {document.note ? <Note className="mt-2">{document.note}</Note> : null}
              </div>
            </div>
          </Entry>
        ))}
      </ul>
      <p className="type-body mt-6 text-fathom">
        Is something missing, or no longer true?{" "}
        <Link href={`${base}/messages#write`} className="link text-abyss">
          Write to us
        </Link>
      </p>
    </>
  );
}

const TO_COME = [
  {
    when: "After the medical and legal review",
    name: "Your membership agreement",
    text: "If you decide to go ahead. Nothing is signed until you and your lawyer have read it.",
  },
  {
    when: "Once it is signed",
    name: "Your standby plan",
    text: "Written with you, around your health, your home and your travels.",
  },
  {
    when: "When your lawyers have them ready",
    name: "Your will and directives",
    text: "Your own lawyers draft them and keep the originals. We coordinate with them.",
  },
];

/** Before the first document: what will be here, and what it waits for. */
function Nothing({ base, asked }: { base: Base; asked: boolean }) {
  return (
    <>
      <PageHeader title="Where each document stands">
        Nothing is here yet, and nothing needs your signature. This is what will appear, and when.
      </PageHeader>
      <ul className="border-b border-abyss/12">
        {TO_COME.map(({ when, name, text }) => (
          <Entry
            key={name}
            margin={
              <p className="type-small flex items-start gap-3 text-fathom">
                <Light lit={false} className="mt-[0.3125rem]" />
                {when}
              </p>
            }
          >
            <div className="grid min-w-0 gap-x-8 gap-y-1 xl:grid-cols-2">
              <h2 className="type-h4">{name}</h2>
              <p className="type-body text-fathom">{text}</p>
            </div>
          </Entry>
        ))}
      </ul>
      <ButtonLink href={`${base}/messages#consultation`} className="mt-9">
        {asked ? "See where your consultation stands" : "Request a private consultation"}
      </ButtonLink>
    </>
  );
}
