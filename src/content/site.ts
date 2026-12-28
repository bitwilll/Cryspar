import type { HomeContent } from "./types";

/*
 * `site`: the words every page shares. The navigation, the first screen, the
 * closing, the footer and the standing disclosure.
 * `home`: the home page after its first screen, section by section.
 *
 * Notes for whoever edits this file:
 * - The house rules at the top of types.ts apply to every string.
 * - `disclosure` is one of the few places that state the experimental status.
 *   The others are /disclosures, beside every membership price, beside the
 *   consultation consent and in the answer to “Will this work?”. Keep them
 *   consistent, and state it nowhere else in this file.
 * - The header runs in the browser and imports `site` directly, so `home` is
 *   an export of its own and stays out of what every page downloads. It also
 *   means that a space before °C is written as a no-break space by hand.
 */
export const site = {
  name: "Cryspar",
  year: 2026,

  /** In the header, the menu and the footer’s first column. "Why hope" comes first: it is where a careful visitor should start. */
  nav: [
    { href: "/hope", label: "Why hope" },
    { href: "/how-it-works", label: "How it works" },
    { href: "/science", label: "Science" },
    { href: "/membership", label: "Membership" },
    { href: "/legacy", label: "Legacy" },
  ],
  /** Everything else worth reading: the footer’s Explore column, and the menu on small screens. */
  explore: [
    { href: "/research", label: "Research" },
    { href: "/science/spudcell", label: "Is death inevitable?" },
    { href: "/families", label: "For families" },
    { href: "/the-choice", label: "Making the choice" },
    { href: "/questions", label: "All questions" },
    { href: "/about", label: "About Cryspar" },
  ],
  signIn: { href: "/sign-in", label: "Sign in" },
  /** Takes the place of `signIn` in the header for someone who is signed in. */
  myPortal: { href: "/portal", label: "My portal" },
  createAccount: { href: "/sign-up", label: "Create an account" },
  portal: { href: "/tour", label: "Tour the member portal" },
  /** The same, where there is little room: in the bar, while accounts are not open yet. */
  portalShort: { href: "/tour", label: "Tour the portal" },
  /** The smaller first step, for someone not ready to talk. Pages take it from beginLink() in src/server/begin.ts. */
  begin: { href: "/sign-up", label: "Begin your plan" },
  /** The consultation reads the same wherever it is offered. */
  consultation: { href: "/consultation", label: "Request a private consultation" },

  hero: {
    /** Approved by the owner. Do not change. */
    titleLines: ["Beyond one lifetime.", "An afterlife of possibility,", "kept open for tomorrow."],
    lede: "Cryspar keeps a person at −196 °C after legal death, in case medicine can one day do what it cannot do today. And it puts a plan in place now for the people you love, whichever future comes.",
    primary: "Request a private consultation",
    /** On the water under the words, one sentence to a line. Numbered from the home page’s source list. */
    band: {
      lines: ["At −196 °C, time holds still.", "Medicine does not."],
      sourceIds: ["mazur-1984"],
    },
  },

  /** The end of every page, unless a page gives its own. */
  closing: {
    title: "One conversation. Nothing to sign.",
    body: "Bring your physician, your lawyer, your family and every question you have. Deciding against it is a perfectly good outcome.",
    action: "Request a private consultation",
  },

  footer: {
    line: "Cryopreservation after legal death, gene-editing research and a legacy plan for the people you love.",
    partner: "Bitcoin inheritance with BitWill",
    partnerHref: "https://bitwill.com",
  },

  disclosure:
    "Cryopreservation is an experimental procedure carried out after legal death, not a medical treatment. Revival is not possible with today’s medicine, and no one can promise it. Nothing on this website is medical, legal, tax or financial advice.",
  /** Follows the disclosure in the footer. */
  disclosureLink: { href: "/disclosures", label: "Disclosures and privacy" },
} as const;

