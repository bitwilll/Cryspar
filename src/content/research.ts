import type { ResearchContent } from "./types";

/**
 * Research page: the gene-editing research program. The intro lede also opens
 * the research section on the home page, which shows each aim's title,
 * question and maturity.
 *
 * Notes for whoever edits this file:
 * - Aims are written as directions and questions. Do not turn any of them
 *   into a result, a finding or a timeline unless Cryspar has published it.
 * - "maturity" and "maturityNote" describe the wider field, not Cryspar.
 * - The pace steps are the wider field's history, drawn on a true scale of
 *   years. Describe Casgevy and the 2025 infant by their measured results and
 *   never call either a cure. Use "first" only where the source does.
 * - Editing inside the body is in clinical trials, not yet routine medicine.
 *   Wherever gillmore-2021 is cited, the page also states the therapy's
 *   2025 safety holds, the patient's death and the lifting of both holds in
 *   early 2026 (January and March), as aabb-2025, biospace-2026 and
 *   intellia-2026 report them. Check the status of those trials before
 *   changing that sentence.
 * - The principles are proposals for the founder to review. They name no
 *   committee, person or date on purpose.
 * - The intro's last sentence, that part of every membership fee funds this
 *   research, restates membership.ts (feeCovers, "Gene-editing research").
 *   If the fee terms change there, change it here too.
 * - The section headings live in `headings`, so every line of copy on the
 *   page is in this file. Ledes say why a section matters to the reader;
 *   they make no claim the section itself does not source.
 * - The zoom (body, cell, DNA) follows the primer and is told in plain words.
 *   Its "medicine today" facts restate the primer's sources; it never says or
 *   implies that editing would revive anyone, and its future is conditional.
 * - Sources are listed in the order of their first citation on the page, so
 *   the citation numbers run in reading order. Every source is cited at least
 *   once. Links and bibliographic details were checked on 2026-11-28 and
 *   2026-12-12.
 */
