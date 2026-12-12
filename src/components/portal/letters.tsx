"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { LetterAfloat } from "@/components/art/portal/LetterAfloat";
import { PortalMark } from "@/components/art/portal/PortalMarks";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatDay } from "@/lib/format";
import { localIsoDay } from "@/lib/portal/dates";
import { letterRecipients, type Letter, type LetterRecipientId } from "@/lib/portal/sample";
import { newId, updateLetters, useHydrated, useLetters } from "@/lib/portal/stores";
import {
  ConfirmButton,
  Field,
  inputStyles,
  SegmentedChoice,
  StatusMessage,
  useNotice,
} from "./controls";
import { Day, SignedHeading } from "./primitives";

function recipientOf(id: LetterRecipientId) {
  return letterRecipients.find((recipient) => recipient.id === id) ?? letterRecipients[0];
}

/** A letter as plain text: who it is to, then what it says. */
function asText(to: LetterRecipientId, body: string): string {
  return `${recipientOf(to).salutation}\n\n${body.trim()}\n`;
}

/* Marks the hidden frame a letter is printed from. */
const PRINT_FRAME = "data-letter-print";

/* The printed page. The letter's own words are added later, as text, never as markup. */
const PRINT_PAGE =
  "<!doctype html><html><head><style>" +
  "body{margin:2.5cm;color:#000;font:12pt/1.6 Spectral,Georgia,'Times New Roman',serif}" +
  "h1{margin:0 0 1.5em;font-size:14pt;font-weight:400}" +
  "p{margin:0;white-space:pre-wrap;overflow-wrap:break-word}" +
  "</style></head><body></body></html>";

/**
 * Prints one letter on a page of its own, from a hidden frame, so nothing
 * else on the page is printed with it. The frame removes itself once the
 * browser has printed; a frame left behind is cleared at the next print.
 */
function printLetter(to: LetterRecipientId, body: string) {
  document.querySelectorAll(`iframe[${PRINT_FRAME}]`).forEach((stale) => stale.remove());

  const salutation = recipientOf(to).salutation;
  const frame = document.createElement("iframe");
  frame.setAttribute(PRINT_FRAME, "");
  frame.setAttribute("aria-hidden", "true");
  frame.tabIndex = -1;
  frame.style.cssText = "position:absolute;top:-10px;left:-10px;width:0;height:0;border:0";
  frame.addEventListener(
    "load",
    () => {
      const page = frame.contentDocument;
      const view = frame.contentWindow;
      if (!page || !view) {
        frame.remove();
        return;
      }
      page.title = salutation;
      const heading = page.createElement("h1");
      heading.textContent = salutation;
      const words = page.createElement("p");
      words.textContent = body.trim();
      page.body.append(heading, words);
      view.addEventListener("afterprint", () => frame.remove(), { once: true });
      view.focus();
      view.print();
    },
    { once: true },
  );
  frame.srcdoc = PRINT_PAGE;
  document.body.append(frame);
}

