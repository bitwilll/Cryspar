"use client";

import { useId, useState } from "react";
import { flushSync } from "react-dom";
import { ProblemMessage, useAction } from "@/components/portal/actions";
import {
  ActionButton,
  ConfirmButton,
  inputStyles,
  moveFocus,
  SegmentedChoice,
  StatusMessage,
  useNotice,
  useOnHide,
} from "@/components/portal/controls";
import { PageHeader } from "@/components/portal/primitives";
import { Button } from "@/components/ui";
import { loadAfresh } from "@/lib/account/load";
import type { Role } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { asSentence } from "@/lib/format";
import { changeRole, createInvite, revokeInvite } from "@/server/actions/admin";
import type { Invite, TeamMember } from "@/server/core/admin";
import { Part } from "./Part";
import { RowForm, useOpenRow } from "./rows";
import { TextField, useNeeded } from "./TextField";
import { When } from "./When";
import { countOf, inARow, opening, ROLES } from "./words";

/* ───────────── Who is on the team ───────────── */

const CHOICES: Role[] = ["owner", "admin", "member"];

function RoleForm({
  row,
  person,
  self,
  onDone,
  onLeave,
}: {
  row: string;
  person: TeamMember;
  self: boolean;
  onDone: (role: Role) => void;
  onLeave: () => void;
}) {
  const [role, setRole] = useState<Role>(person.role);
  const { run, pending, problem } = useAction(changeRole, () => onDone(role));
  return (
    <RowForm
      row={row}
      label={`What ${person.name} may do`}
      busy={pending}
      problem={problem}
      onLeave={onLeave}
      onSubmit={() => (role === person.role ? onLeave() : run(person.id, role))}
    >
      <p className="type-h4 wrap-anywhere">What {self ? "you" : person.name} may do</p>
      <div>
        <SegmentedChoice<Role>
          legend="Role"
          options={CHOICES.map((id) => ({ value: id, label: ROLES[id].label }))}
          value={role}
          onChange={setRole}
        />
        <p className="type-small mt-3 max-w-[36rem] text-fathom">
          {self && role === "member" ? "You keep your own account, and see nothing here anymore." : ROLES[role].may}{" "}
          {role === person.role
            ? null
            : self
              ? "You cannot change this back yourself."
              : `${person.name} has to sign in again.`}
          {role !== person.role && person.role === "owner"
            ? ` Invitations ${self ? "you have" : "they have"} sent stop working.`
            : null}
        </p>
      </div>
    </RowForm>
  );
}

