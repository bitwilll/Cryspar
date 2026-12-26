import type { ScienceContent } from "./types";

/*
 * Science: how to hold time still, and what the evidence shows.
 *
 * Every claim is about the published science, not about Cryspar. The
 * experimental status is not stated here: the footer carries it. Keep species,
 * scale and kind of evidence beside each result, in a few words.
 *
 * What the sources do and do not say:
 * - best-2008, table 1: what takes 6 minutes at 37 °C would take 1.8 hours at
 *   0 °C, 4.5 years at −80 °C (dry ice), 34,000 years at −120 °C and 10^23
 *   years at −196 °C, for one enzyme (lactate dehydrogenase, from rabbit
 *   muscle). The scale works out every other temperature with the same formula
 *   (art/science/cold.ts). The paper also says that keeping people in liquid
 *   nitrogen does not depend on electricity.
 * - fahy-2009: one rabbit; the solution was made stronger in steps; the animal
 *   seemed well and was put down for study on day 48.
 * - wowk-2025: three rabbits. One was still well 17 months later with normal
 *   kidney values; the other two were lost by the third day.
 * - stecker-2001a: 109 people cooled for surgery; electrical silence at 17.8 ±
 *   4 °C. stecker-2001b: the activity comes back in order on rewarming.
 *   chau-2013: 62 aortic patients, 29 of them with circulation stopped. Memory
 *   scores fell in both groups, with no significant difference between them.
 *   Compare the groups only; never say that memory was unchanged.
 * - han-2026 is a preprint. The kidneys made urine; never say they sustained life.
 * - fahy-2026 is a preprint: structure only, no function tested; one human
 *   brain, seen in samples. The cells shrink, which hides detail, so never cite
 *   it for wiring.
 * - german-2026 tested slices over hours, and one of three whole-brain runs was
 *   usable. Never use it as an answer to whether preservation keeps a person.
 * - xue-2024 froze and thawed its organoids: that is not vitrification.
 * - song-fahy-2015 and bpf-2018 used a fixative that cannot be undone: for
 *   study only. bpf-2018 endorses no provider.
 * - vita-more-2015 is one small study in a millimeter-long worm.
 * - hamzelou-2025 is press reporting; that embryo was slow-frozen, not glass.
 *   musunuru-2025: treated, never “cured”.
 */
