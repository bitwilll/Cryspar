"use server";

import { refresh, updateTag } from "next/cache";
import { after } from "next/server";
import type { Result, Role } from "@/lib/account/model";
import { isId, line } from "@/lib/input";
import * as admin from "../core/admin";
import { markThreadRead } from "../core/member";
import { sameSecret } from "../core/secrets";
import { decideVoice as recordDecision } from "../core/voices";
import { announceReply } from "../delivery";
import { adminSetupCode } from "../env";
import { currentSite } from "../viewer";
import { VOICES_TAG } from "../voices";
import { asMember, asTeam, GONE, limit, ok, refuse } from "./run";

/**
 * What Cryspar's team can change. Every change is written to the activity
 * log. Letters are not among them: no action here reads or returns one.
 */

/* ───────────── Joining the team ───────────── */

/** Makes the signed-in person the first owner, with the code from ADMIN_SETUP_CODE. Works once. */
export async function claimOwnership(code: string): Promise<Result> {
  return asMember(
    async ({ db, viewer }) => {
      await limit(db, "setup");
      const expected = adminSetupCode();
      const typed = line(code, 200);
      if (!expected || !typed || !sameSecret(typed, expected)) {
        return { ok: false, error: "That is not the setup code.", field: "code", code: "invalid" };
      }
      if (!(await admin.claimOwnership(db, viewer))) return refuse("This site already has an owner.");
      updateTag(VOICES_TAG);
      return ok();
    },
    { fresh: true },
  );
}

export async function acceptInvite(token: string): Promise<Result> {
  return asMember(
    async ({ db, viewer }) => {
      await limit(db, "setup");
      const role = await admin.acceptInvite(db, viewer, line(token, 100));
      if (!role) return refuse("This invitation has been used or has expired. Ask for a new one.");
      // The public site shows the words of members, never of the team.
      updateTag(VOICES_TAG);
      return ok();
    },
    { fresh: true },
  );
}

/** Returns the invitation's address. It is shown once: only a hash of it is kept. */
export async function createInvite(input: {
  label: string;
  role: "admin" | "owner";
}): Promise<Result<{ link: string }>> {
  return asTeam(
    async ({ db, viewer }) => {
      const token = await admin.createInvite(db, viewer, input);
      refresh();
      return ok({ link: `${(await currentSite()).origin}/invite/${token}` });
    },
    { owner: true, fresh: true },
  );
}

export async function revokeInvite(id: string): Promise<Result> {
  return asTeam(
    async ({ db, viewer }) => {
      if (!isId(id) || !(await admin.revokeInvite(db, viewer, id))) return GONE;
      refresh();
      return ok();
    },
    { owner: true },
  );
}

export async function changeRole(userId: string, role: Role): Promise<Result> {
  return asTeam(
    async ({ db, viewer }) => {
      if (!isId(userId) || !["member", "admin", "owner"].includes(role)) return GONE;
      const outcome = await admin.setRole(db, viewer, userId, role);
      if (outcome === "not-found") return GONE;
      if (outcome === "last-owner") {
        return refuse("There has to be an owner. Make someone else an owner first.");
      }
      updateTag(VOICES_TAG);
      refresh();
      return ok();
    },
    { owner: true, fresh: true },
  );
}

/* ───────────── Consultations ───────────── */

/** Only what changed is sent, here and below, so nobody saves over a colleague's words unseen. */
export async function updateConsultation(
  id: string,
  input: { state?: string; note?: string; noteFrom?: string },
): Promise<Result> {
  return asTeam(async ({ db, viewer }) => {
    if (!isId(id) || !(await admin.saveConsultation(db, viewer, id, input))) return GONE;
    refresh();
    return ok();
  });
}

/** Deletes a request for good. There is no way back. */
export async function removeConsultation(id: string): Promise<Result> {
  return asTeam(
    async ({ db, viewer }) => {
      if (!isId(id) || !(await admin.removeConsultation(db, viewer, id))) return GONE;
      refresh();
      return ok();
    },
    { fresh: true },
  );
}

/* ───────────── Members ───────────── */

