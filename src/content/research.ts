import type { ResearchContent } from "./types";

/*
 * /research: the other half. What repair would have to do; gene editing,
 * understood by changing one letter; three fields on one scale of years; our
 * four questions; and the rules the work keeps.
 *
 * For whoever edits this file:
 * - Gene editing is research here: never a cure, never done to a member.
 *   Repair and revival stay in the conditional.
 * - Our questions are questions. Do not turn one into a result unless Cryspar
 *   has published it. The rules are proposals for the founder to confirm; they
 *   name no committee, person or date on purpose.
 * - "Part of every membership fee" restates membership.ts. If the fee changes
 *   there, change it here.
 * - `letter.strand` is the real opening of the HBB coding sequence
 *   (NM_000518.5) with the sickle cell letter in place: GAG reads GTG. The
 *   guide is shortened to nine letters, and the note says so.
 * - The in-body trial of 2021 (gillmore-2021) is left out on purpose: it would
 *   need its 2025 hold, the patient's death and the lifting of the hold beside it.
 * - `sources` is in the order the page first cites them. Each was read, at least
 *   in abstract, in December 2026.
 */
export const research: ResearchContent = {
  intro: {
    title: "Preserving is half\u00a0of\u00a0it. Repair\u00a0is the\u00a0rest.",
    lede: "Deep cold can hold a body still. Bringing anyone back would take medicine that can mend it, cell by cell. That is what our research is for, and part of every membership fee pays for it.",
    link: { href: "#one-letter", label: "Change one letter of DNA" },
  },

  scale: {
    title: "What repair would have to do.",
    lede: "The illness, the minutes without oxygen, the marks of preservation itself: all of it would have to be undone, and almost everywhere at once.",
    figure: "30,000,000,000,000",
    figureName: "Thirty trillion",
    figureText:
      "cells in a human body, more or less. Mended one a second, they would take 950,000 years.",
    figureSourceIds: ["sender-2016"],
    already:
      "The encouraging part is that you already do this. Each of your cells meets tens of thousands of small injuries to its DNA every day, and has its own systems for finding and mending them.",
    alreadySourceIds: ["jackson-bartek-2009"],
  },

  letter: {
    anchor: "one-letter",
    title: "One letter in three billion.",
    lede: "The instructions for building you are written in four letters and run to three billion of them, with a copy in nearly every kind of cell you have. Gene editing means going to one place in that text and changing what it says.",
    ledeSourceIds: ["medlineplus-dna"],
    strand: "ATGGTGCATCTGACTCCTGTGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAAC",
    wrong: 19,
    right: "A",
    guide: { from: 15, length: 9 },
    control: "Slide the strand past the guide",
    searching: {
      text: "This is the opening of a gene for hemoglobin, the protein that carries oxygen in your blood. The short guide above it knows nine letters by heart. Slide the strand until all nine match.",
      sourceIds: ["medlineplus-hbb", "ncbi-hbb"],
    },
    close: "Eight of nine. Very close, and the wrong place. Keep going.",
    found: {
      text: "Nine out of nine. And here is the trouble: in sickle cell disease this one letter is a\u00a0T, where most people have an\u00a0A. That is enough to bend red blood cells out of shape.",
      sourceIds: ["medlineplus-hbb", "ncbi-hbb", "anzalone-2019"],
    },
    changed: {
      text: "Changed. In 2019 this very correction was made in human cells in a laboratory. The first CRISPR medicine, licensed for this disease in 2023, takes another route: it has a patient’s own blood cells make the hemoglobin we all had before birth.",
      sourceIds: ["anzalone-2019", "mhra-2023", "fda-2023"],
    },
    tally: "in 3 billion",
    find: "Find it for me",
    change: "Change the letter",
    again: "Start again",
    note: "This is a simple drawing. A real guide is longer, and has all three billion letters to search.",
  },

  fields: {
    anchor: "fields",
    title: "Three fields, moving at once.",
    lede: "Repair would need all three. Every point sits at the year it was reported, with its source. Look where they gather.",
    from: 2009,
    to: 2026,
    today: "Today",
    lanes: [
      {
        id: "organs",
        name: "Keeping organs",
        points: [
          {
            id: "rabbit-kidney",
            year: 2009,
            text: "A rabbit lives on a kidney that had been turned to glass and back.",
            sourceIds: ["fahy-2009"],
          },
          {
            id: "nanowarming",
            year: 2017,
            text: "A third of a cup of that glass is warmed evenly, by magnetic particles.",
            sourceIds: ["manuchehrabadi-2017"],
          },
          {
            id: "rat-kidneys",
            year: 2023,
            text: "Five rats live on kidneys kept as glass for up to 100 days.",
            sourceIds: ["han-2023"],
          },
          {
            id: "pig-kidneys",
            year: 2026,
            text: "Human-sized pig kidneys, kept as glass, make urine at once after transplant. Preprint, not yet peer reviewed.",
            kind: "preprint",
            sourceIds: ["han-2026"],
          },
        ],
      },
      {
        id: "brain",
        name: "Keeping the brain",
        points: [
          {
            id: "worm-memory",
            year: 2015,
            text: "Worms keep a memory through vitrification, in one small study.",
            sourceIds: ["vita-more-2015"],
          },
          {
            id: "brain-tissue",
            year: 2024,
            text: "Lab-grown human brain tissue is frozen and thawed, and signals again.",
            sourceIds: ["xue-2024"],
          },
          {
            id: "mouse-brain",
            year: 2026,
            text: "Slices of mouse brain signal again after deep cold, and their connections still strengthen with use.",
            sourceIds: ["german-2026"],
          },
        ],
      },
      {
        id: "editing",
        name: "Editing genes",
        points: [
          {
            id: "cas9",
            year: 2012,
            text: "A short guide steers a protein to cut DNA at a chosen place. CRISPR becomes a tool.",
            sourceIds: ["jinek-2012"],
          },
          {
            id: "first-medicine",
            year: 2023,
            text: "The first CRISPR medicine is licensed, for sickle cell disease.",
            sourceIds: ["mhra-2023"],
          },
          {
            id: "one-child",
            year: 2025,
            text: "One baby is treated with an editor built for his own mutation.",
            sourceIds: ["musunuru-2025"],
          },
        ],
      },
    ],
    link: { href: "/science/spudcell", label: "Also worth watching: a cell built from parts" },
  },

  questions: {
    anchor: "questions",
    title: "Four questions we are asking.",
    lede: "This is our part of the work. None of the four is settled yet, which is the reason to ask.",
    items: [
      {
        id: "cold",
        question: "What does a squirrel’s cell know about cold that ours does not?",
        body: "Ground squirrels cool to below 10\u00a0°C in hibernation and recover unhurt. In human nerve cells, the same cold breaks the inner scaffolding. We are asking which genes make the difference.",
        sourceIds: ["ou-2018"],
      },
      {
        id: "chemistry",
        question: "Which genes help a cell bear the solution that keeps ice away?",
        body: "In one small study, mouse eggs given an extra kind of water channel came through vitrification 74 percent of the time. Without it, none did. That was one gene. A screen can now test more than 18,000 at a time.",
        sourceIds: ["edashige-2003", "shalem-2014"],
      },
      {
        id: "measure",
        question: "How can we tell exactly what came through?",
        body: "Better keeping starts with better measuring. Cells can already be made to keep a diary of what happens to them, written into their own DNA. We ask which tests, in cells and in small lab-grown tissues, best predict what survives.",
        sourceIds: ["tang-liu-2018"],
      },
      {
        id: "file",
        question: "What should we keep on file for you?",
        body: "The first complete human genome was published in 2022. Adult human skin cells were first turned back into stem cells in 2007. Both could be kept for a member, with consent, for medicine that does not exist yet.",
        sourceIds: ["nurk-2022", "takahashi-2007"],
      },
    ],
  },

  rules: {
    title: "None of it is done to a member.",
    lede: "Our gene editing stays in cells and tissue outside the body. It is research, and it keeps four rules.",
    items: [
      { id: "publish", text: "We will publish what we find, including what fails." },
      {
        id: "heritable",
        text: "We will not edit embryos, eggs or sperm, or anything a child could inherit.",
      },
      {
        id: "consent",
        text: "We will use a member’s genome, cells or data only with their explicit consent, and stop when they withdraw it.",
      },
      {
        id: "review",
        text: "We will send work with human cells, samples or data to independent ethical review before it begins.",
      },
    ],
  },

  closing: {
    title: "The question needs\u00a0time. Time\u00a0can be\u00a0arranged.",
    body: "Ask us about any of the four questions in a private consultation, or add a fifth of your own.",
  },

  sources: [
    {
      id: "sender-2016",
      authors: "Sender R, Fuchs S, Milo R",
      year: 2016,
      title: "Revised estimates for the number of human and bacteria cells in the body",
      venue: "PLOS Biology 14(8):e1002533",
      url: "https://doi.org/10.1371/journal.pbio.1002533",
    },
    {
      id: "jackson-bartek-2009",
      authors: "Jackson SP, Bartek J",
      year: 2009,
      title: "The DNA-damage response in human biology and disease",
      venue: "Nature 461(7267):1071–1078",
      url: "https://doi.org/10.1038/nature08467",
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
      id: "medlineplus-hbb",
      authors: "US National Library of Medicine",
      year: 2024,
      title: "HBB gene: hemoglobin subunit beta",
      venue: "MedlinePlus Genetics, updated March 14, 2024",
      url: "https://medlineplus.gov/genetics/gene/hbb/",
    },
    {
      id: "ncbi-hbb",
      authors: "US National Center for Biotechnology Information",
      year: 2026,
      title: "Homo sapiens hemoglobin subunit beta (HBB), mRNA",
      venue: "Reference sequence NM_000518.5, read December 2026",
      url: "https://www.ncbi.nlm.nih.gov/nuccore/NM_000518.5",
    },
    {
      id: "anzalone-2019",
      authors: "Anzalone AV, Randolph PB, Davis JR, et al.",
      year: 2019,
      title:
        "Search-and-replace genome editing without double-strand breaks or donor DNA",
      venue: "Nature 576(7785):149–157",
      url: "https://doi.org/10.1038/s41586-019-1711-4",
    },
    {
      id: "mhra-2023",
      authors: "Medicines and Healthcare products Regulatory Agency",
      year: 2023,
      title:
        "MHRA authorises world-first gene therapy that aims to cure sickle-cell disease and transfusion-dependent β-thalassemia",
      venue: "GOV.UK press release, November 16, 2023",
      url: "https://www.gov.uk/government/news/mhra-authorises-world-first-gene-therapy-that-aims-to-cure-sickle-cell-disease-and-transfusion-dependent-thalassemia",
    },
    {
      id: "fda-2023",
      authors: "US Food and Drug Administration",
      year: 2023,
      title:
        "FDA approves first gene therapies to treat patients with sickle cell disease",
      venue: "FDA press announcement, December 8, 2023",
      url: "https://www.fda.gov/news-events/press-announcements/fda-approves-first-gene-therapies-treat-patients-sickle-cell-disease",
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
      id: "manuchehrabadi-2017",
      authors: "Manuchehrabadi N, Gao Z, Zhang J, et al.",
      year: 2017,
      title:
        "Improved tissue cryopreservation using inductive heating of magnetic nanoparticles",
      venue: "Science Translational Medicine 9(379):eaah4586",
      url: "https://doi.org/10.1126/scitranslmed.aah4586",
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
      id: "xue-2024",
      authors: "Xue W, Li H, Xu J, Yu X, Liu L, Liu H, Zhao R, Shao Z",
      year: 2024,
      title: "Effective cryopreservation of human brain tissue and neural organoids",
      venue: "Cell Reports Methods 4(5):100777",
      url: "https://doi.org/10.1016/j.crmeth.2024.100777",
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
      id: "jinek-2012",
      authors: "Jinek M, Chylinski K, Fonfara I, Hauer M, Doudna JA, Charpentier E",
      year: 2012,
      title:
        "A programmable dual-RNA–guided DNA endonuclease in adaptive bacterial immunity",
      venue: "Science 337(6096):816–821",
      url: "https://doi.org/10.1126/science.1225829",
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
      id: "ou-2018",
      authors: "Ou J, Ball JM, Luan Y, et al.",
      year: 2018,
      title:
        "iPSCs from a hibernator provide a platform for studying cold adaptation and its potential medical applications",
      venue: "Cell 173(4):851–863.e16",
      url: "https://doi.org/10.1016/j.cell.2018.03.010",
    },
    {
      id: "edashige-2003",
      authors: "Edashige K, Yamaji Y, Kleinhans FW, Kasai M",
      year: 2003,
      title:
        "Artificial expression of aquaporin-3 improves the survival of mouse oocytes after cryopreservation",
      venue: "Biology of Reproduction 68(1):87–94",
      url: "https://doi.org/10.1095/biolreprod.101.002394",
    },
    {
      id: "shalem-2014",
      authors: "Shalem O, Sanjana NE, Hartenian E, et al.",
      year: 2014,
      title: "Genome-scale CRISPR-Cas9 knockout screening in human cells",
      venue: "Science 343(6166):84–87",
      url: "https://doi.org/10.1126/science.1247005",
    },
    {
      id: "tang-liu-2018",
      authors: "Tang W, Liu DR",
      year: 2018,
      title: "Rewritable multi-event analog recording in bacterial and mammalian cells",
      venue: "Science 360(6385):eaap8992",
      url: "https://doi.org/10.1126/science.aap8992",
    },
    {
      id: "nurk-2022",
      authors: "Nurk S, Koren S, Rhie A, et al.",
      year: 2022,
      title: "The complete sequence of a human genome",
      venue: "Science 376(6588):44–53",
      url: "https://doi.org/10.1126/science.abj6987",
    },
    {
      id: "takahashi-2007",
      authors: "Takahashi K, Tanabe K, Ohnuki M, et al.",
      year: 2007,
      title:
        "Induction of pluripotent stem cells from adult human fibroblasts by defined factors",
      venue: "Cell 131(5):861–872",
      url: "https://doi.org/10.1016/j.cell.2007.11.019",
    },
  ],
};
