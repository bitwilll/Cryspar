import { NextResponse } from "next/server";
import { consultationChannels, type EmailChannel } from "@/lib/consultation";

/**
 * Receives a consultation request and delivers it by email (through Resend),
 * to a webhook, or both, as configured in src/lib/consultation.ts. Nothing is
 * stored here, and what the visitor typed is never written to a log. Until a
 * channel is configured, the route answers 503 and the form tells the visitor
 * plainly that nothing was sent.
 *
 * The route has no rate limit of its own (an in-memory counter would be per
 * server instance). A Vercel Firewall rule on POST /api/consultation does that
 * job; see the README.
 */

/** A failure this route describes itself, so its message is safe to log. */
class DeliveryError extends Error {}

const INTERESTS = new Set(["", "horizon", "meridian", "continuum"]);
const EMAIL = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/;

/** A single-line value: control characters and line breaks become spaces. */
function line(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

/** Free text: line breaks are kept, other control characters are removed. */
function paragraph(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
}

/** The summary may be shown by a chat tool that reads markup, so neutralize it. */
function escapeMarkup(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function POST(request: Request) {
  // Only this site's own form may post here. A browser cannot send JSON across
  // origins without a preflight, and this route answers none.
  const mediaType = (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  const fetchSite = request.headers.get("sec-fetch-site");
  if (mediaType !== "application/json" || (fetchSite !== null && fetchSite !== "same-origin")) {
    return NextResponse.json({ error: "invalid" }, { status: 415 });
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (typeof parsed !== "object" || parsed === null) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  // A field people never see, usually filled by a script. It is refused rather
  // than quietly accepted, because a form-filling extension can fill it for a
  // real visitor, who must not be told the request was sent.
  if (line(body.hp_ref, 200)) return NextResponse.json({ error: "hidden_field" }, { status: 422 });

  const name = line(body.name, 120);
  const email = line(body.email, 200);
  const phone = line(body.phone, 40);
  const country = line(body.country, 80);
  const message = paragraph(body.message, 4000);
  const interest = line(body.interest, 20);

  if (name.length < 2) return NextResponse.json({ error: "name" }, { status: 422 });
  if (!EMAIL.test(email)) return NextResponse.json({ error: "email" }, { status: 422 });
  if (body.consent !== "on" && body.consent !== true) {
    return NextResponse.json({ error: "consent" }, { status: 422 });
  }

  const { email: emailChannel, webhook } = consultationChannels();
  if (!emailChannel && !webhook) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const tier = INTERESTS.has(interest) && interest ? interest : "not sure yet";
  const details: ConsultationRequest = {
    receivedAt: new Date().toISOString(),
    name,
    email,
    phone,
    country,
    interest: tier,
    message,
  };

  const attempts: Array<{ channel: string; run: Promise<void> }> = [];
  if (emailChannel) attempts.push({ channel: "email", run: sendEmail(emailChannel, details) });
  if (webhook) attempts.push({ channel: "webhook", run: sendWebhook(webhook, details) });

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

  // One channel accepting it is enough. For email this means the provider
  // accepted the message, not that it has reached the inbox.
  if (delivered === 0) return NextResponse.json({ error: "delivery_failed" }, { status: 502 });
  return NextResponse.json({ ok: true });
}

type ConsultationRequest = {
  receivedAt: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  interest: string;
  message: string;
};

/**
 * What to log about a failure: the reason only, never the request. Messages
 * are printed only for errors this route raised itself. An error thrown by
 * fetch can quote a header value or a URL, so only its name and code are kept.
 */
function describe(failure: unknown): string {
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

/**
 * A plain-text email whose Reply-To is the address the visitor typed. Every
 * line of the visitor's message is quoted, so it cannot pass for part of the
 * template.
 */
async function sendEmail(channel: EmailChannel, request: ConsultationRequest): Promise<void> {
  const quoted = request.message
    .split(/\r\n|[\r\n\u0085\u2028\u2029]/)
    .map((row) => `> ${row}`)
    .join("\n");

  const text = [
    "A consultation request was sent from the Cryspar website.",
    "Everything below was typed by a visitor. Neither the name nor the email address has been verified.",
    "",
    `Name: ${request.name}`,
    `Email: ${request.email}`,
    request.phone ? `Phone: ${request.phone}` : null,
    request.country ? `Country: ${request.country}` : null,
    `Membership: ${request.interest}`,
    `Received: ${request.receivedAt}`,
    "",
    request.message ? `Message, as typed by the visitor:\n${quoted}` : "No message was included.",
    "",
    `Replying to this email should address your reply to ${request.email}. Check the recipient before you send.`,
  ]
    .filter((part) => part !== null)
    .join("\n");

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
      to: channel.to,
      reply_to: request.email,
      subject: `Consultation request from ${request.name}`,
      text,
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
