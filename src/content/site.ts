/**
 * Site-wide words: navigation, the hero, the footer and the standing disclosure.
 * Page content lives in the sibling modules.
 */
export const site = {
  name: "Cryspar",
  year: 2026,

  nav: [
    { href: "/science", label: "Science" },
    { href: "/research", label: "Research" },
    { href: "/membership", label: "Membership" },
    { href: "/legacy", label: "Legacy" },
  ],
  portal: { href: "/dashboard", label: "Member portal" },
  signIn: { href: "/sign-in", label: "Sign in" },
  consultation: { href: "/consultation", label: "Request a consultation" },

  hero: {
    titleLines: ["Beyond one lifetime.", "An afterlife of possibility,", "kept open for tomorrow."],
    lede: "Cryspar preserves you at −196 °C after legal death, and keeps a plan in place for the people and the things you leave behind. What comes after is unwritten: medicine not yet invented, a world not yet imagined. Revival is a possibility, never a promise.",
    primary: "Request a private consultation",
    secondary: "How preservation works",
    candor:
      "Nobody has ever been revived from cryopreservation. We think you should hear that from us first.",
  },

  ledgerHeading: {
    title: "What the evidence supports, and what nobody knows",
    lede: "A decision this large deserves both columns. The left one is published science. The right one is the bet you would be making.",
  },

  descentHeading: {
    title: "From body temperature to −196 °C",
    lede: "Four stages, each colder than the last. Nothing begins until legal death has been pronounced.",
  },

  researchHeading: {
    title: "Preservation buys time. Research has to earn the rest.",
  },

  membershipHeading: {
    title: "Membership, arranged in life",
    lede: "Three ways to join. Each one pays for preservation and long-term care, not for a promise. Bitcoin is accepted.",
  },

  legacyHeading: {
    title: "What you leave, and what waits for you",
    lede: "The law will treat you as gone. Your plan can provide for the people you love now and still keep something waiting, in case you return.",
  },

  portalHeading: {
    title: "One quiet place for all of it",
    lede: "Your readiness, your place in the vault, your documents and your legacy plan, in a private portal. Open the preview to walk through it with sample data.",
  },

  faqHeading: {
    title: "Questions worth asking first",
  },

  closing: {
    title: "Start with a conversation, not a contract.",
    body: "A private consultation is one conversation with no obligation. Bring your physician, your lawyer or your doubts.",
    action: "Request a private consultation",
  },

  footer: {
    line: "Cryopreservation after legal death, and help planning for what you leave behind.",
    partner: "Bitcoin inheritance with BitWill",
    partnerHref: "https://bitwill.com",
  },

  disclosure:
    "Cryopreservation is an experimental procedure, not a medical treatment. No person has been revived after cryopreservation, and Cryspar does not promise that anyone will be. Nothing on this website is medical, legal, tax or financial advice.",
} as const;
