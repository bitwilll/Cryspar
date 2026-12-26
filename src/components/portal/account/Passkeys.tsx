"use client";

import { useOptimistic, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui";
import { LIMITS, type PasskeyInfo } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { ProblemMessage, useAction, useFields, usePortalActions } from "../actions";
import {
  ActionButton,
  ConfirmButton,
  Field,
  inputStyles,
  moveFocus,
  StatusMessage,
  useNotice,
} from "../controls";
import { Light } from "../Light";
import { panel } from "../primitives";
import { useWhen } from "./words";

export function Passkeys({ passkeys }: { passkeys: PasskeyInfo[] }) {
  const { addPasskey } = usePortalActions();
  const { notice, announce, clear } = useNotice();
  const list = useRef<HTMLUListElement>(null);
  const { run, pending, problem } = useAction(addPasskey, (_, from) => {
    announce("Your new passkey is ready");
    // With the last one an account can hold, the button goes too.
    if (passkeys.length + 1 >= LIMITS.passkeys) moveFocus(list.current, { from });
  });

  return (
    <>
      <ul ref={list} tabIndex={-1} aria-label="Your passkeys" className="outline-none">
        {passkeys.map((passkey) => (
          <Passkey
            key={passkey.id}
            passkey={passkey}
            only={passkeys.length === 1}
            onRename={clear}
            onRenamed={() => announce("Renamed")}
            onRemoved={(from, row) => {
              announce("Removed");
              // The row is about to go, with whatever they went on to in it, so focus moves to what stays.
              moveFocus(list.current, { from, within: row });
            }}
          />
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        {passkeys.length < LIMITS.passkeys ? (
          <ActionButton
            variant="quiet"
            busy={pending && !notice}
            busyLabel="Waiting for your device"
            onClick={() => {
              clear();
              run();
            }}
          >
            Add a passkey
          </ActionButton>
        ) : (
          <p className="type-small text-fathom">
            That is as many passkeys as an account can hold. Remove one to add another.
          </p>
        )}
        <StatusMessage notice={notice} />
      </div>
      <ProblemMessage problem={problem} className="mt-3" />
      {passkeys.length > 1 ? (
        <p className="type-small mt-3 max-w-[34rem] text-pretty text-fathom">
          To remove the one you signed in with, sign in with another first.
        </p>
      ) : null}
    </>
  );
}

/** One passkey, with what can be done about it. The one in use and the only one cannot be removed. */
function Passkey({
  passkey,
  only,
  onRename,
  onRenamed,
  onRemoved,
}: {
  passkey: PasskeyInfo;
  only: boolean;
  onRename: () => void;
  onRenamed: () => void;
  onRemoved: (from: Element | null, row: Element | null) => void;
}) {
  const row = useRef<HTMLLIElement>(null);
  const [renaming, setRenaming] = useState(false);
  // A new name stands here as soon as it is saved; the list that has it too arrives a moment later.
  const [label, showLabel] = useOptimistic(passkey.label);
  const opener = useRef<HTMLButtonElement>(null);
  const { removePasskey } = usePortalActions();
  const { run, pending, problem } = useAction(removePasskey, (_, from) => onRemoved(from, row.current));
  const when = useWhen();

  function close(saved: boolean) {
    flushSync(() => setRenaming(false));
    moveFocus(opener.current);
    if (saved) onRenamed();
  }

  return (
    <li
      ref={row}
      className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 border-t border-abyss/12 py-4 first:border-t-0 first:pt-0"
    >
      {renaming ? (
        <Rename passkey={passkey} onSaving={showLabel} onClose={close} />
      ) : (
        <>
          <Light lit={passkey.current} className="mt-[0.45rem]" />
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
            <div className="min-w-0 flex-1 basis-56">
              <h3 className="type-h4 text-balance wrap-anywhere">{label}</h3>
              <p className="type-small text-fathom">
                {passkey.synced ? "Synced between your devices. " : "On one device only. "}
                {passkey.current ? "You signed in with this one." : `Last used ${when(passkey.lastUsedAt)}.`}
              </p>
            </div>
            {/* While it asks whether to remove, nothing else stands beside the question. */}
            <div className="group flex flex-wrap gap-2">
              <Button
                ref={opener}
                size="sm"
                variant="quiet"
                className="min-h-11 group-has-[[role=group]]:hidden"
                onClick={() => {
                  onRename();
                  setRenaming(true);
                }}
              >
                Rename
                <span className="sr-only"> {label}</span>
              </Button>
              {passkey.current || only ? null : (
                <ConfirmButton
                  label="Remove"
                  context={label}
                  question="Remove this passkey? It stops opening your account, and wherever it was used is signed out."
                  confirmLabel="Remove"
                  keepLabel="Keep"
                  busy={pending}
                  busyLabel="Removing"
                  onConfirm={() => run(passkey.id)}
                />
              )}
            </div>
            <ProblemMessage problem={problem} className="basis-full" />
          </div>
        </>
      )}
    </li>
  );
}

function Rename({
  passkey,
  onSaving,
  onClose,
}: {
  passkey: PasskeyInfo;
  onSaving: (label: string) => void;
  onClose: (saved: boolean) => void;
}) {
  const { renamePasskey } = usePortalActions();
  const { run, pending, problem } = useAction(
    (label: string) => {
      onSaving(label);
      return renamePasskey(passkey.id, label);
    },
    () => onClose(true),
  );
  const { around, field, rest } = useFields(problem, ["label"]);

  return (
    <form
      method="dialog"
      className={cn(panel, "col-span-full")}
      onSubmit={(event) => {
        event.preventDefault();
        run(String(new FormData(event.currentTarget).get("label")));
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !pending) onClose(false);
      }}
    >
      <Field label="A name you will recognize" {...around("label")}>
        <input
          {...field("label")}
          type="text"
          autoComplete="off"
          autoFocus
          maxLength={LIMITS.passkeyName}
          // The form closes with the answer, and would take along whatever is written until then.
          readOnly={pending}
          defaultValue={passkey.label}
          onFocus={(event) => event.target.select()}
          className={inputStyles}
        />
      </Field>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <ActionButton type="submit" busy={pending} busyLabel="Saving">
          Save
        </ActionButton>
        <ActionButton variant="quiet" busy={pending} onClick={() => onClose(false)}>
          Cancel
        </ActionButton>
      </div>
      <ProblemMessage problem={rest} className="mt-3" />
    </form>
  );
}
