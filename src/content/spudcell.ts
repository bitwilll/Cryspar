import type { SpudcellContent } from "./types";

/*
 * /science/spudcell: an article. A man-made cell has run a complete life
 * cycle; what it is made of, what it does, what that says about life, and
 * why death may be a problem and not a law.
 *
 * For whoever edits this file:
 * - The owner's thought is that death is a disease that can be cured. Nobody
 *   has shown that, and SpudCell does not show it, so the page says that a
 *   cell cannot tell us, gives the thought to the one who said it, Richard
 *   Feynman, and never answers with yes. SpudCell is not among the facts under
 *   that question. What it can show is an end with a known cause: it wears out
 *   because it cannot make new ribosomes, and that is being worked on.
 * - The parts are “not alive”. Never write “never alive”: the ribosomes and
 *   enzymes were purified from bacteria.
 * - The ribosomes come on top of the thirty-six enzymes, whatever one line of
 *   Biotic's page seems to say.
 * - It is a preprint. In the five cycles in a row the researchers divided the
 *   cells by pressing them through a filter. Division by a protein from the
 *   cells' own genes was shown in a separate experiment, and it took
 *   streptavidin and a linker added from outside. Do not merge the two.
 * - Seven rings: one line of the paper and one of Biotic's page give other
 *   numbers. The figures and both of Biotic's pages say seven.
 * - Its makers do not claim to have built life. Nor do we.
 * - Each of the two quotations was checked letter for letter in two places.
 *   What Feynman said next is told in our words: he called death a “terrible
 *   universal disease”. A third quotation would be too many.
 * - `sources` is in the order the page first cites them. All were read in
 *   December 2026, the papers at least in abstract. Two were not:
 *   feynman-1999 was checked passage by passage in the search of the printed
 *   books at archive.org, and the two letters of 2018 have no abstract, so the
 *   page says no more of them than their titles do.
 */
