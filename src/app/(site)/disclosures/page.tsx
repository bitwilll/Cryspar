import type { ReactNode } from "react";
import { PageOpening } from "@/components/site/Sections";
import { Container, TextLink } from "@/components/ui";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Disclosures and privacy",
  description:
    "What cryopreservation is and is not, how payment works, what a member account keeps and who can see it, stated plainly.",
  path: "/disclosures",
});

type Section = {
  id: string;
  title: string;
  /** The sentence that matters most, set large. */
  lead: string;
  rest: ReactNode[];
};

/** Where the table of what an account keeps goes among the paragraphs. */
const KEPT = "kept";

/*
 * The rules of this page: plain words, and nothing that is not exactly so.
 *
 * “About cryopreservation” is the full statement of the procedure’s status,
 * one of the few places the site states it. Keep its wording as it is: the
 * footer, the membership terms and the consultation consent say the same in
 * fewer words.
 *
 * “The member portal” and “Privacy on this website” describe what the code
 * does: src/server/core/schema.ts (what is kept), member.ts (the copy and the
 * closing), admin.ts (what the team sees), limits.ts (attempts),
 * src/server/viewer.ts (the cookies), delivery.ts and src/lib/email.ts (the
 * emails), and the portal’s letters and messages (words kept in the tab).
 * Change them together. Never name a provider here, or claim a
 * protection or a certificate the site cannot show.
 */
const sections: Section[] = [
  {
    id: "cryopreservation",
    title: "About cryopreservation",
    lead: "Cryopreservation is an experimental procedure. It is not a recognized medical treatment.",
    rest: [
      "No person, and no other mammal, has been revived after whole-body cryopreservation, and revival is not possible with today’s medicine. Cryspar does not promise that revival will become possible, or that it will be attempted.",
      "Preservation can begin only after legal death has been pronounced. The law on the care of a body after death differs between countries, and your own circumstances are reviewed before you join.",
    ],
  },
  {
    id: "advice",
    title: "Not advice",
    lead: "Nothing on this website is medical, legal, tax or financial advice.",
    rest: [
      "Decisions about your health, your estate and your assets belong with your own physician and lawyers, and we encourage you to bring them into the conversation.",
    ],
  },
  {
    id: "payment",
    title: "Prices and payment",
    lead: "We never publish a payment address on this website.",
    rest: [
      "Your keys stay with you: nobody at Cryspar will ask for them or for a seed phrase, and BitWill never holds them. If someone asks in our name, it is not us.",
      "Prices on this website are in US dollars, and Continuum is agreed privately. The terms that bind you and Cryspar are the ones in a signed membership agreement, and nothing here is an offer capable of acceptance.",
      "Bitcoin figures are indicative conversions from a public price feed. The amount paid is fixed at the rate agreed on the day of settlement.",
    ],
  },
  {
    id: "bitwill",
    title: "BitWill",
    lead: "Bitcoin inheritance is delivered with BitWill, Cryspar’s partner, under BitWill’s own terms.",
    rest: [
      "BitWill’s plans are non-custodial: you sign the transactions in advance, on your own device. Wills, directives and trusts are drafted by your own lawyers.",
      <TextLink key="bitwill" href="https://bitwill.com" external className="font-medium text-abyss">
        Visit bitwill.com
      </TextLink>,
    ],
  },
  {
    id: "portal",
    title: "The member portal",
    lead: "You can take a copy of your account, or delete it, at any time.",
    rest: [
      <>
        The{" "}
        <TextLink href="/tour" className="text-abyss">
          tour of the portal
        </TextLink>{" "}
        shows an invented member. Nothing you do there is saved or sent.
      </>,
      "A real account is opened with a passkey: your face, your fingerprint or your device’s own lock. We store only the public half of it, never a fingerprint, a face or a password.",
      KEPT,
      "All of it is kept in a database in the United States, run for Cryspar by a hosting provider, until the account is closed. You can close it on the account page, and download a copy there of everything you have put in.",
      "Closing it deletes everything from the live database at once; the provider’s own backups expire on their schedule. A consultation request that reached us by email, or that you sent without signing in, is not part of an account and stays with us. If you were on our team, our log keeps your name beside what you did there.",
      "When we answer a message, the reply waits for you in the portal. If we also send you an email, it says only that a message is there. Words you have typed and not yet saved have not reached us: they are only in that browser tab, and reloading the page can lose them.",
    ],
  },
  {
    id: "privacy",
    title: "Privacy on this website",
    lead: "This website sets no advertising or analytics cookies and loads no third-party trackers.",
    rest: [
      "It sets two cookies, and only when someone signs in. One keeps them signed in for up to 30 days. The other says that they are, so the header can offer “My portal”, and lets a page left open notice when a different account has signed in.",
      "If you pause the motion, your browser remembers it on this device. We are not told.",
      "A hosting provider delivers this website and processes technical request data, such as IP addresses, in its server logs.",
      "Against abuse, once accounts are open we count attempts to open one, to sign in or to send something. A count is kept under a scrambled form of the internet address, the email address or the account behind it, and counts more than a day old are cleared with the next attempt anyone makes.",
      "A consultation request is delivered to Cryspar through one or more service providers that process it on our behalf, and is used only to reply to you. Once accounts are open, it is also kept in the same database as they are. Please do not include medical details.",
      "The Bitcoin rate is read by our server from public price sources, and the fonts come from our own domain. Your browser asks nobody else for either.",
    ],
  },
];