export function Letters() {
  const letters = useLetters();
  const hydrated = useHydrated();
  const [to, setTo] = useState<LetterRecipientId>("myself");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { notice, announce } = useNotice();
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const savedHeadingRef = useRef<HTMLHeadingElement>(null);
  const bodyId = useId();
  const promptId = useId();
  const errorId = useId();

  const recipient = recipientOf(to);
  // Newest first. Letters saved on the same day keep the order they were saved in.
  const sorted = [...letters].sort((a, b) => b.savedOn.localeCompare(a.savedOn));

  /** True, with the reason shown and focus on the letter, when there is nothing to act on yet. */
  function isEmpty(reason: string): boolean {
    if (body.trim()) return false;
    flushSync(() => setError(reason));
    bodyRef.current?.focus();
    return true;
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isEmpty("Write a few words before saving.")) return;
    const letter: Letter = {
      id: newId("letter"),
      to,
      body: body.trim(),
      savedOn: localIsoDay(Date.now()),
    };
    updateLetters((list) => [letter, ...list]);
    setBody("");
    setError(null);
    announce("Letter saved");
  }

  /** Copies the letter, so it can be kept somewhere other than this browser. */
  async function copyLetter() {
    if (isEmpty("Write a few words before copying.")) return;
    try {
      await navigator.clipboard.writeText(asText(to, body));
      announce("Letter copied");
    } catch {
      // No clipboard here: select the words, ready to copy with the keyboard.
      bodyRef.current?.focus();
      bodyRef.current?.select();
      announce("Letter selected, ready to copy");
    }
  }

  /** Prints the letter on its own, to keep on paper. */
  function printDraft() {
    if (isEmpty("Write a few words before printing.")) return;
    printLetter(to, body);
  }

  function remove(letter: Letter) {
    flushSync(() => updateLetters((list) => list.filter((other) => other.id !== letter.id)));
    announce("Letter deleted");
    savedHeadingRef.current?.focus();
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-12">
      <form
        noValidate
        onSubmit={save}
        aria-labelledby="write-heading"
        className="glass rounded-[1.25rem] p-5 sm:p-8 lg:p-10 xl:col-span-7"
      >
        {/* The sign follows the choice below, and marks the letter once it is saved. */}
        <SignedHeading sign={<PortalMark key={to} name={to} play />}>
          <h2 id="write-heading" className="type-h3">
            Write a letter
          </h2>
        </SignedHeading>

        <SegmentedChoice<LetterRecipientId>
          legend="Who is it for?"
          showLegend
          options={letterRecipients.map(({ id, label }) => ({ value: id, label }))}
          value={to}
          onChange={setTo}
          className="mt-7"
        />

        <Field
          label={recipient.salutation}
          htmlFor={bodyId}
          error={error}
          errorId={errorId}
          className="mt-6"
        >
          <p id={promptId} className="type-small -mt-0.5 mb-2 text-fathom">
            {recipient.prompt}
          </p>
          <textarea
            ref={bodyRef}
            id={bodyId}
            value={body}
            onChange={(event) => {
              setBody(event.target.value);
              if (error) setError(null);
            }}
            rows={10}
            placeholder={recipient.placeholder}
            aria-describedby={error ? `${promptId} ${errorId}` : promptId}
            aria-invalid={error ? true : undefined}
            className={cn(
              inputStyles,
              "h-auto min-h-56 resize-y py-3.5 leading-relaxed placeholder:italic",
            )}
          />
        </Field>

        {/* Save first; copy and print keep a letter beyond this browser. */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button type="submit">Save letter</Button>
          <Button variant="quiet" onClick={copyLetter}>
            Copy
          </Button>
          <Button variant="quiet" onClick={printDraft}>
            Print
          </Button>
          <StatusMessage notice={notice} className="sm:ml-2" />
        </div>
        <p className="type-small mt-3 text-fathom">
          Letters you write in the preview stay in this browser only.
        </p>
      </form>

      <section aria-labelledby="saved-heading" className="xl:col-span-5">
        <h2
          id="saved-heading"
          ref={savedHeadingRef}
          tabIndex={-1}
          className="type-h3 px-1 outline-none"
        >
          Saved letters{" "}
          {sorted.length > 0 ? (
            <span className="type-figure ml-2 text-fathom">{sorted.length}</span>
          ) : null}
        </h2>

        {!hydrated ? null : sorted.length === 0 ? (
          <div className="glass-quiet mt-4 rounded-[1.25rem] p-5 sm:p-7">
            <LetterAfloat play className="mb-5 max-w-[13rem]" />
            <p className="type-h4 text-abyss">The first letter can be short.</p>
            <p className="type-body mt-2 text-fathom">
              A few lines to yourself about what matters today, or to your family about what you
              hope for them. Whatever you save will appear here, with the day you wrote it.
            </p>
            <Button
              variant="quiet"
              className="mt-5"
              onClick={() => bodyRef.current?.focus()}
            >
              Start writing
            </Button>
          </div>
        ) : (
          <ul className="mt-4 grid gap-4">
            {sorted.map((letter) => (
              <li key={letter.id}>
                <article
                  aria-labelledby={`${letter.id}-title`}
                  className="glass-quiet rounded-[1.25rem] p-5 sm:p-7"
                >
                  <SignedHeading sign={<PortalMark name={letter.to} play />}>
                    <h3 id={`${letter.id}-title`} className="type-h4 text-abyss">
                      {recipientOf(letter.to).salutation}
                    </h3>
                    <p className="type-small text-fathom">
                      Saved <Day day={letter.savedOn} />
                    </p>
                  </SignedHeading>
                  <p className="type-body mt-4 break-words whitespace-pre-wrap text-abyss">
                    {letter.body}
                  </p>
                  <ConfirmButton
                    label="Delete"
                    context={`letter ${recipientOf(letter.to).salutation.toLowerCase()}, saved ${formatDay(letter.savedOn)}`}
                    question="Delete this letter? It cannot be brought back."
                    keepLabel="Keep letter"
                    confirmLabel="Delete letter"
                    onConfirm={() => remove(letter)}
                    className="mt-5"
                  />
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