export const research: ResearchContent = {
  intro: {
    title: "What gene editing could do for preservation",
    lede: "Preservation holds the body still; repair would come after, and one tool it could draw on is moving fast. Gene editing went from a 2012 discovery to a licensed medicine in eleven years. Part of every membership fee funds our own research into how it could help.",
  },

  primer: [
    {
      text: "CRISPR is a way to change DNA at a chosen place. It was adapted from a defense system that bacteria use against viruses. A protein called Cas9 cuts the DNA, and a short guide made of RNA, a close chemical cousin of DNA, steers it to the right sequence. Two newer tools change DNA without cutting through both of its strands: base editing rewrites a single letter, and prime editing writes small corrections.",
      sourceIds: ["jinek-2012", "komor-2016", "anzalone-2019"],
    },
    {
      text: "The first licensed CRISPR medicine is exagamglogene autotemcel, sold as Casgevy, for sickle cell disease and transfusion-dependent beta-thalassemia, two inherited blood disorders. Doctors collect a patient’s own blood stem cells, edit them in a laboratory and return them after chemotherapy. Editing inside the body has reached clinical trials. In 2025, an infant was treated with a base editor built for his own mutation, given inside his body.",
      sourceIds: ["mhra-2023", "fda-2023", "gillmore-2021", "musunuru-2025"],
    },
  ],

  zoom: {
    title: "Where gene editing comes in",
    plain: {
      text: "Gene editing means changing DNA, the instructions inside the body’s cells, at one chosen place. It already treats two inherited blood disorders. Our research asks whether it could help preservation, and what it could offer the medicine of the future.",
      sourceIds: ["mhra-2023", "fda-2023"],
    },
    steps: [
      {
        id: "body",
        title: "The whole body",
        text: "Preservation cares for the whole body at once, as the stages on the science page show. Gene editing works at a far smaller scale, inside the cells the body is built from.",
        sourceIds: [],
        label: "A plain outline of a human figure, the same as in the stages of preservation, with a small ring marking one place in the chest.",
      },
      {
        id: "cell",
        title: "One cell",
        text: "Nearly every cell carries its own copy of the body’s DNA, its genome, in a compartment called the nucleus. A complete human genome was first read from end to end in 2022.",
        sourceIds: ["nurk-2022"],
        label: "One cell, enlarged: a round cell with its nucleus inside, and a small ring marking the DNA in the nucleus.",
      },
      {
        id: "dna",
        title: "One place in the DNA",
        text: "Gene editing changes DNA at one chosen place: a short guide steers a protein to the matching letters. A licensed medicine edits a patient’s own blood stem cells this way, and in 2025 an infant was treated with an editor built for his own mutation.",
        sourceIds: ["jinek-2012", "mhra-2023", "fda-2023", "musunuru-2025"],
        label: "A short length of DNA, enlarged: two strands twisting around each other, joined by rungs, with one chosen place marked by a point of light.",
      },
    ],
    asks: {
      text: "Our research asks which genes help human cells withstand cold and cryoprotectants, how to measure more precisely what survives, and what a member’s genome and stored cells could offer future medicine. Repair, if it ever becomes possible, would take more than editing; gene editing might help build some of the tools it would need.",
      sourceIds: [],
    },
    label:
      "A human figure with a small ring in the chest, enlarged to show one cell and its nucleus, then enlarged again to show a short length of DNA with one chosen place on it marked by a point of light.",
    link: { href: "#questions", label: "The four questions our research is pursuing" },
  },

  pace: {
    steps: [
      {
        id: "cas9",
        year: 2012,
        title: "Cas9, steered to a chosen place",
        body: "Researchers showed that the Cas9 enzyme, guided by a single engineered RNA, cuts DNA at a chosen site: the foundation of today’s CRISPR medicine.",
        sourceIds: ["jinek-2012"],
      },
      {
        id: "base-editing",
        year: 2016,
        title: "A single letter, changed",
        body: "Researchers reported base editing, which changes a single letter of DNA at a chosen place without cutting through both of its strands.",
        sourceIds: ["komor-2016"],
      },
      {
        id: "prime-editing",
        year: 2019,
        title: "Search and replace, for DNA",
        body: "Prime editing followed: a way to write small corrections into DNA, like a search and replace, again without cutting through both strands.",
        sourceIds: ["anzalone-2019"],
      },
      {
        id: "nobel",
        year: 2020,
        title: "A Nobel Prize, eight years on",
        body: "Emmanuelle Charpentier and Jennifer Doudna received the Nobel Prize in Chemistry for CRISPR/Cas9 genome editing. The Royal Swedish Academy of Sciences noted it was already contributing to new cancer therapies.",
        sourceIds: ["nobel-chemistry-2020"],
      },
      {
        id: "inside-the-body",
        year: 2021,
        title: "Editing inside the body",
        body: "One infusion edited a gene inside six patients, cutting a disease-causing protein by up to 96%. In 2025, its late-stage trials were paused after a patient’s severe liver injury; the patient later died. Regulators lifted both pauses in early 2026.",
        sourceIds: ["gillmore-2021", "aabb-2025", "biospace-2026", "intellia-2026"],
      },
      {
        id: "first-medicine",
        year: 2023,
        title: "The first licensed CRISPR medicine",
        body: "Regulators in the UK and US approved Casgevy for sickle cell disease. In the pivotal study, 29 of 31 evaluable patients were free of severe pain crises for at least 12 months in a row.",
        scope: "Cells are edited outside the body, then returned.",
        sourceIds: ["mhra-2023", "fda-2023"],
      },
      {
        id: "one-child",
        year: 2025,
        title: "Built for one child",
        body: "A baby with a rare, often fatal metabolic disease was treated inside his body with a base editor built for his own mutation. Within seven weeks he could eat more protein on half his starting dose of a nitrogen-clearing medicine.",
        scope: "One child, early results.",
        sourceIds: ["musunuru-2025"],
      },
      {
        id: "faster-path",
        year: 2026,
        title: "A faster path, proposed",
        body: "The US FDA proposed a framework to speed the development of genome-editing and RNA therapies built for individual patients with ultra-rare diseases, where randomized trials are not feasible.",
        scope: "Draft guidance; the final policy may differ.",
        sourceIds: ["fda-2026"],
      },
    ],
    close:
      "These are milestones in science and medicine. They show how far one discovery has traveled in fourteen years, from a bacterial enzyme to treatments given inside the body.",
  },

  aims: [
    {
      id: "cold-tolerance",
      title: "What protects hibernators from cold",
      question:
        "What lets the cells of hibernating animals survive cold that damages human cells?",
      approach:
        "Some hibernating mammals cool their bodies below 10 °C and recover without injury. In human cells, the same cold can break down the scaffolding that holds each cell in shape. Our program asks which genes and cell processes explain the difference between hibernating and other species, and whether switching particular human genes on or off changes how human cells withstand cold and rewarming.",
      maturity: "early",
      maturityNote:
        "Stem cells from a hibernating squirrel, and studies of how cold injures human cells, have given first laboratory results.",
      sourceIds: ["ou-2018", "hattori-2017"],
    },
    {
      id: "cryoprotectant-tolerance",
      title: "Tolerance to cryoprotectants",
      question:
        "Which genes change how well human cells tolerate cryoprotectants?",
      approach:
        "Cryoprotectants are the chemicals that let tissue turn to glass instead of ice, a process called vitrification. At the strengths needed, they are also toxic to cells. Gene-editing screens are a standard way to learn which genes affect how cells survive a given stress. Our program asks whether such screens can find genes that make human cells more or less tolerant of these chemicals, and why.",
      maturity: "early",
      maturityNote:
        "Genome-wide screens are routine. In a 2003 mouse study, injecting RNA for a water channel raised egg survival after cryopreservation.",
      sourceIds: ["shalem-2014", "edashige-2003"],
    },
    {
      id: "test-systems",
      title: "Better test systems",
      question:
        "How can we measure more precisely what survives vitrification and rewarming?",
      approach:
        "Better preservation starts with better measurement. Candidate test systems include human cell lines engineered to report their own health, organoids, which are small lab-grown versions of organ tissue, and thin tissue slices. Precise editing tools can be used to build such reporter cells. Our program asks which of these test systems best predicts what survives rewarming.",
      maturity: "early",
      maturityNote:
        "Precise base and prime editing tools exist. In 2023, vitrified rat kidneys were rewarmed, transplanted into rats and sustained life.",
      sourceIds: ["han-2023", "komor-2016", "anzalone-2019"],
    },
    {
      id: "genome-and-cell-banking",
      title: "Genome and cell banking",
      question:
        "What reference material from a member could be useful to future medicine?",
      approach:
        "Our program asks how a member’s genome could be sequenced and their living cells stored, with consent, for future researchers. The first licensed CRISPR medicine starts from a patient’s own cells, and adult cells can be turned back into stem cells. A genome is a reference, not a replacement: it holds no memories, and stored cells are not a copy of anyone, but a resource future medicine could draw on.",
      maturity: "demonstrated",
      maturityNote:
        "A complete human genome was sequenced in 2022; adult cells became stem cells in 2007. Use after preservation is an open question.",
      sourceIds: ["nurk-2022", "takahashi-2007", "mhra-2023", "fda-2023"],
    },
  ],

  frontier: [
    {
      id: "repair",
      title: "Repair would take more than editing",
      body: "Gene editing changes the instructions written in DNA. It does not mend cells injured by lack of oxygen, by cryoprotectant toxicity or by cracking during cooling. Repair across a whole body is the frontier, and gene editing may help build some of the tools it would need.",
      sourceIds: [],
    },
    {
      id: "delivery",
      title: "It cannot yet reach every cell",
      body: "The first licensed CRISPR medicine edits cells outside the body and returns them. Trials of editing inside the body are under way, and precision remains an active safety focus. Reaching every cell of an adult body is the frontier ahead.",
      sourceIds: ["mhra-2023", "gillmore-2021", "biospace-2026"],
    },
    {
      id: "structure",
      title: "Memory lives in structure",
      body: "Memory and identity seem to live in the brain’s physical structure, not in genes alone, so preservation aims to hold that structure still; editing DNA would not rebuild it. How much of it a whole brain keeps is one of the field’s central questions; how to measure what survives vitrification is one of ours.",
      sourceIds: [],
    },
  ],

  principles: [
    {
      title: "No heritable genome editing",
      body: "We will not edit human embryos, eggs or sperm, and we will not carry out any human genome editing that could be passed to future generations. We will confine our research to cells and tissues outside the body.",
    },
    {
      title: "Consent you can withdraw",
      body: "We will use a member’s genome, data and samples only with their explicit consent, and only for purposes they have agreed to. Members will be able to withdraw consent at any time, and we will say plainly what withdrawal can and cannot undo.",
    },
    {
      title: "Publish what we find",
      body: "We will publish our methods and any results, including negative results and experiments that do not work. Findings that are not shared cannot be checked, and a young field moves fastest when it knows what fails as well as what works.",
    },
    {
      title: "Independent ethical review",
      body: "We will submit research that involves human cells, samples or data to independent ethical review before it begins. We will follow the law of each country where the work takes place, and will report what the reviewers ask us to change.",
    },
  ],

  headings: {
    primer: { title: "What gene editing is, and what it already does" },
    pace: {
      title: "Eleven years from discovery to medicine",
      lede: "Preservation is a way of giving medicine time. Here is what one field has done since 2012, drawn to scale, every step with its source.",
    },
    questions: {
      title: "Four questions we are pursuing, and why",
      lede: "Three aim at what preservation still needs: less injury from cold and cryoprotectants, and better measures of what survives. The fourth asks what future medicine could use. Beside each, how far the field has come.",
      link: { href: "/science#open-problems", label: "See the four open problems in preservation" },
    },
    frontier: {
      title: "What gene editing cannot do yet",
      lede: "The limits matter as much as the pace. Here are three frontiers the field has yet to cross, and where the work stands on each.",
    },
    principles: {
      title: "How the research is conducted",
      lede: "The rules we hold ourselves to, whatever the science turns out to allow.",
    },
  },

  closing: {
    body: "A private consultation is one conversation with no obligation. Ask about the research, or anything else here, and bring your physician or anyone whose judgment you trust.",
    secondary: { href: "/the-choice", label: "See how a plan provides for both\u00a0futures" },
  },

  sources: [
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
      id: "komor-2016",
      authors: "Komor AC, Kim YB, Packer MS, Zuris JA, Liu DR",
      year: 2016,
      title:
        "Programmable editing of a target base in genomic DNA without double-stranded DNA cleavage",
      venue: "Nature 533(7603):420–424",
      url: "https://doi.org/10.1038/nature17946",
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
      id: "gillmore-2021",
      authors: "Gillmore JD, Gane E, Taubel J, et al.",
      year: 2021,
      title: "CRISPR-Cas9 in vivo gene editing for transthyretin amyloidosis",
      venue: "New England Journal of Medicine 385(6):493–502",
      url: "https://doi.org/10.1056/NEJMoa2107454",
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
      id: "nurk-2022",
      authors: "Nurk S, Koren S, Rhie A, et al.",
      year: 2022,
      title: "The complete sequence of a human genome",
      venue: "Science 376(6588):44–53",
      url: "https://doi.org/10.1126/science.abj6987",
    },
    {
      id: "nobel-chemistry-2020",
      authors: "The Royal Swedish Academy of Sciences",
      year: 2020,
      title: "Press release: The Nobel Prize in Chemistry 2020",
      venue: "NobelPrize.org, 7 October 2020",
      url: "https://www.nobelprize.org/prizes/chemistry/2020/press-release/",
    },
    {
      id: "aabb-2025",
      authors: "AABB",
      year: 2025,
      title:
        "FDA places clinical hold on Intellia’s gene therapy trials following patient hospitalization",
      venue: "AABB News, November 3, 2025",
      url: "https://www.aabb.org/news-resources/news/article/2025/11/03/fda-places-clinical-hold-on-intellia-s-gene-therapy-trials-following-patient-hospitalization",
    },
    {
      id: "biospace-2026",
      authors: "Samorodnitsky D",
      year: 2026,
      title: "FDA lifts one of two clinical holds on Intellia’s ATTR gene editing program",
      venue: "BioSpace, January 27, 2026",
      url: "https://www.biospace.com/fda/fda-lifts-one-of-two-clinical-holds-on-intellias-attr-gene-editing-program",
    },
    {
      id: "intellia-2026",
      authors: "Intellia Therapeutics",
      year: 2026,
      title:
        "Intellia Therapeutics announces FDA lift of clinical hold on MAGNITUDE Phase 3 clinical trial in ATTR-CM",
      venue: "Company press release, March 2, 2026 (SEC Form 8-K, Exhibit 99.2)",
      url: "https://www.sec.gov/Archives/edgar/data/1652130/000119312526084309/d101756dex992.htm",
    },
    {
      id: "fda-2026",
      authors: "US Food and Drug Administration",
      year: 2026,
      title:
        "FDA launches framework for accelerating development of individualized therapies for ultra-rare diseases",
      venue: "FDA press announcement, February 23, 2026",
      url: "https://www.fda.gov/news-events/press-announcements/fda-launches-framework-accelerating-development-individualized-therapies-ultra-rare-diseases",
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
      id: "hattori-2017",
      authors:
        "Hattori K, Ishikawa H, Sakauchi C, Takayanagi S, Naguro I, Ichijo H",
      year: 2017,
      title: "Cold stress-induced ferroptosis involves the ASK1-p38 pathway",
      venue: "EMBO Reports 18(11):2067–2078",
      url: "https://doi.org/10.15252/embr.201744228",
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
      id: "edashige-2003",
      authors: "Edashige K, Yamaji Y, Kleinhans FW, Kasai M",
      year: 2003,
      title:
        "Artificial expression of aquaporin-3 improves the survival of mouse oocytes after cryopreservation",
      venue: "Biology of Reproduction 68(1):87–94",
      url: "https://doi.org/10.1095/biolreprod.101.002394",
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