/** What an account keeps, and what of it the team’s portal shows them. */
const kept: Array<{ what: string; team: string }> = [
  { what: "Your name, your email address, and when you joined and last visited", team: "Yes" },
  { what: "Your answers to the plan, your wishes and your legacy draft", team: "Yes" },
  { what: "The people you name, with the contact details you give", team: "Yes" },
  { what: "Your messages and consultation requests", team: "Yes" },
  { what: "Where each step and each document stands, never the document itself", team: "Yes" },
  {
    what: "A note our team may write on your request, and a log of what they change for you",
    team: "Yes. You do not see these",
  },
  {
    what: "Any words you offer for publication",
    team: "Yes, and to everyone once published",
  },
  { what: "Your letters", team: "Only how many there are" },
  {
    what: "The public half of each passkey, and a scrambled form of your recovery code",
    team: "Only how many passkeys you have",
  },
  { what: "The devices you are signed in on", team: "No" },
];

function Kept() {
  return (
    <table className="type-body my-9 w-full border-b border-abyss/14 text-left">
      <thead className="max-sm:sr-only">
        <tr className="type-small text-fathom">
          <th scope="col" className="pr-8 pb-3 font-normal">
            What an account keeps
          </th>
          <th scope="col" className="w-[38%] pb-3 font-normal">
            Is it shown to Cryspar’s team?
          </th>
        </tr>
      </thead>
      <tbody>
        {kept.map(({ what, team }) => (
          <tr
            key={what}
            className="border-t border-abyss/14 align-top max-sm:block max-sm:py-4 sm:*:py-3.5"
          >
            <th scope="row" className="pr-8 font-normal text-abyss max-sm:block max-sm:pr-0">
              {what}
            </th>
            <td className="text-fathom max-sm:block">
              <span className="sm:hidden">Shown to our team: </span>
              {team}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** /disclosures: plain facts, in the same type as everything else on the site. */
export default function DisclosuresPage() {
  return (
    <>
      <PageOpening
        low
        title="Disclosures and privacy"
        lede="What we offer, what we do not, what we keep about you."
        light={0.2}
        sunX={0.8}
      />
      <Container className="pt-10 pb-24 lg:pt-14 lg:pb-32">
        <nav aria-label="On this page">
          <ul className="flex flex-wrap gap-x-8">
            {sections.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`} className="link inline-block py-2.5 text-abyss">
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {sections.map(({ id, title, lead, rest }) => (
          <section
            key={id}
            id={id}
            aria-labelledby={`${id}-title`}
            className="mt-10 grid gap-x-10 gap-y-5 border-t border-abyss/14 pt-10 lg:mt-12 lg:grid-cols-12 lg:pt-12"
          >
            <h2 id={`${id}-title`} className="type-h3 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:col-span-4 lg:self-start">
              {title}
            </h2>
            <div className="lg:col-span-8">
              <p className="font-serif text-[1.625rem] leading-[1.24] font-light tracking-[-0.01em] text-balance text-abyss lg:text-[2.25rem] lg:leading-[1.18]">
                {lead}
              </p>
              <div className="mt-7 space-y-5">
                {rest.map((part, index) =>
                  part === KEPT ? (
                    <Kept key={index} />
                  ) : (
                    <p key={index} className="type-body max-w-[42rem] text-abyss/90">
                      {part}
                    </p>
                  ),
                )}
              </div>
            </div>
          </section>
        ))}
      </Container>
    </>
  );
}