export const science: ScienceContent = {
  meta: {
    title: "The science of cryopreservation",
    description:
      "Why ice is the danger and glass the answer, what happens at −196 °C, what the evidence shows so far, and what is still to solve.",
  },

  intro: {
    title: "How to hold time still.",
    lede: "Take enough heat away and chemistry all but stops. The difficulty was always ice, and ice has an answer: glass.",
    link: { href: "#evidence", label: "Go straight to the evidence" },
  },

  ice: {
    title: "The trouble with cold is ice.",
    text: "Ice starts between the cells. It draws the water out of them, leaves them in narrowing channels of concentrated salt and disrupts the fine structure around them. Glass does none of that.",
    sourceIds: ["mazur-1984", "fahy-wowk-2015"],
    ice: {
      title: "Ice",
      text: "The molecules line up, and push everything else aside.",
    },
    glass: {
      title: "Glass",
      text: "With enough protective solution in the water, and fast enough cooling, they never line up. The liquid thickens, stops and stays.",
    },
  },

  cold: {
    title: "Every degree buys time.",
    text: "Every reaction in the body runs on heat. Take it away and each one slows, a little at first, then past anything a clock was built for. Slide down the scale and see.",
    before: "What takes six minutes at body temperature would take",
    after: "at",
    beyond: {
      text: "The universe itself is 13.8 billion years old.",
      years: 13.8e9,
      sourceIds: ["esa-2013"],
    },
    control: "Temperature",
    note: "Worked out for one muscle enzyme. Below −130 °C the tissue is solid, so the true times would be longer still.",
    noteSourceIds: ["best-2008"],
    marks: [
      {
        id: "body",
        celsius: 37,
        name: "Body temperature",
        text: "Every reaction at full speed.",
        sourceIds: ["best-2008"],
      },
      {
        id: "silence",
        celsius: 18,
        name: "The brain falls silent",
        text: "Seen in surgery. Rewarmed, its activity returns.",
        sourceIds: ["stecker-2001a", "stecker-2001b"],
      },
      {
        id: "ice",
        celsius: 0,
        name: "Water turns to ice",
        text: "Unless much of it has been replaced first.",
        sourceIds: ["mazur-1984", "fahy-wowk-2015"],
      },
      {
        id: "dry-ice",
        celsius: -80,
        name: "Dry ice",
        text: "Slow, but not yet still.",
        sourceIds: ["best-2008"],
      },
      {
        id: "glass",
        celsius: -130,
        name: "Solid glass",
        text: "Nothing flows anymore, so no crystal can grow.",
        sourceIds: ["best-2008", "fahy-1990"],
      },
      {
        id: "nitrogen",
        celsius: -196,
        name: "Liquid nitrogen",
        text: "It boils here, so it holds this temperature by itself.",
        sourceIds: ["best-2008"],
      },
    ],
  },

  protects: {
    title: "What each stage protects.",
    lines: [
      {
        celsius: 10,
        text: "Cold protects the brain from the minutes without blood.",
        sourceIds: ["best-2008"],
      },
      {
        celsius: 0,
        text: "The solution protects the cells from ice.",
        sourceIds: ["fahy-wowk-2015"],
      },
      {
        celsius: -130,
        text: "Glass protects the structure from movement.",
        sourceIds: ["fahy-1990", "best-2008"],
      },
      {
        celsius: -196,
        text: "Stillness protects all of it from time.",
        sourceIds: ["mazur-1984", "best-2008"],
      },
    ],
    link: { href: "/how-it-works#at-the-time", label: "Follow the four stages on the body" },
  },

  evidence: {
    title: "The evidence, smallest first.",
    lede: "Each line gives its year, its scale and its source.",
    groups: [
      {
        id: "cells",
        title: "Cells and embryos",
        status: "Routine in medicine today",
        rows: [
          {
            id: "mouse-embryos",
            year: 1985,
            text: "Mouse embryos survived as glass at −196 °C.",
            scope: "In high proportions",
            sourceIds: ["rall-fahy-1985"],
          },
          {
            id: "eggs",
            year: 2013,
            text: "Human eggs kept as glass: no longer experimental.",
            scope: "Guidance from the American fertility societies",
            sourceIds: ["asrm-2013", "rienzi-2017"],
          },
          {
            id: "embryo",
            year: 2025,
            text: "A child was born from an embryo kept 30.5 years.",
            scope: "Slow-frozen in 1994, the older way; reported in the press",
            sourceIds: ["hamzelou-2025"],
          },
        ],
      },
      {
        id: "organs",
        title: "Whole organs",
        status: "Shown in animals",
        rows: [
          {
            id: "rabbit-kidney",
            year: 2009,
            text: "A rabbit lived on a kidney that had been glass.",
            scope: "One rabbit, its only kidney, until the study ended on day 48",
            sourceIds: ["fahy-2009"],
          },
          {
            id: "rat-kidneys",
            year: 2023,
            text: "Rats lived on kidneys kept up to 100 days as glass.",
            scope: "Five rats, each followed for 30 days",
            sourceIds: ["han-2023"],
          },
          {
            id: "rabbit-kidney-2025",
            year: 2025,
            text: "A rabbit was still well after 17\u00a0months on a kidney that had been glass.",
            scope: "One of three rabbits, its only kidney, working normally again",
            sourceIds: ["wowk-2025"],
          },
          {
            id: "pig-kidneys",
            year: 2026,
            text: "Pig kidneys the size of ours made urine again.",
            scope: "Three pigs, for two hours; a preprint, not yet peer reviewed",
            sourceIds: ["han-2026"],
          },
        ],
      },
      {
        id: "brain",
        title: "The brain",
        status: "Shown in the laboratory",
        rows: [
          {
            id: "worms",
            year: 2015,
            text: "Worms still knew a scent learned before the cold.",
            scope: "One small study, in a worm a millimeter long",
            sourceIds: ["vita-more-2015"],
          },
          {
            id: "wiring",
            year: 2018,
            text: "A pig’s brain kept its wiring, down to the synapse.",
            scope: "The whole brain, with a fixative that cannot be undone, so for study only",
            sourceIds: ["song-fahy-2015", "bpf-2018"],
          },
          {
            id: "organoids",
            year: 2024,
            text: "Lab-grown human brain tissue kept its activity.",
            scope: "Organoids, frozen and thawed",
            sourceIds: ["xue-2024"],
          },
          {
            id: "whole-brain",
            year: 2026,
            text: "Rabbit brains, and samples of one human brain, kept their fine structure as glass.",
            scope: "No fixative; cells shrunken but mostly whole; a preprint, not yet peer reviewed",
            sourceIds: ["fahy-2026"],
          },
          {
            id: "slices",
            year: 2026,
            text: "Slices of mouse brain worked again.",
            scope: "Fresh slices, tested over hours; a cellular model of memory was largely kept",
            sourceIds: ["german-2026"],
          },
        ],
      },
    ],
    frontier: {
      title: "A whole person",
      status: "The frontier",
      lede: "Four things would have to be solved before anyone could be revived.",
      open: "Open",
      today: "So far",
      problems: [
        {
          id: "rewarming",
          text: "Warm a whole body evenly, without ice or cracks.",
          today: "two liters of solution, rat and rabbit kidneys and, in a preprint, pig kidneys the size of ours.",
          sourceIds: ["gangwar-2025", "han-2023", "wowk-2025", "han-2026"],
        },
        {
          id: "chemistry",
          text: "Keep ice out with a solution that does no harm.",
          today: "a gentler mixture brought rat kidneys back from glass to full function.",
          sourceIds: ["best-2015", "han-2023"],
        },
        {
          id: "repair",
          text: "Mend every injury, and whatever caused death.",
          today: "in 2025, an infant was treated with gene editing made for his own mutation.",
          sourceIds: ["best-2008", "fahy-1990", "musunuru-2025"],
        },
        {
          id: "knowing",
          text: "Know how much of a person the brain still holds.",
          today: "wiring kept, slices working again. Never yet both in one whole brain.",
          sourceIds: ["bpf-2018", "german-2026"],
        },
      ],
      link: { href: "/research", label: "See what our research is asking" },
    },
  },

  memory: {
    title: "What a memory is made of.",
    text: "For some operations on the aorta, people are cooled until the brain falls silent. Tested afterward, their memory had fared no worse than that of patients kept warmer. So memory does not need the current to stay on. It is thought to be structure: which cells connect, and how strongly.",
    close: "That is why everything on this page is about holding structure still.",
    sourceIds: ["stecker-2001a", "chau-2013", "best-2008"],
    drawing: {
      warm: "37 °C",
      cold: "About 18 °C: silence",
      rewarmed: "37 °C again",
      caption: "Electrical activity of the brain as a person is cooled for surgery and rewarmed. A drawing, after Stecker 2001.",
      sourceIds: ["stecker-2001a", "stecker-2001b"],
    },
    link: { href: "/science/spudcell", label: "What a man-made cell says about life itself" },
  },

  closing: {
    title: "Check our work.",
    body: "Pick any line on this page, and we will go through it with you and your physician.",
    action: "Request a private consultation",
    secondary: { href: "/how-it-works", label: "Everything that happens, in order" },
  },

  // In the order the page first cites them.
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
      id: "esa-2013",
      authors: "European Space Agency",
      year: 2013,
      title: "Planck reveals an almost perfect Universe",
      venue: "ESA, March 21, 2013",
      url: "https://www.esa.int/Science_Exploration/Space_Science/Planck/Planck_reveals_an_almost_perfect_Universe",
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
      id: "stecker-2001a",
      authors: "Stecker MM, Cheung AT, Pochettino A, Kent GP, Patterson T, Weiss SJ, Bavaria JE",
      year: 2001,
      title:
        "Deep hypothermic circulatory arrest: I. Effects of cooling on electroencephalogram and evoked potentials",
      venue: "The Annals of Thoracic Surgery 71(1):14–21",
      url: "https://doi.org/10.1016/s0003-4975(00)01592-7",
    },
    {
      id: "stecker-2001b",
      authors: "Stecker MM, Cheung AT, Pochettino A, Kent GP, Patterson T, Weiss SJ, Bavaria JE",
      year: 2001,
      title:
        "Deep hypothermic circulatory arrest: II. Changes in electroencephalogram and evoked potentials during rewarming",
      venue: "The Annals of Thoracic Surgery 71(1):22–28",
      url: "https://doi.org/10.1016/s0003-4975(00)02021-x",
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
      id: "rall-fahy-1985",
      authors: "Rall WF, Fahy GM",
      year: 1985,
      title:
        "Ice-free cryopreservation of mouse embryos at −196 °C by vitrification",
      venue: "Nature 313(6003):573–575",
      url: "https://doi.org/10.1038/313573a0",
    },
    {
      id: "asrm-2013",
      authors:
        "Practice Committees of the American Society for Reproductive Medicine and the Society for Assisted Reproductive Technology",
      year: 2013,
      title: "Mature oocyte cryopreservation: a guideline",
      venue: "Fertility and Sterility 99(1):37–43",
      url: "https://doi.org/10.1016/j.fertnstert.2012.09.028",
    },
    {
      id: "rienzi-2017",
      authors:
        "Rienzi L, Gracia C, Maggiulli R, LaBarbera AR, Kaser DJ, Ubaldi FM, Vanderpoel S, Racowsky C",
      year: 2017,
      title:
        "Oocyte, embryo and blastocyst cryopreservation in ART: systematic review and meta-analysis comparing slow-freezing versus vitrification to produce evidence for the development of global guidance",
      venue: "Human Reproduction Update 23(2):139–155",
      url: "https://doi.org/10.1093/humupd/dmw038",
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
      id: "fahy-2009",
      authors: "Fahy GM, Wowk B, Pagotan R, et al.",
      year: 2009,
      title: "Physical and biological aspects of renal vitrification",
      venue: "Organogenesis 5(3):167–175",
      url: "https://doi.org/10.4161/org.5.3.9974",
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
      id: "wowk-2025",
      authors: "Wowk B, Ting A, Phan J, et al.",
      year: 2025,
      title: "55 MHz constant field dielectric warming of kidneys and ovaries cryopreserved by vitrification",
      venue: "Cryobiology 119:105257",
      url: "https://doi.org/10.1016/j.cryobiol.2025.105257",
    },
    {
      id: "han-2026",
      authors: "Han Z, Namsrai BE, Chimedtseren A, et al.",
      year: 2026,
      title:
        "Functional recovery of vitrified and nanowarmed human-scale pig kidneys",
      venue: "bioRxiv preprint, not peer reviewed",
      url: "https://doi.org/10.64898/2026.10.07.756990",
    },
    {
      id: "vita-more-2015",
      authors: "Vita-More N, Barranco D",
      year: 2015,
      title:
        "Persistence of long-term memory in vitrified and revived Caenorhabditis elegans",
      venue: "Rejuvenation Research 18(5):458–463",
      url: "https://doi.org/10.1089/rej.2014.1636",
    },
    {
      id: "song-fahy-2015",
      authors: "Song A, Fahy GM",
      year: 2015,
      title: "Aldehyde-stabilized cryopreservation",
      venue: "Cryobiology 71(3):448–458",
      url: "https://doi.org/10.1016/j.cryobiol.2015.09.003",
    },
    {
      id: "bpf-2018",
      authors: "Brain Preservation Foundation",
      year: 2018,
      title: "Large Mammal BPF Prize Winning Announcement",
      venue: "Press release, brainpreservation.org, March 2018",
      url: "https://www.brainpreservation.org/large-mammal-announcement/",
    },
    {
      id: "xue-2024",
      authors: "Xue W, Li H, Xu J, Yu X, Liu L, Liu H, Zhao R, Shao Z",
      year: 2024,
      title: "Effective cryopreservation of human brain tissue and neural organoids",
      venue: "Cell Reports Methods 4(5):100777",
      url: "https://doi.org/10.1016/j.crmeth.2024.100777",
    },
    {
      id: "fahy-2026",
      authors: "Fahy GM, Spindler R, Wowk BG, et al.",
      year: 2026,
      title: "Ultrastructural and histological cryopreservation of mammalian brains by vitrification",
      venue: "bioRxiv preprint, not peer reviewed",
      url: "https://doi.org/10.64898/2026.01.28.702375",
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
      id: "gangwar-2025",
      authors: "Gangwar L, Han Z, Scheithauer C, et al.",
      year: 2025,
      title:
        "Physical vitrification and nanowarming at liter-scale CPA volumes: toward organ cryopreservation",
      venue: "Nature Communications 16:8511",
      url: "https://doi.org/10.1038/s41467-025-63483-2",
    },
    {
      id: "best-2015",
      authors: "Best BP",
      year: 2015,
      title: "Cryoprotectant toxicity: facts, issues, and questions",
      venue: "Rejuvenation Research 18(5):422–436",
      url: "https://doi.org/10.1089/rej.2014.1656",
    },
    {
      id: "musunuru-2025",
      authors: "Musunuru K, Grandinette SA, Wang X, et al.",
      year: 2025,
      title: "Patient-specific in vivo gene editing to treat a rare genetic disease",
      venue: "New England Journal of Medicine 392(22):2235–2243",
      url: "https://doi.org/10.1056/NEJMoa2504747",
    },
    {
      id: "chau-2013",
      authors: "Chau KH, Friedman T, Tranquilli M, Elefteriades JA",
      year: 2013,
      title:
        "Deep hypothermic circulatory arrest effectively preserves neurocognitive function",
      venue: "The Annals of Thoracic Surgery 96(5):1553–1559",
      url: "https://doi.org/10.1016/j.athoracsur.2013.06.127",
    },
  ],
};
