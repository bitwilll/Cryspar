import type { Overview, Plan } from "@/server/core/member";
import {
  type Letter,
  type MemberDocument,
  type Message,
  MILESTONES,
  type Milestone,
  type Person,
  type Viewer,
} from "./model";

/**
 * The member shown in the tour at /tour: an invented person with a plan well
 * under way. Typed exactly like a real account, so the tour shows the real
 * portal's own views and can never drift from it.
 *
 * Everyone here is made up. Dates are fixed, so the tour can be prepared once
 * and served to everybody.
 */

const viewer: Viewer = {
  id: "sample",
  name: "Alex Morgan",
  callName: "Alex",
  email: "alex@example.com",
  reference: "CR-SAMPLE",
  role: "member",
  stage: "member",
  onboarded: true,
  onboardingStep: 0,
  joinedAt: "2026-09-14T09:00:00.000Z",
  sessionKind: "full",
  verifiedAt: "2026-12-01T09:00:00.000Z",
};

const plan: Plan = {
  answers: {
    callName: "Alex",
    country: "Portugal",
    forWhom: "me",
    travel: "often",
    reasons: ["time", "people", "curiosity"],
    ownWords:
      "My grandfather never saw the ocean he talked about. I would like the people after me to know I tried to keep the door open.",
    interest: "meridian",
    pace: "talk",
  },
  wishes:
    "Please call Jordan before anyone else.\n\nPlay the record on the shelf by the window if there is time. Keep the garden for as long as it is wanted.",
  legacy: {
    reserveShare: 35,
    heirs: [
      { id: "jordan", name: "Jordan Morgan", relationship: "Spouse", share: 60 },
      { id: "riley", name: "Riley Morgan", relationship: "Daughter", share: 40 },
    ],
    fallback: "The children’s library in Porto",
    holdsBitcoin: true,
    notes: "Ask about the reserve if Riley moves abroad.",
  },
  updatedAt: "2026-11-30T16:20:00.000Z",
};

const people: Person[] = [
  {
    id: "jordan",
    name: "Jordan Morgan",
    role: "family",
    relationship: "Spouse",
    email: "jordan@example.com",
    phone: "+351 555 0142",
    knows: true,
    first: true,
    updatedAt: "2026-09-20T10:00:00.000Z",
  },
  {
    id: "riley",
    name: "Riley Morgan",
    role: "family",
    relationship: "Daughter",
    email: "riley@example.com",
    phone: "",
    knows: true,
    first: false,
    updatedAt: "2026-09-20T10:05:00.000Z",
  },
  {
    id: "ines",
    name: "Ines Carvalho",
    role: "counsel",
    relationship: "Estate lawyer",
    email: "ines@example.com",
    phone: "",
    knows: true,
    first: false,
    updatedAt: "2026-10-02T14:00:00.000Z",
  },
  {
    id: "paul",
    name: "Paul Adeyemi",
    role: "friend",
    relationship: "Oldest friend",
    email: "",
    phone: "+351 555 0178",
    knows: false,
    first: false,
    updatedAt: "2026-10-11T08:30:00.000Z",
  },
];

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

const letters: Letter[] = [
  {
    id: "first-house",
    to: "family",
    toName: "Riley",
    title: "For your first house",
    body: "Dear Riley,\n\nIf you are reading this in a room of your own, look for the window that gets the morning light and put your table there. Everything I know about being happy started at a table like that.\n\nI kept the recipe cards. They are in the blue tin.",
    sealedAt: "2026-11-02T19:10:00.000Z",
    updatedAt: "2026-11-02T19:10:00.000Z",
  },
  {
    id: "who-i-was",
    to: "whoever",
    toName: "",
    title: "Who I was",
    body: "If you are reading this one day, here is who I was. I repaired boats. I was better at listening than at talking.",
    sealedAt: null,
    updatedAt: "2026-11-24T21:40:00.000Z",
  },
  {
    id: "a-reminder",
    to: "myself",
    toName: "",
    title: "A reminder",
    body: "Learn to sail properly this time.",
    sealedAt: null,
    updatedAt: "2026-11-30T07:15:00.000Z",
  },
].map((letter) => ({ ...letter, words: words(letter.body) }) as Letter);

const inPlace: Record<string, Pick<Milestone, "state" | "note" | "updatedAt">> = {
  consultation: { state: "done", note: "Jordan was there too", updatedAt: "2026-09-29T11:00:00.000Z" },
  review: { state: "done", note: "", updatedAt: "2026-10-13T10:00:00.000Z" },
  agreement: { state: "done", note: "Signed with your lawyer present", updatedAt: "2026-10-16T15:00:00.000Z" },
  funding: { state: "done", note: "", updatedAt: "2026-10-23T09:00:00.000Z" },
  standby: { state: "underway", note: "Your travel dates are the last piece", updatedAt: "2026-11-28T10:00:00.000Z" },
  "medical-alert": { state: "done", note: "", updatedAt: "2026-11-06T10:00:00.000Z" },
  directives: { state: "underway", note: "", updatedAt: "2026-11-18T10:00:00.000Z" },
};

const milestones: Milestone[] = MILESTONES.map(({ id, label }) => ({
  id,
  label,
  ...(inPlace[id] ?? { state: "todo", note: "", updatedAt: null }),
}));

const documents: MemberDocument[] = [
  {
    id: "standby",
    name: "Standby plan",
    heldBy: "Cryspar",
    state: "review",
    note: "Please check the travel dates on page two",
    updatedAt: "2026-11-28T10:00:00.000Z",
  },
  {
    id: "agreement",
    name: "Membership agreement",
    heldBy: "Cryspar",
    state: "signed",
    note: "",
    updatedAt: "2026-10-16T15:00:00.000Z",
  },
  {
    id: "directive",
    name: "Advance healthcare directive",
    heldBy: "Your lawyer",
    state: "signed",
    note: "",
    updatedAt: "2026-10-30T12:00:00.000Z",
  },
  { id: "will", name: "Will", heldBy: "Your lawyer", state: "filed", note: "", updatedAt: "2026-11-12T12:00:00.000Z" },
];

const messages: Message[] = [
  {
    id: "1",
    from: "member",
    author: "",
    body: "I will be in Lagos for most of March. Does the standby plan need to change?",
    sentAt: "2026-11-27T08:12:00.000Z",
    readAt: "2026-11-27T09:00:00.000Z",
  },
  {
    id: "2",
    from: "team",
    author: "Olive Reyes",
    body: "Thank you for telling us early. Send the dates when you have them and we will write them into the plan.",
    sentAt: "2026-11-27T09:26:00.000Z",
    readAt: null,
  },
];

const overview: Overview = {
  plan,
  together: milestones,
  unread: 1,
  documentsToReview: 1,
  consultation: { state: "held", createdAt: "2026-09-16T09:00:00.000Z", email: viewer.email },
  own: [
    { id: "plan", label: "Begin your plan", done: true, href: "/tour/plan" },
    { id: "recovery", label: "Save your recovery code", done: true, href: "/tour" },
    { id: "person", label: "Name someone you trust", done: true, href: "/tour/people" },
    { id: "letter", label: "Write a first letter", done: true, href: "/tour/letters" },
    { id: "legacy", label: "Sketch your legacy plan", done: true, href: "/tour/legacy" },
    { id: "second-passkey", label: "Add a second passkey", done: false, href: "/tour" },
    { id: "consultation", label: "Request a private consultation", done: true, href: "/tour/messages" },
  ],
};

export const sample = {
  viewer,
  plan,
  people,
  letters,
  documents,
  messages,
  overview,
};