export const home: HomeContent = {
  statement: {
    closes: "Most arrangements close the question.",
    opens: "This one leaves it open.",
    under:
      "No one alive can say what medicine will be able to do a century from now. Cryspar is for people who would rather not settle that today.",
  },

  letters: {
    title: "Letters to tomorrow",
    lede: "What would you tell a morning no one has seen yet? Five letters, afloat. Choose a boat to open one.",
    note: "Imagined letters, written by Cryspar. No member wrote them.",
    choose: "Choose a letter",
    next: "Open the next letter",
    items: [
      {
        id: "morning",
        name: "The morning",
        to: "To the morning, whenever you are",
        text: "I have always been the first one up. I like the hour before anyone needs anything, when the light is still deciding. If there is ever one more of those for me, I’ll put the kettle on.",
      },
      {
        id: "granddaughter",
        name: "A granddaughter",
        to: "To my granddaughter",
        text: "You asked why I would want more time. Because you told me about the moons of Jupiter, and I realized I had only just started listening. The house is settled and the letters are written. The rest is curiosity.",
      },
      {
        id: "husband",
        name: "A husband",
        to: "To my husband",
        text: "You said one lifetime with me was plenty. I laughed for a week. Everything we built goes where we agreed. I have only left a light on, in case the road turns out to be longer than we thought.",
      },
      {
        id: "doctor",
        name: "A doctor",
        to: "To the doctor I may never meet",
        text: "In my grandfather’s day, a stopped heart was the end of the story. In mine, it was sometimes the middle. I don’t know what it will be in yours. I would love to find out.",
      },
      {
        id: "sea",
        name: "The sea",
        to: "To the sea",
        text: "I learned to float before I learned to swim. You lie back, you stop fighting, and you trust the water to hold you. I have been practicing for this all my life.",
      },
    ],
    link: { href: "/families#letters", label: "Leave letters of your own" },
  },

  /* The legal timing is told once on this page, at the first stop, as readiness and never as a restriction. */
  descent: {
    title: "Glass, not ice.",
    lede: [
      { text: "Freezing harms tissue because water turns to ice.", sourceIds: ["mazur-1984"] },
      {
        text: "So before the deep cold, much of the body’s water is replaced with a solution that sets like glass.",
        sourceIds: ["fahy-wowk-2015", "best-2008"],
      },
    ],
    invite: "Move the temperature, and follow it down.",
    control: "Temperature of the body",
    stops: [
      {
        id: "37",
        temperatureC: 37,
        label: "Body temperature",
        title: "Where it begins",
        text: "Once legal death has been pronounced, a standby team begins. The sooner the cold arrives, the more it protects.",
        sourceIds: ["best-2008"],
      },
      {
        id: "10",
        temperatureC: 10,
        label: "Cooled",
        passing: "cooling in ice water",
        title: "Cooled, and protected",
        text: "A machine keeps blood and oxygen moving while the body lies in circulating ice water. Cold slows the injury that begins when circulation stops.",
        sourceIds: ["best-2008"],
      },
      {
        id: "0",
        temperatureC: 0,
        label: "Water replaced",
        passing: "the solution taking the place of water",
        title: "Water gives\u00a0way",
        text: "Through the body’s own vessels, a protective solution replaces the blood, then much of the water in the tissue. Water that has gone cannot turn to ice.",
        sourceIds: ["fahy-wowk-2015", "best-2008"],
      },
      {
        id: "130",
        temperatureC: -130,
        label: "Set as glass",
        passing: "cooling quickly, past the range where ice could form",
        title: "Set as glass",
        text: "Cooled quickly past the range where ice could form, the solution thickens until it no longer flows, and holds the tissue in place.",
        sourceIds: ["fahy-1990", "best-2008"],
      },
      {
        id: "196",
        temperatureC: -196,
        label: "Held",
        passing: "cooling slowly, as glass",
        title: "Held",
        text: "In liquid nitrogen, biological change effectively stops for as long as care continues. Staying this cold takes no electricity, only topping up.",
        sourceIds: ["mazur-1984", "best-2008"],
      },
    ],
    link: { href: "/how-it-works", label: "Everything that happens, in order" },
  },

  /* Animal and laboratory results say so beside the sentence. The embryo rests on news reporting, so its source is named. */
  facts: {
    title: "Already true.",
    lede: "None of this is about the future. Each has happened, and each links to its source.",
    items: [
      {
        id: "embryo",
        figure: "30.5 years",
        text: "A boy was born in 2025 from an embryo frozen in 1994.",
        scope: "Reported by MIT Technology Review",
        sourceIds: ["hamzelou-2025"],
      },
      {
        id: "kidneys",
        figure: "100 days",
        text: "Rats lived on kidneys that had been stored as glass for up to 100 days.",
        scope: "Five animals, followed for 30 days",
        sourceIds: ["han-2023"],
      },
      {
        id: "brain-slices",
        figure: "One week",
        text: "Slices of mouse brain, kept in deep cold for up to a week, began to signal again when warmed.",
        scope: "Fresh slices, tested over hours",
        sourceIds: ["german-2026"],
      },
      {
        id: "skier",
        figure: "13.7\u00a0°C",
        text: "A skier’s heart stopped under Norwegian ice. After nine hours of resuscitation, she recovered well.",
        scope: "Accidental hypothermia, 1999",
        sourceIds: ["gilbert-2000"],
      },
    ],
    links: [
      { href: "/science#evidence", label: "All the evidence, with its sources" },
      { href: "/hope", label: "Why hope is reasonable" },
    ],
  },

  life: {
    title: "What if death is a problem, and not a law?",
    fact: "In 2026, for the first time, a cell built from parts that are not alive ran a complete life cycle.",
    sourceIds: ["gaut-2026"],
    thought: "If life needs no spark, only the right parts in the right places, then death may not be inevitable.",
    scope: "Preprint, not yet peer reviewed",
    alt: "A cell in clear glass at the moment it becomes two, with seven rings of DNA in each half.",
    link: { href: "/science/spudcell", label: "What a man-made cell adds to the question" },
  },

  futures: {
    title: "One plan, good in either future.",
    lede: "You do not have to be certain of tomorrow to be glad you arranged it.",
    never: {
      title: "If revival never becomes possible",
      lines: [
        "The people you love were provided for.",
        "Your estate passed as you chose.",
        "The letters you left them are theirs.",
        "Nobody had to guess.",
      ],
    },
    possible: {
      title: "If it does",
      lines: [
        "All of that is still true.",
        "You were kept, and cared for.",
        "Something was set aside for you, if you planned it.",
      ],
    },
    link: { href: "/the-choice", label: "Weigh both futures for yourself" },
  },

  begin: {
    title: "Begin with the part only you can write.",
    asks: [
      "Who the plan is for",
      "What brought you here",
      "Who should be called first",
      "What you would want said",
    ],
    note: "About four minutes. Nothing is agreed or owed.",
    signIn: "You sign in with your face, your fingerprint or your device’s PIN. There is no password.",
    sample: { href: "/tour", label: "See a sample plan" },
    caption: "A sample plan. Alex is invented.",
  },

  voices: {
    title: "In their own words",
    lede: "Quoted with each person’s written consent. Any connection to Cryspar is shown beside their words.",
  },

  membership: {
    title: "Three memberships. One standard.",
    lede: "The procedure is the same at every price. What changes is how far standby reaches, how much help you have and who is covered. Pay in US dollars or Bitcoin.",
    link: { href: "/membership", label: "Compare the three memberships" },
  },

  questions: {
    title: "The hard questions first.",
    asked: [
      "Will this work?",
      "What happens if Cryspar ceases to exist?",
      "Why does it cost what it costs?",
      "Can I change my mind?",
      "What should I tell my family?",
    ],
    link: { href: "/questions", label: "Read every question" },
  },

  sources: [
    {
      id: "mazur-1984",
      authors: "Mazur P",
      year: 1984,
      title: "Freezing of living cells: mechanisms and implications",
      venue: "American Journal of Physiology – Cell Physiology 247(3):C125–C142",
      url: "https://doi.org/10.1152/ajpcell.1984.247.3.C125",
    },
    {
      id: "fahy-wowk-2015",
      authors: "Fahy GM, Wowk B",
      year: 2015,
      title: "Principles of cryopreservation by vitrification",
      venue:
        "Cryopreservation and Freeze-Drying Protocols, Methods in Molecular Biology 1257:21–82, Springer",
      url: "https://doi.org/10.1007/978-1-4939-2193-5_2",
    },
    {
      id: "best-2008",
      authors: "Best BP",
      year: 2008,
      title: "Scientific justification of cryonics practice",
      venue: "Rejuvenation Research 11(2):493–503",
      url: "https://doi.org/10.1089/rej.2008.0661",
    },
    {
      id: "fahy-1990",
      authors: "Fahy GM, Saur J, Williams RJ",
      year: 1990,
      title: "Physical problems with the vitrification of large biological systems",
      venue: "Cryobiology 27(5):492–510",
      url: "https://doi.org/10.1016/0011-2240(90)90038-6",
    },
    {
      id: "hamzelou-2025",
      authors: "Hamzelou J",
      year: 2025,
      title:
        "Exclusive: A record-breaking baby has been born from an embryo that’s over 30 years old",
      venue: "MIT Technology Review, July 29, 2025",
      url: "https://www.technologyreview.com/2025/07/29/1120769/exclusive-record-breaking-baby-born-embryo-over-30-years-old/",
    },
    {
      id: "han-2023",
      authors: "Han Z, Rao JS, Gangwar L, et al.",
      year: 2023,
      title:
        "Vitrification and nanowarming enable long-term organ cryopreservation and life-sustaining kidney transplantation in a rat model",
      venue: "Nature Communications 14:3407",
      url: "https://doi.org/10.1038/s41467-023-38824-8",
    },
    {
      id: "german-2026",
      authors:
        "German A, Buchholz JY, Flügel-Koch C, Erterek E, Frischknecht R, Fejtova A, Winkler J, Alzheimer C, Zheng F",
      year: 2026,
      title:
        "Functional recovery of the adult murine hippocampus after cryopreservation by vitrification",
      venue: "Proceedings of the National Academy of Sciences 123(10):e2516848123",
      url: "https://doi.org/10.1073/pnas.2516848123",
    },
    {
      id: "gilbert-2000",
      authors: "Gilbert M, Busund R, Skagseth A, Nilsen PÅ, Solbø JP",
      year: 2000,
      title: "Resuscitation from accidental hypothermia of 13.7\u00a0°C with circulatory arrest",
      venue: "The Lancet 355(9201):375–376",
      url: "https://doi.org/10.1016/S0140-6736(00)01021-7",
    },
    {
      id: "gaut-2026",
      authors: "Gaut NJ, Deich C, Cash B, Hoog T, Engelhart AE, Adamala KP",
      year: 2026,
      title: "A chemically defined synthetic cell capable of growth and replication",
      venue: "bioRxiv, July 2, 2026. Preprint, not yet peer reviewed",
      url: "https://doi.org/10.64898/2026.07.01.735724",
    },
  ],
};
