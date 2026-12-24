"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import { ProblemMessage, useAction } from "@/components/portal/actions";
import { ConfirmButton, type Notice, StatusMessage, useNotice } from "@/components/portal/controls";
import { PageHeader } from "@/components/portal/primitives";
import { ButtonLink } from "@/components/ui";
import { VOICE_CONSENT } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { decideVoice } from "@/server/actions/admin";
import type { VoiceForReview } from "@/server/core/voices";
import { Part } from "./Part";
import { When } from "./When";
import { countOf, opening } from "./words";

/** The website shows this many at most, the latest first (listPublishedVoices). */
const ON_SITE = 12;

/** The parts of the page, by where their voices stand. */
type Place = "waiting" | "published" | "unpublished";

/** The words as the website sets them: see MemberVoices. */
function AsPublished({ voice, large }: { voice: VoiceForReview; large: boolean }) {
  return (
    <figure>
      <blockquote
        className={cn(
          "max-w-[42rem] font-serif text-pretty wrap-anywhere text-abyss",
          large ? "text-[1.5rem] leading-[1.38]" : "text-[1.25rem] leading-[1.45]",
        )}
      >
        <p>“{voice.quote}”</p>
      </blockquote>
      <figcaption className="type-small mt-3 wrap-anywhere text-fathom">
        <span className="font-medium text-abyss">{voice.displayName}</span>,{" "}
        {voice.memberStage === "member" ? "Cryspar member" : "Considering membership"}
        <span className="block">{voice.connection}</span>
      </figcaption>
    </figure>
  );
}

/** What can be decided about one voice, each with a question first. While one asks, the other steps aside. */
function Decision({ voice, onDone }: { voice: VoiceForReview; onDone: (text: string) => void }) {
  const { id, state, byTeam, displayName } = voice;
  const context = `the words of ${displayName}`;
  const publish = useAction(decideVoice, () => onDone(`Published. The website shows ${context} now`));
  const decline = useAction(decideVoice, () =>
    onDone(
      state === "published"
        ? `Taken down. The website ${byTeam ? "does not show" : "no longer shows"} ${context}`
        : `Declined. The website does not show ${context}`,
    ),
  );
  const busy = publish.pending || decline.pending;

  // What was taken back stays so, and nobody on the team is quoted.
  if (state === "withdrawn" || (state === "declined" && byTeam)) return null;
  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2.5 has-[>[role=group]]:[&>button]:hidden">
        {state === "published" || byTeam ? null : (
          <ConfirmButton
            label={state === "declined" ? "Publish after all" : "Publish"}
            context={context}
            question="Publish these words on the website, exactly as they stand?"
            confirmLabel="Publish them"
            keepLabel="Not yet"
            busy={busy}
            busyLabel={publish.pending ? "Publishing" : undefined}
            onConfirm={() => publish.run(id, "published")}
          />
        )}
        {state === "declined" ? null : (
          <ConfirmButton
            label={state === "published" ? "Take down" : "Decline"}
            context={context}
            question={
              state === "published"
                ? byTeam
                  ? "Take these words down, so that they stay off the website when their writer leaves the team?"
                  : "Take these words off the website? You can publish them again."
                : "Decline these words? You can still publish them later."
            }
            confirmLabel={state === "published" ? "Take them down" : "Decline them"}
            keepLabel={state === "published" ? (byTeam ? "Leave them" : "Leave them up") : "Not yet"}
            busy={busy}
            busyLabel={decline.pending ? "Saving" : undefined}
            onConfirm={() => decline.run(id, "declined")}
          />
        )}
      </div>
      <ProblemMessage problem={publish.problem ?? decline.problem} className="mt-3" />
    </div>
  );
}

