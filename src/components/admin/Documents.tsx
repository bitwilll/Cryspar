"use client";

import { type ReactNode, useId } from "react";
import { type Problem, useAction } from "@/components/portal/actions";
import { ConfirmButton, SegmentedChoice, StatusMessage, useNotice } from "@/components/portal/controls";
import { Button } from "@/components/ui";
import { DOCUMENT_STATES, type DocumentState, type MemberDocument } from "@/lib/account/model";
import { removeDocument, saveDocument } from "@/server/actions/admin";
import { useDrafts } from "./drafts";
import { keptListStyles, KeptRow, RowForm, Unsaved, useOpenRow } from "./rows";
import { TextBox, TextField, useNeeded } from "./TextField";
import { When } from "./When";
import { documentStands, keeper } from "./words";

const NAME = 120;
const NOTE = 300;

/** What the team writes down about a paper. */
type Paper = Pick<MemberDocument, "name" | "heldBy" | "state" | "note">;

/** One that is not on the list yet, and the id its draft goes by. */
const BLANK: Paper = { name: "", heldBy: "", state: "draft", note: "" };
const NEW = "new";

function DocumentForm({
  row,
  label,
  submitLabel,
  callName,
  paper: { name, heldBy, state, note },
  busy,
  problem,
  aside,
  onChange,
  onSubmit,
  onLeave,
}: {
  row: string;
  label: string;
  submitLabel: string;
  callName: string;
  paper: Paper;
  busy: boolean;
  problem: Problem | null;
  aside?: ReactNode;
  onChange: (change: Partial<Paper>) => void;
  onSubmit: () => void;
  onLeave: () => void;
}) {
  const { missing, given } = useNeeded("Name the document.");
  const nameless = problem?.field === "name";

  return (
    <RowForm
      row={row}
      label={label}
      submitLabel={submitLabel}
      busy={busy}
      problem={nameless ? null : problem}
      aside={aside}
      onSubmit={() => {
        if (given(name)) onSubmit();
      }}
      onLeave={onLeave}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id={`${row}-name`}
          label="Name of the document"
          value={name}
          maxLength={NAME}
          readOnly={busy}
          problem={missing ?? (nameless ? problem : null)}
          onChange={(name) => onChange({ name })}
        />
        <TextField
          id={`${row}-held`}
          label="Who holds the original"
          hint={`As ${callName} will read it: “You”, “Your lawyer”, “Cryspar”.`}
          value={heldBy}
          maxLength={NAME}
          readOnly={busy}
          onChange={(heldBy) => onChange({ heldBy })}
        />
      </div>
      <SegmentedChoice<DocumentState>
        legend="Where it stands"
        showLegend
        options={DOCUMENT_STATES.map(({ id }) => ({ value: id, label: documentStands(id, callName) }))}
        value={state}
        held={busy}
        onChange={(state) => onChange({ state })}
      />
      <TextBox
        id={`${row}-note`}
        label={`A note ${callName} will read`}
        value={note}
        maxLength={NOTE}
        readOnly={busy}
        onChange={(note) => onChange({ note })}
      />
    </RowForm>
  );
}

/** The register of papers: what each one is, who holds it and where it stands. No files are kept here. */
export function Documents({
  memberId,
  callName,
  documents,
}: {
  memberId: string;
  callName: string;
  documents: MemberDocument[];
}) {
  const { open, show, close } = useOpenRow();
  const { notice, announce, clear } = useNotice();
  const drafts = useDrafts<Paper>(`admin-documents-${memberId}`);
  const prefix = useId();
  const rowOf = (id: string) => `${prefix}-${id}`;
  const opened = documents.find(({ id }) => rowOf(id) === open);
  const save = useAction(saveDocument, () => {
    drafts.forget(opened?.id ?? NEW);
    close();
    announce(`${opened ? "Saved" : "Added"}. ${callName} can see it now`);
  });
  const remove = useAction(removeDocument, () => {
    if (!opened) return;
    drafts.forget(opened.id);
    close(`${rowOf(NEW)}-open`);
    announce(`“${opened.name}” is off the list`);
  });
  const busy = save.pending || remove.pending;

  function start(row: string) {
    if (busy) return;
    clear();
    save.clear();
    remove.clear();
    show(row);
  }

  /** What every form needs, for a paper on the list and for a new one. */
  function form(id: string, paper: Paper) {
    return {
      row: rowOf(id),
      callName,
      paper: drafts.read(id, paper),
      busy,
      problem: save.problem ?? remove.problem,
      onChange: (change: Partial<Paper>) => drafts.change(id, paper, change),
      onLeave: () => {
        drafts.forget(id);
        close();
      },
    };
  }

  return (
    <>
      {documents.length > 0 ? (
        <ul className={keptListStyles}>
          {documents.map((document) => {
            const { id, name, heldBy, state, note, updatedAt } = document;
            if (document === opened) {
              return (
                <li key={id}>
                  <DocumentForm
                    {...form(id, document)}
                    label={name}
                    submitLabel="Save"
                    onSubmit={() => {
                      remove.clear();
                      save.run(memberId, drafts.toSend(id, document, save.problem), id);
                    }}
                    aside={
                      <ConfirmButton
                        label="Take it off the list"
                        question={`Take it off ${callName}’s list? The document itself stays with whoever holds it.`}
                        confirmLabel="Take it off"
                        keepLabel="Keep it"
                        onConfirm={() => {
                          save.clear();
                          remove.run(memberId, id);
                        }}
                      />
                    }
                  />
                </li>
              );
            }
            return (
              <KeptRow
                key={id}
                row={rowOf(id)}
                name={name}
                standing={documentStands(state, callName)}
                when={
                  <>
                    updated <When at={updatedAt} show="day" inSentence />
                  </>
                }
                unsaved={drafts.isChanged(id, document)}
                waits={busy}
                onOpen={() => start(rowOf(id))}
              >
                <p>{keeper(heldBy, callName)}</p>
                {note ? <p className="whitespace-pre-line">“{note}”</p> : null}
              </KeptRow>
            );
          })}
        </ul>
      ) : open === rowOf(NEW) ? null : (
        <p className="type-body text-fathom">
          Nothing is listed yet. Add the first paper when there is one: an agreement in draft, a will
          their lawyer holds.
        </p>
      )}
      {open === rowOf(NEW) ? (
        <DocumentForm
          {...form(NEW, BLANK)}
          label="A new document"
          submitLabel="Add it"
          onSubmit={() => save.run(memberId, drafts.read(NEW, BLANK))}
        />
      ) : (
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Button
            id={`${rowOf(NEW)}-open`}
            variant="quiet"
            size="sm"
            aria-disabled={busy || undefined}
            className="min-h-11 aria-disabled:cursor-progress"
            onClick={() => start(rowOf(NEW))}
          >
            Add a document
          </Button>
          {drafts.isChanged(NEW, BLANK) ? <Unsaved>Not added yet</Unsaved> : null}
        </div>
      )}
      <StatusMessage notice={notice} className="not-empty:mt-3 empty:min-h-0" />
    </>
  );
}
