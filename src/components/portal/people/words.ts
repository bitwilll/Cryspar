import { PERSON_ROLES, type Person, type PersonRole } from "@/lib/account/model";

/** Words in a relationship that already say what the role says. */
const SAID: Partial<Record<PersonRole, RegExp>> = {
  counsel: /lawyer|counsel|attorney|solicitor|barrister|notary/i,
  physician: /doctor|physician|surgeon|specialist/i,
  executor: /execut/i,
};

/** Who someone is, in a few words: "Spouse", "Estate lawyer", "Brother, executor". */
export function describe({ role, relationship }: Pick<Person, "role" | "relationship">): string {
  const label = PERSON_ROLES.find((item) => item.id === role)?.label ?? "";
  if (!relationship) return label;
  const said = SAID[role];
  return !said || said.test(relationship) ? relationship : `${relationship}, ${label.toLowerCase()}`;
}

/** A number as someone wrote it, for a link that dials it. */
export function dialable(phone: string): string {
  return `tel:${phone.replace(/[^\d+*#,;]/g, "")}`;
}