/** Looks through every account, not only the newest that the list holds. An action, so that no name ends up in an address. */
export async function findMembers(search: string, stage: string | null): Promise<Result<admin.MemberRow[]>> {
  return asTeam(async ({ db }) => ok(await admin.listMembers(db, { search, stage: stage ?? undefined })));
}

export async function changeStage(memberId: string, stage: string): Promise<Result> {
  return asTeam(async ({ db, viewer }) => {
    if (!isId(memberId) || !(await admin.setStage(db, viewer, memberId, stage))) return GONE;
    // The public site says "member" beside someone's words only while they are one.
    updateTag(VOICES_TAG);
    refresh();
    return ok();
  });
}

/** Closes an account because its owner asked. `reference` is typed out to confirm. */
export async function closeMember(memberId: string, reference: string): Promise<Result> {
  return asTeam(
    async ({ db, viewer }) => {
      if (!isId(memberId)) return GONE;
      const outcome = await admin.closeMember(db, viewer, memberId, reference);
      if (outcome === "not-found") return GONE;
      if (outcome === "mismatch") {
        return { ok: false, error: "That is not this member’s reference.", field: "reference", code: "invalid" };
      }
      if (outcome === "on-team") return refuse("They are on the team. Take them off the team first.");
      updateTag(VOICES_TAG);
      return ok();
    },
    { owner: true, fresh: true },
  );
}

export async function updateMilestone(
  memberId: string,
  input: { id: string; state?: string; note?: string; noteFrom?: string },
): Promise<Result> {
  return asTeam(async ({ db, viewer }) => {
    if (!isId(memberId) || !(await admin.setMilestone(db, viewer, memberId, input))) return GONE;
    refresh();
    return ok();
  });
}

export async function saveDocument(
  memberId: string,
  input: { name?: string; heldBy?: string; state?: string; note?: string; noteFrom?: string },
  id?: string,
): Promise<Result> {
  return asTeam(async ({ db, viewer }) => {
    if (!isId(memberId) || (id !== undefined && !isId(id))) return GONE;
    if (!(await admin.saveDocument(db, viewer, memberId, input, id ?? null))) return GONE;
    refresh();
    return ok();
  });
}

export async function removeDocument(memberId: string, id: string): Promise<Result> {
  return asTeam(async ({ db, viewer }) => {
    if (!isId(memberId) || !isId(id)) return GONE;
    if (!(await admin.removeDocument(db, viewer, memberId, id))) return GONE;
    refresh();
    return ok();
  });
}

/* ───────────── Messages ───────────── */

/** `upTo` is the last message that was on screen: what arrived since still waits for an answer. */
export async function replyToMember(memberId: string, body: string, upTo?: string): Promise<Result> {
  return asTeam(async ({ db, viewer }) => {
    const sent = isId(memberId) ? await admin.replyToMember(db, viewer, memberId, body) : null;
    if (!sent) return GONE;
    if (isId(upTo)) await markThreadRead(db, memberId, "team", upTo);
    if (sent.first) after(() => announceReply(sent.email));
    refresh();
    return ok();
  });
}

export async function markMemberThreadRead(memberId: string, upTo: string): Promise<Result> {
  return asTeam(async ({ db, viewer }) => {
    if (!isId(memberId) || !isId(upTo)) return GONE;
    if (!(await admin.markAnswered(db, viewer, memberId, upTo))) return GONE;
    refresh();
    return ok();
  });
}

/* ───────────── Voices ───────────── */

/** Publishes or declines a member's own words. There is no way to edit them. */
export async function decideVoice(
  id: string,
  decision: "published" | "declined",
): Promise<Result> {
  return asTeam(async ({ db, viewer }) => {
    if (!isId(id) || (decision !== "published" && decision !== "declined")) return GONE;
    const outcome = await recordDecision(db, id, decision);
    if (outcome === "not-found") return GONE;
    if (outcome === "by-team") {
      return refuse("They are on the team, so their words cannot go on the public site.");
    }
    await admin.record(db, viewer, `voice.${outcome.done}`, outcome.reference);
    updateTag(VOICES_TAG);
    refresh();
    return ok();
  });
}
