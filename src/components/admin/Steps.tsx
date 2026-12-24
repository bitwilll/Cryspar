"use client";

import { useId } from "react";
import { type Problem, useAction } from "@/components/portal/actions";
import { SegmentedChoice, StatusMessage, useNotice } from "@/components/portal/controls";
import { type Milestone, MILESTONE_STATES, type MilestoneState } from "@/lib/account/model";
import { updateMilestone } from "@/server/actions/admin";
import { useDrafts } from "./drafts";
import { keptListStyles, KeptRow, RowForm, StepLight, useOpenRow } from "./rows";
import { TextBox } from "./TextField";
import { When } from "./When";

const NOTE = 300;

/** What the team decides about a step. */
type Decided = Pick<Milestone, "state" | "note">;

function StepForm({
  row,
  callName,
  label,
  decided: { state, note },
  busy,
  problem,
  onChange,
  onSubmit,
  onLeave,
}: {
  row: string;
  callName: string;
  label: string;
  decided: Decided;
  busy: boolean;
  problem: Problem | null;
  onChange: (change: Partial<Decided>) => void;
  onSubmit: () => void;
  onLeave: () => void;
}) {
  return (
    <RowForm row={row} label={label} busy={busy} problem={problem} onSubmit={onSubmit} onLeave={onLeave}>
      <p className="type-h4">{label}</p>
      <SegmentedChoice<MilestoneState>
        legend="How far it is"
        showLegend
        options={MILESTONE_STATES.map(({ id, label }) => ({ value: id, label }))}
        value={state}
        held={busy}
        onChange={(state) => onChange({ state })}
      />
      <TextBox
        id={`${row}-note`}
        label={`A note ${callName} will read`}
        hint="It stands under the step in their portal. Leave it empty for no note."
        value={note}
        maxLength={NOTE}
        readOnly={busy}
        onChange={(note) => onChange({ note })}
      />
    </RowForm>
  );
}

/** The steps Cryspar and the member take together. The team says how far each one is. */
export function Steps({
  memberId,
  callName,
  milestones,
}: {
  memberId: string;
  callName: string;
  milestones: Milestone[];
}) {
  const { open, show, close } = useOpenRow();
  const { notice, announce, clear } = useNotice();
  const drafts = useDrafts<Decided>(`admin-steps-${memberId}`);
  const prefix = useId();
  const rowOf = ({ id }: Milestone) => `${prefix}-${id}`;
  const opened = milestones.find((step) => rowOf(step) === open);
  const save = useAction(updateMilestone, () => {
    if (opened) drafts.forget(opened.id);
    close();
    announce(`Saved. ${callName} can see it now`);
  });

  return (
    <>
      <ul className={keptListStyles}>
        {milestones.map((step) => {
          const { id, label, state, note, updatedAt } = step;
          const row = rowOf(step);
          if (step === opened) {
            return (
              <li key={id}>
                <StepForm
                  row={row}
                  callName={callName}
                  label={label}
                  decided={drafts.read(id, step)}
                  busy={save.pending}
                  problem={save.problem}
                  onChange={(change) => drafts.change(id, step, change)}
                  onSubmit={() => save.run(memberId, { id, ...drafts.toSend(id, step, save.problem) })}
                  onLeave={() => {
                    drafts.forget(id);
                    close();
                  }}
                />
              </li>
            );
          }
          return (
            <KeptRow
              key={id}
              row={row}
              name={label}
              light={<StepLight state={state} className="mt-2" />}
              standing={MILESTONE_STATES.find((choice) => choice.id === state)?.label ?? state}
              when={state !== "todo" && updatedAt ? <When at={updatedAt} show="day" inSentence /> : null}
              unsaved={drafts.isChanged(id, step)}
              waits={save.pending}
              onOpen={() => {
                clear();
                save.clear();
                show(row);
              }}
            >
              {note ? <p className="whitespace-pre-line">“{note}”</p> : null}
            </KeptRow>
          );
        })}
      </ul>
      <StatusMessage notice={notice} className="not-empty:mt-5 empty:min-h-0" />
    </>
  );
}
