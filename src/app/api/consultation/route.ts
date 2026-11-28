import { NextResponse } from "next/server";

/**
 * Receives a consultation request and forwards it to the address configured in
 * CONSULTATION_WEBHOOK_URL (any endpoint that accepts a JSON POST: a CRM, an
 * automation tool, a chat channel webhook). Nothing is stored here, and what
 * the visitor typed is never written to a log. Until the variable is set, the
 * route answers 503 and the form tells the visitor plainly that nothing was
 * sent.
 */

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
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (typeof parsed !== "object" || parsed === null) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  // A field people never see. If it is filled, a script sent this.
  if (line(body.hp_ref, 200)) return NextResponse.json({ ok: true });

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

  const webhook = process.env.CONSULTATION_WEBHOOK_URL;
  if (!webhook) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const tier = INTERESTS.has(interest) && interest ? interest : "not sure yet";
  const summary = [
    `New consultation request from ${escapeMarkup(name)} (${escapeMarkup(email)})`,
    `Membership: ${tier}`,
    country ? `Country: ${escapeMarkup(country)}` : null,
    phone ? `Phone: ${escapeMarkup(phone)}` : null,
    message ? `Message: ${escapeMarkup(message)}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        type: "consultation_request",
        receivedAt: new Date().toISOString(),
        name,
        email,
        phone,
        country,
        interest: tier,
        message,
        text: summary,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`status ${response.status}`);
  } catch (error) {
    // The reason only, never the request: no personal data reaches the logs.
    const reason = error instanceof Error ? `${error.name}: ${error.message}` : "unknown error";
    console.error(`Consultation request was not delivered (${reason})`);
    return NextResponse.json({ error: "delivery_failed" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
