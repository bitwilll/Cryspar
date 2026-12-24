import { NextResponse } from "next/server";
import { consultationEnabled } from "@/lib/consultation";
import { isRecord, line } from "@/lib/input";
import {
  cleanConsultation,
  type ConsultationRequest,
  storeConsultation,
} from "@/server/core/consultations";
import { allow } from "@/server/core/limits";
import { InputError } from "@/server/core/member";
import { database } from "@/server/database";
import { deliverConsultation, describe } from "@/server/delivery";
import { clientAddress, getViewer } from "@/server/viewer";

/**
 * Receives a consultation request from the public form. It is kept for the
 * admin portal when this deployment has a database, and delivered to
 * Cryspar's inbox or webhook when one is configured (src/lib/consultation.ts).
 * Either is enough. With neither, the route answers 503 and the form tells
 * the visitor plainly that nothing was sent.
 */
export async function POST(request: Request) {
  // Only this site's own form may post here. A browser cannot send JSON across
  // origins without a preflight, and this route answers none.
  const mediaType = (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  const fetchSite = request.headers.get("sec-fetch-site");
  if (mediaType !== "application/json" || (fetchSite !== null && fetchSite !== "same-origin")) {
    return NextResponse.json({ error: "invalid" }, { status: 415 });
  }

  const body: unknown = await request.json().catch(() => null);
  if (!isRecord(body)) return NextResponse.json({ error: "invalid" }, { status: 400 });

  // A field people never see, usually filled by a script. It is refused rather
  // than quietly accepted, because a form-filling extension can fill it for a
  // real visitor, who must not be told the request was sent.
  if (line(body.hp_ref, 200)) return NextResponse.json({ error: "hidden_field" }, { status: 422 });

  let details: ConsultationRequest;
  try {
    details = cleanConsultation(body);
  } catch (failure) {
    if (!(failure instanceof InputError)) throw failure;
    return NextResponse.json({ error: failure.field ?? "invalid" }, { status: 422 });
  }

  const stored = await keep(details);
  if (stored === "limited") return NextResponse.json({ error: "limited" }, { status: 429 });
  if (!stored && !consultationEnabled()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const delivered = await deliverConsultation(details);
  if (!stored && delivered === 0) {
    return NextResponse.json({ error: "delivery_failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}

/** Keeps the request for the team. A database that is down must not stop the email. */
async function keep(details: ConsultationRequest): Promise<boolean | "limited"> {
  try {
    const db = await database();
    if (!db) return false;
    if (!(await allow(db, "consultation", await clientAddress()))) return "limited";
    const viewer = await getViewer();
    await storeConsultation(db, details, viewer?.sessionKind === "full" ? viewer.id : null);
    return true;
  } catch (failure) {
    console.error(`Consultation request was not stored (${describe(failure)})`);
    return false;
  }
}