function Voices({
  voices,
  large = false,
  about,
  onDone,
}: {
  voices: VoiceForReview[];
  /** Set as large as on the website, for whoever has to decide. */
  large?: boolean;
  /** What to say of each one after its writer. */
  about: (voice: VoiceForReview) => ReactNode;
  onDone: (id: string, text: string) => void;
}) {
  return (
    // In a narrow column the words every writer agrees to stand right above, in quotation marks too.
    <ul className={cn("divide-y divide-abyss/10", large && "@max-4xl:mt-4")}>
      {voices.map((voice) => (
        <li key={voice.id} id={`voice-${voice.id}`} className="scroll-mt-8 py-7 first:pt-0 last:pb-0">
          <AsPublished voice={voice} large={large} />
          <p className="type-small mt-3 max-w-[42rem] wrap-anywhere text-fathom">
            Written by{" "}
            <Link href={`/admin/members/${voice.memberId}`} className="link text-abyss">
              {voice.memberName}
            </Link>
            {about(voice)}.
            {voice.consent === VOICE_CONSENT ? null : ` They agreed to other words then: “${voice.consent}”`}
            {voice.byTeam
              ? voice.state === "published"
                ? " They are on the team now, so the website does not show these words."
                : " They are on the team, so these words cannot go on the website."
              : null}
          </p>
          <Decision voice={voice} onDone={(text) => onDone(voice.id, text)} />
        </li>
      ))}
    </ul>
  );
}

/**
 * What members wrote for the website. Those that wait stand first, as the
 * website will show them, the longest wait on top. Nobody here can change a word.
 */
export function VoiceReview({ voices }: { voices: VoiceForReview[] }) {
  const { notice, announce } = useNotice();
  // The part of the page that says what was just done.
  const [place, setPlace] = useState<Place>("waiting");
  const noticeIn = (part: Place): Notice => (part === place ? notice : null);

  const waiting = voices.filter(({ state }) => state === "submitted").reverse();
  // While its writer is on the team, the website leaves out what was published before.
  const published = voices
    .filter(({ state, byTeam }) => state === "published" && !byTeam)
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  const unpublished = voices.filter((voice) => !waiting.includes(voice) && !published.includes(voice));

  /** The decided one moves to another part, and its buttons go with it. The part it leaves says so, if it stays. */
  function decided(part: Place, left: number) {
    return (id: string, text: string) => {
      const from = left > 0 ? part : "waiting";
      setPlace(from);
      announce(text);
      if (document.getElementById(`voice-${id}`)?.contains(document.activeElement)) {
        document.getElementById(`${from}-title`)?.focus();
      }
    };
  }

  return (
    <>
      <PageHeader title="Voices">
        What members write for the website. Publish only what is real and unpaid. Nobody here can
        change a word.
      </PageHeader>

      <Part
        id="waiting"
        title={
          waiting.length === 0
            ? "Nothing waits to be read"
            : `${opening(countOf(waiting.length, "waits", "wait"))} to be read`
        }
        note={
          waiting.length > 0 ? (
            <>
              <p>Every writer agrees to this:</p>
              <p className="mt-1.5">“{VOICE_CONSENT}”</p>
            </>
          ) : null
        }
      >
        <StatusMessage notice={noticeIn("waiting")} className="not-empty:mb-4 empty:min-h-0" />
        {waiting.length > 0 ? (
          <Voices
            large
            voices={waiting}
            about={({ consentedAt }) => (
              <>
                , who agreed <When at={consentedAt} show="day" inSentence="on" /> to show it
              </>
            )}
            onDone={decided("waiting", 1)}
          />
        ) : (
          <>
            <p className="type-body max-w-[34rem] text-fathom">
              When a member writes something for the website and agrees to show it, it appears here
              first.
            </p>
            <ButtonLink href="/portal/account#voices" variant="quiet" className="mt-5">
              See where members write it
            </ButtonLink>
          </>
        )}
      </Part>

      {published.length > 0 ? (
        <Part
          id="published"
          title="On the website"
          note={
            <>
              {published.length > ON_SITE
                ? `The website shows the latest ${ON_SITE} of these ${published.length}. `
                : null}
              <Link href="/about#voices" className="link text-abyss">
                See them there
              </Link>
            </>
          }
        >
          <StatusMessage notice={noticeIn("published")} className="not-empty:mb-4 empty:min-h-0" />
          <Voices
            voices={published}
            about={({ publishedAt }) =>
              publishedAt ? (
                <>
                  , published <When at={publishedAt} show="day" inSentence="on" />
                </>
              ) : null
            }
            onDone={decided("published", published.length - 1)}
          />
        </Part>
      ) : null}

      {unpublished.length > 0 ? (
        <Part id="unpublished" title="Not on the website">
          <StatusMessage notice={noticeIn("unpublished")} className="not-empty:mb-4 empty:min-h-0" />
          <Voices
            voices={unpublished}
            about={({ state }) => (state === "withdrawn" ? ", who took them back" : null)}
            onDone={decided("unpublished", unpublished.length - 1)}
          />
        </Part>
      ) : null}
    </>
  );
}
