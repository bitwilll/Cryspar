import "server-only";
import { LIMITS } from "@/lib/account/model";
import { isEmail, isRecord, line, oneOf, paragraph } from "@/lib/input";
import type { Database } from "./database";
import { InputError } from "./member";

/** A request for a private consultation, checked and ready to deliver and keep. */
export type ConsultationRequest = {
  receivedAt: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  interest: string;
  message: string;
};

const INTERESTS = ["horizon", "meridian", "continuum"] as const;

export function cleanConsultation(input: unknown): ConsultationRequest {
  const value = isRecord(input) ? input : {};
  const request = {
    receivedAt: new Date().toISOString(),
    name: line(value.name, LIMITS.name),
    email: line(value.email, LIMITS.email),
    phone: line(value.phone, LIMITS.phone),
    country: line(value.country, LIMITS.country),
    interest: oneOf(value.interest, INTERESTS) ?? "not sure yet",
    message: paragraph(value.message, LIMITS.message),
  };
  if (request.name.length < 2) throw new InputError("Please enter your name.", "name");
  if (!isEmail(request.email)) {
    throw new InputError("Please enter an email address we can reply to.", "email");
  }
  if (value.consent !== true && value.consent !== "on") {
    throw new InputError("Please check the box, so that we may reply to you.", "consent");
  }
  return request;
}

/** Keeps a request for the team, with the account it came from when there is one. */
export async function storeConsultation(
  db: Database,
  request: ConsultationRequest,
  memberId: string | null,
): Promise<void> {
  await db.query(
    `insert into consultations (user_id, name, email, phone, country, interest, message)
     values ($1, $2, $3, $4, $5, $6, $7)`,
    [
      memberId,
      request.name,
      request.email,
      request.phone,
      request.country,
      request.interest,
      request.message,
    ],
  );
}