export const spudcell: SpudcellContent = {
  meta: {
    title: "SpudCell, and whether death is inevitable",
    description:
      "A man-made cell, built from parts that are not alive, has run a complete life cycle. What it shows about life, and why death may be a problem, not a law.",
  },

  intro: {
    title: "What if death is a problem, and not a law?",
    lede: "A law can only be obeyed. A problem can be worked on. In July 2026, scientists in Minnesota reported a man-made cell that fed, grew, copied its genes and divided: the first complete life cycle in a cell built from parts that are not alive. They call it SpudCell, and it gives us reason to ask.",
    sourceIds: ["gaut-2026", "phys-org-2026"],
    note: "Written in December 2026, when the work had not yet passed peer review.",
    link: { href: "#one-round", label: "Follow it through one life cycle" },
  },

  parts: {
    title: "Start with the parts.",
    lede: "None of them is alive.",
    items: [
      {
        id: "wall",
        name: "A membrane",
        text: "A bubble of lipid, two molecules thick. Every cell you have is wrapped in much the same stuff.",
        sourceIds: ["gaut-2026", "van-meer-2008"],
      },
      {
        id: "rings",
        name: "Seven rings of DNA",
        text: "Ninety thousand letters in all. You have three billion.",
        sourceIds: ["gaut-2026", "medlineplus-dna"],
      },
      {
        id: "enzymes",
        name: "Thirty-six enzymes",
        text: "Each purified on its own, so that nothing unknown comes along. Together they read the DNA and make proteins from it.",
        sourceIds: ["biotic-2026"],
      },
      {
        id: "ribosome",
        name: "Ribosomes",
        text: "Working with the enzymes, these machines put the proteins together. The cell cannot make its own yet, so bacteria supply them.",
        sourceIds: ["biotic-2026", "biotic-faq-2026"],
      },
    ],
  },

  round: {
    anchor: "one-round",
    title: "Put together, they complete a life cycle.",
    lede: "One cycle took twelve hours. The cells went through five.",
    sourceIds: ["gaut-2026"],
    control: "Where the cell is in its cycle",
    play: "Let it go on",
    pause: "Stop it here",
    steps: [
      {
        id: "feeds",
        title: "It feeds",
        text: "Smaller bubbles carry its food. A protein the cell makes from its own DNA catches them, and they melt into it.",
        alt: "The cell in clear glass with seven rings of DNA inside it. One small bubble is melting into its side, and others wait around it.",
      },
      {
        id: "grows",
        title: "It grows",
        text: "Each bubble adds to its membrane and restocks what is inside.",
        alt: "The same cell, larger, with more adrift in it.",
      },
      {
        id: "copies",
        title: "It copies its DNA",
        text: "An enzyme made inside it reads its way around each ring and writes it out again.",
        alt: "Beside each of the seven rings a second one is being written, in warm light.",
      },
      {
        id: "divides",
        title: "It divides",
        text: "In the five cycles, researchers pressed the cells through a filter. In another experiment, a protein from outside and one from their own genes split them.",
        alt: "The cell drawn out into two halves that are still joined by a narrow waist, with seven rings in each.",
      },
    ],
    note: "Our drawing, after the paper. Not to scale, and tidier than the real thing.",
  },

  spark: {
    title: "No spark required.",
    paragraphs: [
      [
        {
          text: "For centuries, many thinkers held that living things carry something extra, a special cause or a fluid, that dead matter lacks.",
          sourceIds: ["mariscal-2026"],
        },
        { text: "It is still how death can feel: as if something had gone out." },
      ],
      [
        {
          text: "SpudCell was given nothing of the kind. The right parts were put in the right order, and the cycle ran. Growth and replication “do not need a mysterious magical spark,” says Kate Adamala, whose team at the University of Minnesota built it.",
          sourceIds: ["phys-org-2026"],
        },
      ],
      [
        {
          text: "It is a first cell, and a modest one. Its makers do not claim to have built life.",
          sourceIds: ["biotic-faq-2026"],
        },
        {
          text: "It has to be fed, it loses rings along the way, and after five to ten cycles it wears out. But they can say why: it cannot yet make new ribosomes.",
          sourceIds: ["biotic-2026"],
        },
        { text: "Its end is a problem, and they are working on it.", sourceIds: ["biotic-faq-2026"] },
      ],
    ],
  },

  statement: "If there is no spark to lose, there is an arrangement to keep.",

  disease: {
    title: "Is death a disease, then?",
    quote: {
      before: "One small cell cannot tell us. But long before it, Richard Feynman thought so. In 1964, a year before his Nobel Prize in physics, he told an audience in Italy:",
      words: "There is nothing in biology yet found that indicates the inevitability of death.",
      after: "This suggested to him that death is not inevitable at all, and that it was only a matter of time before biologists found the cause of this universal disease and cured it.",
      sourceIds: ["feynman-1999"],
    },
    text: "Nobody has, yet, and medicine does not call death a disease. But it has causes, as a disease does. One of them, a stopped heart, can already be treated. And the evidence that everything alive must wear out with age is thinner than you might think.",
    facts: [
      {
        id: "heartbeat",
        figure: "1947",
        text: "A boy’s pulse stopped on the operating table. An electric shock set his heart beating again, and he lived.",
        sourceIds: ["beck-1947"],
      },
      {
        id: "hydra",
        figure: "2015",
        text: "Among 2,256 hydras, the risk of dying was very low, and it did not rise with age.",
        scope: "Small freshwater animals, watched in two laboratories",
        sourceIds: ["schaible-2015"],
      },
      {
        id: "mole-rat",
        figure: "2018",
        text: "Naked mole-rats, mammals like us, did not grow likelier to die as they aged.",
        scope: "More than 3,000 records. Other researchers call the conclusion premature",
        sourceIds: ["ruby-2018", "dammann-2019"],
      },
    ],
    close: [
      {
        text: "Biologists do not agree on where this leads. In 2017, two of them argued from a model that aging cannot be avoided in bodies made of many cells.",
        sourceIds: ["nelson-masel-2017"],
      },
      {
        text: "In 2018, others questioned that, and the authors stood by it.",
        sourceIds: ["mitteldorf-fahy-2018", "nelson-masel-2018"],
      },
      {
        text: "That is what an open question looks like. Cryopreservation aims to keep the arrangement while the question stays open.",
      },
    ],
  },

  you: {
    title: "You have already been put together.",
    text: [
      {
        text: "SpudCell is one cell, built from a short list of parts. You are some thirty trillion, each already in its place.",
        sourceIds: ["sender-2016"],
      },
      {
        text: "No laboratory could build that arrangement, and none can mend it yet. But yours does not have to be built. It is here, reading this. What it would need first is to be kept.",
      },
    ],
    alt: "A person in clear glass, standing, lit from one side by first light.",
    links: [
      { href: "/how-it-works", label: "How a person is kept" },
      { href: "/research", label: "What mending would ask of medicine" },
    ],
  },

  closing: {
    title: "An open\u00a0question is worth keeping open.",
    body: "If part of you has always thought so, a private conversation is where to begin.",
  },

  sources: [
    {
      id: "gaut-2026",
      authors: "Gaut NJ, Deich C, Cash B, Hoog T, Engelhart AE, Adamala KP",
      year: 2026,
      title: "A chemically defined synthetic cell capable of growth and replication",
      venue: "bioRxiv, July 2, 2026. Preprint, not yet peer reviewed",
      url: "https://doi.org/10.64898/2026.07.01.735724",
    },
    {
      id: "phys-org-2026",
      authors: "University of Minnesota",
      year: 2026,
      title: "World’s first synthetic cell with a complete life cycle could revolutionize biological engineering",
      venue: "Phys.org, July 1, 2026",
      url: "https://phys.org/news/2026-07-world-synthetic-cell-life-revolutionize.html",
    },
    {
      id: "van-meer-2008",
      authors: "van Meer G, Voelker DR, Feigenson GW",
      year: 2008,
      title: "Membrane lipids: where they are and how they behave",
      venue: "Nature Reviews Molecular Cell Biology 9(2):112–124",
      url: "https://doi.org/10.1038/nrm2330",
    },
    {
      id: "medlineplus-dna",
      authors: "US National Library of Medicine",
      year: 2021,
      title: "What is DNA?",
      venue: "MedlinePlus Genetics, updated January 19, 2021",
      url: "https://medlineplus.gov/genetics/understanding/basics/dna/",
    },
    {
      id: "biotic-2026",
      authors: "Biotic",
      year: 2026,
      title: "SpudCell",
      venue: "biotic.org, a nonprofit Kate Adamala co-founded, read December 2026",
      url: "https://biotic.org/spudcell/",
    },
    {
      id: "biotic-faq-2026",
      authors: "Biotic",
      year: 2026,
      title: "SpudCell FAQ",
      venue: "biotic.org, read December 2026",
      url: "https://biotic.org/faq/",
    },
    {
      id: "mariscal-2026",
      authors: "Mariscal C",
      year: 2026,
      title: "Life",
      venue: "The Stanford Encyclopedia of Philosophy, Spring 2026 edition",
      url: "https://plato.stanford.edu/archives/spr2026/entries/life/",
    },
    {
      id: "feynman-1999",
      authors: "Feynman RP",
      year: 1999,
      title: "What is and what should be the role of scientific culture in modern society",
      venue: "A lecture of 1964, in The Pleasure of Finding Things Out, Perseus Books",
      url: "https://archive.org/details/pleasureoffindin00rich",
    },
    {
      id: "beck-1947",
      authors: "Beck CS, Pritchard WH, Feil HS",
      year: 1947,
      title: "Ventricular fibrillation of long duration abolished by electric shock",
      venue: "JAMA 135(15):985–986",
      url: "https://doi.org/10.1001/jama.1947.62890150005007a",
    },
    {
      id: "schaible-2015",
      authors: "Schaible R, Scheuerlein A, Dańko MJ, Gampe J, Martínez DE, Vaupel JW",
      year: 2015,
      title: "Constant mortality and fertility over age in Hydra",
      venue: "Proceedings of the National Academy of Sciences 112(51):15701–15706",
      url: "https://doi.org/10.1073/pnas.1521002112",
    },
    {
      id: "ruby-2018",
      authors: "Ruby JG, Smith M, Buffenstein R",
      year: 2018,
      title: "Naked mole-rat mortality rates defy Gompertzian laws by not increasing with age",
      venue: "eLife 7:e31157",
      url: "https://doi.org/10.7554/eLife.31157",
    },
    {
      id: "dammann-2019",
      authors: "Dammann P, Scherag A, Zak N, et al.",
      year: 2019,
      title: "Comment on ‘Naked mole-rat mortality rates defy Gompertzian laws by not increasing with age’",
      venue: "eLife 8:e45415",
      url: "https://doi.org/10.7554/eLife.45415",
    },
    {
      id: "nelson-masel-2017",
      authors: "Nelson P, Masel J",
      year: 2017,
      title: "Intercellular competition and the inevitability of multicellular aging",
      venue: "Proceedings of the National Academy of Sciences 114(49):12982–12987",
      url: "https://doi.org/10.1073/pnas.1618854114",
    },
    {
      id: "mitteldorf-fahy-2018",
      authors: "Mitteldorf J, Fahy GM",
      year: 2018,
      title: "Questioning the inevitability of aging",
      venue: "Proceedings of the National Academy of Sciences 115(4):E558",
      url: "https://doi.org/10.1073/pnas.1720331115",
    },
    {
      id: "nelson-masel-2018",
      authors: "Nelson P, Masel J",
      year: 2018,
      title: "Reply to Mitteldorf and Fahy: Aging is still inevitable",
      venue: "Proceedings of the National Academy of Sciences 115(4):E559",
      url: "https://doi.org/10.1073/pnas.1720890115",
    },
    {
      id: "sender-2016",
      authors: "Sender R, Fuchs S, Milo R",
      year: 2016,
      title: "Revised estimates for the number of human and bacteria cells in the body",
      venue: "PLOS Biology 14(8):e1002533",
      url: "https://doi.org/10.1371/journal.pbio.1002533",
    },
  ],
};