function People({ team, viewerId, owner }: { team: TeamMember[]; viewerId: string; owner: boolean }) {
  const { open, show, close } = useOpenRow();
  const { notice, announce, clear } = useNotice();
  const prefix = useId();
  const owners = team.filter(({ role }) => role === "owner");
  return (
    <>
      <ul className="@container -my-3.5 divide-y divide-abyss/10">
        {team.map((person) => {
          const row = `${prefix}-${person.id}`;
          const self = person.id === viewerId;
          const last = person.role === "owner" && owners.length === 1;
          if (open === row) {
            return (
              <li key={person.id}>
                <RoleForm
                  row={row}
                  person={person}
                  self={self}
                  onLeave={() => close()}
                  onDone={(role) => {
                    // Whoever leaves the team has nothing left to see here.
                    if (self && role === "member") return loadAfresh("/portal");
                    close(role === "member" || self ? "people-title" : undefined);
                    announce(
                      role === "member"
                        ? `${person.name} is off the team`
                        : `${self ? "You are" : `${person.name} is`} now ${role === "owner" ? "an owner" : "an admin"}`,
                    );
                  }}
                />
              </li>
            );
          }
          return (
            <li
              key={person.id}
              className={cn(
                "grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 py-3.5",
                owner ? "@xl:grid-cols-[minmax(0,1fr)_10rem_7rem]" : "@xl:grid-cols-[minmax(0,1fr)_10rem]",
              )}
            >
              <div className="min-w-0">
                <p className="font-medium text-abyss wrap-anywhere">
                  {person.name}
                  {self ? <span className="font-normal text-fathom"> (you)</span> : null}
                </p>
                <p className="type-small text-fathom wrap-anywhere">{person.email}</p>
              </div>
              <p className="type-small text-fathom @max-xl:col-start-1 @max-xl:mt-0.5">
                <span className="text-abyss @xl:block">{ROLES[person.role].label}</span>
                <span className="@xl:hidden">, seen </span>
                <span className="@max-xl:hidden">Seen </span>
                <When at={person.lastSeenAt} show="day" inSentence="on" />
              </p>
              {owner && !last ? (
                <div className="text-right @max-xl:col-start-2 @max-xl:row-span-2 @max-xl:row-start-1">
                  <Button
                    id={`${row}-open`}
                    variant="quiet"
                    size="sm"
                    className="min-h-11 lg:min-h-9"
                    onClick={() => {
                      clear();
                      show(row);
                    }}
                  >
                    Change<span className="sr-only"> the role of {person.name}</span>
                  </Button>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      <StatusMessage notice={notice} className="not-empty:mt-6 empty:min-h-0" />
    </>
  );
}

/* ───────────── Inviting someone ───────────── */

type Made = { label: string; role: "admin" | "owner"; link: string };

function Invitation({ made, onDone }: { made: Made; onDone: () => void }) {
  const [copied, setCopied] = useState(false);
  const id = useId();

  async function copy() {
    const field = document.getElementById(id) as HTMLInputElement;
    try {
      await navigator.clipboard.writeText(made.link);
      setCopied(true);
    } catch {
      // The browser would not allow it, so the link is selected for copying by hand.
      field.focus();
      field.select();
    }
  }

  return (
    <section aria-labelledby={`${id}-title`} className="glass rounded-[1.25rem] p-5 sm:p-6">
      <h3 id={`${id}-title`} className="type-h4 wrap-anywhere">
        The invitation for {made.label}
      </h3>
      <p className="type-small mt-1.5 max-w-[36rem] text-fathom">
        Copy the link now: it is shown only this once. Whoever opens it joins as{" "}
        {made.role === "owner" ? "an owner" : "an admin"}, so send it where only they will read it.
      </p>
      <div className="mt-5 flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-[18rem]">
          <label htmlFor={id} className="type-label mb-1.5 block text-abyss">
            The link
          </label>
          <input
            id={id}
            readOnly
            value={made.link}
            onFocus={(event) => event.currentTarget.select()}
            className={inputStyles}
          />
        </div>
        <Button id="copy-link" className="h-12" onClick={copy}>
          {copied ? "Copy again" : "Copy the link"}
        </Button>
        <Button variant="quiet" className="h-12" onClick={onDone}>
          I have sent it
        </Button>
      </div>
      <p role="status" className="type-small text-tide-deep not-empty:mt-3">
        {copied ? "Copied. Paste it into a message to them." : null}
      </p>
    </section>
  );
}

function InviteForm({ onMade }: { onMade: (made: Made) => void }) {
  const [label, setLabel] = useState("");
  const [role, setRole] = useState<Made["role"]>("admin");
  const id = useId();
  const { missing, given } = useNeeded("Say who the invitation is for.");
  const { run, pending, problem } = useAction(createInvite, ({ link }) => {
    onMade({ label: label.trim(), role, link });
    setLabel("");
    setRole("admin");
  });
  const nameless = problem?.field === "label";
  return (
    <form
      method="dialog"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (given(label)) run({ label, role });
      }}
      className="grid max-w-[34rem] gap-5"
    >
      <TextField
        id={id}
        label="Who it is for"
        hint="Their name, to tell one invitation from another."
        value={label}
        maxLength={80}
        problem={missing ?? (nameless ? problem : null)}
        onChange={setLabel}
      />
      <div>
        <SegmentedChoice<Made["role"]>
          legend="They join as"
          showLegend
          options={[
            { value: "admin", label: ROLES.admin.label },
            { value: "owner", label: ROLES.owner.label },
          ]}
          value={role}
          onChange={setRole}
        />
        <p className="type-small mt-2.5 text-fathom">{ROLES[role].may}</p>
      </div>
      <div>
        <ActionButton type="submit" busy={pending} busyLabel="Making the link">
          Make an invitation link
        </ActionButton>
        <ProblemMessage problem={nameless ? null : problem} className="mt-3" />
      </div>
    </form>
  );
}

function Invited({ invite, onRevoked }: { invite: Invite; onRevoked: (from: Element | null) => void }) {
  const { label, role, expiresAt } = invite;
  const { run, pending, problem } = useAction(revokeInvite, (_, from) => onRevoked(from));
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3.5">
      <div className="min-w-0 flex-1 basis-48">
        <p className="font-medium wrap-anywhere text-abyss">{label}</p>
        <p className="type-small text-fathom">
          Joins as {role === "owner" ? "an owner" : "an admin"}, until{" "}
          <When at={expiresAt} show="day" inSentence />
        </p>
      </div>
      <ConfirmButton
        label="Take back"
        context={`the invitation for ${label}`}
        question={`Take back the invitation for ${label}? The link stops working.`}
        confirmLabel="Take it back"
        keepLabel="Keep it"
        busy={pending}
        busyLabel="Taking it back"
        onConfirm={() => run(invite.id)}
      />
      <ProblemMessage problem={problem} className="basis-full" />
    </li>
  );
}

function Waiting({ invites, onRevoked }: { invites: Invite[]; onRevoked: (invite: Invite) => void }) {
  const { notice, announce } = useNotice();
  return (
    <>
      {invites.length === 0 ? (
        <p className="type-body text-fathom">No invitation is waiting.</p>
      ) : (
        <ul className="-my-3.5 divide-y divide-abyss/10">
          {invites.map((invite) => (
            <Invited
              key={invite.id}
              invite={invite}
              onRevoked={(from) => {
                onRevoked(invite);
                announce(`The invitation for ${invite.label} no longer works`);
                moveFocus(document.getElementById("invitations-title"), { from });
              }}
            />
          ))}
        </ul>
      )}
      <StatusMessage notice={notice} className="not-empty:mt-6 empty:min-h-0" />
    </>
  );
}

/* ───────────── The page ───────────── */

/**
 * Who can open this portal. Owners change that here; admins see who is on the
 * team, and whom to ask.
 */
export function Team({
  team,
  invites,
  viewerId,
}: {
  team: TeamMember[];
  invites: Invite[];
  viewerId: string;
}) {
  const owner = team.find(({ id }) => id === viewerId)?.role === "owner";
  const owners = team.filter(({ role }) => role === "owner");
  const [made, setMade] = useState<Made | null>(null);
  useOnHide(() => setMade(null));

  return (
    <>
      <PageHeader title="The team">
        {`${opening(countOf(team.length, "person", "people"))} can open this portal.`}
      </PageHeader>

      <Part
        id="people"
        title="People"
        note={
          owner
            ? owners.length === 1
              ? "There is always at least one owner. To hand over, make someone else an owner first; then you can change your own role."
              : "There is always at least one owner. To step down, change your own role."
            : `Owners decide who is on the team. ${asSentence(`If someone should join or leave, ask ${inARow(owners.map(({ name }) => name), "or")}`)}`
        }
      >
        <People team={team} viewerId={viewerId} owner={owner} />
      </Part>

      {owner ? (
        <>
          <Part
            id="invite"
            title="Invite someone"
            note="You get a link that works once and for three days, and you send it yourself: Cryspar sends no email about it."
          >
            {made ? (
              <Invitation
                made={made}
                onDone={() => {
                  flushSync(() => setMade(null));
                  document.getElementById("invite-title")?.focus();
                }}
              />
            ) : (
              <InviteForm
                onMade={(invitation) => {
                  flushSync(() => setMade(invitation));
                  moveFocus(document.getElementById("copy-link"));
                }}
              />
            )}
          </Part>

          <Part id="invitations" title="Invitations">
            <Waiting
              invites={invites}
              onRevoked={({ id, label }) => {
                // The latest stand first, so the first one with this name is the one whose link still shows.
                if (label === made?.label && invites.find((invite) => invite.label === label)?.id === id) {
                  flushSync(() => setMade(null));
                }
              }}
            />
          </Part>
        </>
      ) : null}
    </>
  );
}
