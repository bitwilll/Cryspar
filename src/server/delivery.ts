import "server-only";
import { consultationChannels, type EmailChannel } from "@/lib/consultation";
import {
  type EmailContent,
  memberMessageNotice,
  replyNotice,
  requestAcknowledgement,
  requestNotification,
} from "@/lib/email";
import { inboxOf } from "@/lib/input";
import type { ConsultationRequest } from "./core/consultations";
import { allow } from "./core/limits";
import { database } from "./database";

/**
 * Delivers consultation requests and notices to the team, by email (through
 * Resend), to a webhook, or both, as configured in src/lib/consultation.ts.
 * What a visitor typed is never written to a log.
 */

/** A failure described here, so its message is safe to log. */
class DeliveryError extends Error {}

/** A chat tool may read markup in the summary, so neutralize it. */
function escapeMarkup(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * What to log about a failure: the reason only, never the request. Messages
 * are printed only for errors raised here. An error thrown by fetch can quote
 * a header value or a URL, so only its name and code are kept.
 */
export function describe(failure: unknown): string {
  if (failure instanceof DeliveryError) return failure.message;
  if (!(failure instanceof Error)) return "unknown error";
  const cause: unknown = failure.cause;
  const code =
    typeof cause === "object" && cause !== null && "code" in cause && typeof cause.code === "string"
      ? ` ${cause.code.slice(0, 40)}`
      : "";
  return `${failure.name}${code}`;
}

/**
 * A provider's error message can quote the request back, so it is never
 * logged. The two causes an operator most needs to tell apart are recognized
 * and replaced with fixed wording.
 */
function hint(message: unknown): string {
  if (typeof message !== "string") return "";
  if (/testing emails/i.test(message)) {
    return ": the test sender can only deliver to the Resend account's own address";
  }
  if (/not verified/i.test(message)) return ": the sender's domain is not verified in Resend";
  return "";
}

/** One email through Resend. Throws a DeliveryError that is safe to log. */
async function deliver(
  channel: EmailChannel,
  message: EmailContent & { to: string[]; replyTo?: string },
): Promise<void> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${channel.apiKey}`,
      "content-type": "application/json",
      // Resend rejects requests that arrive without a User-Agent.
      "user-agent": "cryspar-website/1.0",
    },
    body: JSON.stringify({
      from: channel.from,
      to: message.to,
      reply_to: message.replyTo,
      subject: message.subject,
      html: message.html,
      text: message.text,
    }),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    const detail: { name?: unknown; message?: unknown } | null = await response
      .json()
      .catch(() => null);
    const code =
      typeof detail?.name === "string" && /^[a-z_]{1,40}$/.test(detail.name) ? detail.name : "error";
    throw new DeliveryError(`status ${response.status} ${code}${hint(detail?.message)}`);
  }
}

/**
 * The request, to Cryspar's inbox, with the visitor's address as Reply-To.
 * Once that is accepted, and only if Cryspar has a sender of its own, the
 * visitor is sent an acknowledgement, at most one a day: the address may be
 * somebody else's, and nobody should be able to fill a stranger's inbox. They
 * are counted in the database, so without one none is sent. That second email
 * is a courtesy: if it fails, the request has still arrived, so the failure
 * is logged and no more.
 */
async function sendEmail(channel: EmailChannel, request: ConsultationRequest): Promise<void> {
  await deliver(channel, { ...requestNotification(request), to: channel.to, replyTo: request.email });

  if (!channel.ownSender) return;
  try {
    const db = await database();
    if (!db || !(await allow(db, "acknowledgement", inboxOf(request.email)))) return;
    await deliver(channel, { ...requestAcknowledgement(), to: [request.email], replyTo: channel.to[0] });
  } catch (failure) {
    console.error(`Consultation acknowledgement was not sent (${describe(failure)})`);
  }
}

/** A JSON POST. `text` is a one-message summary for chat tools that read markup. */
async function sendWebhook(url: string, request: ConsultationRequest): Promise<void> {
  const summary = [
    `New consultation request from ${escapeMarkup(request.name)} (${escapeMarkup(request.email)})`,
    `Membership: ${request.interest}`,
    request.country ? `Country: ${escapeMarkup(request.country)}` : null,
    request.phone ? `Phone: ${escapeMarkup(request.phone)}` : null,
    request.message ? `Message: ${escapeMarkup(request.message)}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ type: "consultation_request", ...request, text: summary }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new DeliveryError(`status ${response.status}`);
}

/**
 * Sends a request by every configured channel. Returns how many accepted it.
 * For email that means the provider took the message, not that it has reached
 * the inbox.
 */
export async function deliverConsultation(request: ConsultationRequest): Promise<number> {
  const { email, webhook } = consultationChannels();
  const attempts: Array<{ channel: string; run: Promise<void> }> = [];
  if (email) attempts.push({ channel: "email", run: sendEmail(email, request) });
  if (webhook) attempts.push({ channel: "webhook", run: sendWebhook(webhook, request) });

  const results = await Promise.allSettled(attempts.map((attempt) => attempt.run));
  let delivered = 0;
  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      delivered += 1;
      return;
    }
    console.error(
      `Consultation request was not delivered by ${attempts[index].channel} (${describe(result.reason)})`,
    );
  });
  return delivered;
}

/** Tells the team that a member wrote. The message itself stays in the portal. */
export async function announceMessage(memberId: string, reference: string): Promise<void> {
  const { email } = consultationChannels();
  if (!email) return;
  try {
    await deliver(email, { ...memberMessageNotice(memberId, reference), to: email.to });
  } catch (failure) {
    console.error(`Message notice was not sent (${describe(failure)})`);
  }
}

/** Whether a member can be told by email that the team replied. The admin portal says so where it writes to them. */
export function canTellMembers(): boolean {
  return Boolean(consultationChannels().email?.ownSender);
}

/**
 * Tells a member that the team replied. Only with a sender of Cryspar's own:
 * the test sender reaches nobody else. Without one, the reply waits in the
 * portal.
 */
export async function announceReply(address: string): Promise<void> {
  const { email } = consultationChannels();
  if (!email?.ownSender) return;
  try {
    await deliver(email, { ...replyNotice(), to: [address], replyTo: email.to[0] });
  } catch (failure) {
    console.error(`Reply notice was not sent (${describe(failure)})`);
  }
}
