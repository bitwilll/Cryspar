import type { HopeContent } from "./types";

/*
 * /hope: one argument in seven parts. The end has moved before; the cold
 * already keeps a good deal; nature got there first; four problems are left;
 * people have chosen this since 1967; and here is how to say so.
 *
 * For whoever edits this file:
 * - Every fact carries its sourceIds, and `sources` is in the order the page
 *   first cites them. Each was read, at least in abstract, except six checked
 *   through accounts of them: beck-1947 (in case-2018), kouwenhoven-1960 (its
 *   line is quoted in el-hai-2012), harvard-1968, presidents-commission-1981,
 *   nobel-medicine-1990 and nobel-medicine-2010.
 * - Kept off the moving line on purpose: BrainEx and OrganEx. At the end of a
 *   run of rescues they would read as the dead becoming restorable.
 * - Casgevy and the infant of 2025 are told by their measured results, never
 *   as cures. han-2026 is a preprint and says so wherever it appears.
 * - The things the cold keeps are drawn to scale from `mm`. The rat's kidney
 *   is sized from its weight, a hundredth of the pig's (han-2026).
 * - "One lifetime" holds while the moments span 1947 to 2025.
 * - Facts in the indicative, the future in the conditional. The experimental
 *   status is not stated here: the footer carries it.
 */
export const hope: HopeContent = {
  intro: {
    title: "Hope, with its reasons.",
    lede: "Wanting more time is not foolish. More than once in living memory, medicine has said that nothing could be done, and then done it. Here is when, with a source for every claim.",
    link: { href: "#the-line", label: "Begin in 1947" },
  },

  line: {
    anchor: "the-line",
    title: "The end has moved before.",
    lede: "Eight things that were final, and then were not. All of it fits inside one lifetime, much of it probably yours.",
    control: "Move along the horizon, from 1947 to 2025",
    moments: [
      {
        id: "heartbeat",
        year: 1947,
        stop: "A heartbeat",
        was: "A quivering heart could not be set right.",
        happened:
          "A boy of fourteen was on the operating table when his pulse stopped. His heart only quivered. His surgeon kept the blood moving by hand and tried what had never yet saved such a patient: an electric shock. The boy lived.",
        happenedSourceIds: ["beck-1947"],
        now: "The machine that does it now hangs on the wall in airports and schools.",
        nowSourceIds: ["fda-aed-2024"],
      },
      {
        id: "kidney",
        year: 1954,
        stop: "A kidney",
        was: "A failed kidney could not be replaced.",
        happened:
          "A leading scientist had held that transplants between people would forever fail. Then surgeons gave one identical twin a kidney from the other, and it worked.",
        happenedSourceIds: ["nobel-medicine-1990", "hatzinger-2016"],
        now: "In 2024, surgeons around the world transplanted more than 110,000 kidneys.",
        nowSourceIds: ["godt-2025"],
      },
      {
        id: "two-hands",
        year: 1960,
        stop: "Two hands",
        was: "To reach a stopped heart, you had to open the chest.",
        happened:
          "A graduate student testing a defibrillator noticed that the weight of its paddles on a dog’s chest raised the blood pressure. His team’s paper drew the conclusion: “All that is needed are two hands.”",
        happenedSourceIds: ["nist-2025", "kouwenhoven-1960", "el-hai-2012"],
        now: "In 40 US states, students learn it before they can finish high school.",
        nowSourceIds: ["aha-2024"],
      },
      {
        id: "definition",
        year: 1968,
        stop: "The definition",
        was: "Death was the moment the heart stopped.",
        happened:
          "A Harvard committee proposed a second test to stand beside it: a brain that has permanently stopped working, even in a body whose heart still beats.",
        happenedSourceIds: ["harvard-1968"],
        now: "By 1981, the model law for US states accepted either test. Even the definition had moved.",
        nowSourceIds: ["presidents-commission-1981"],
      },
      {
        id: "beginning",
        year: 1978,
        stop: "A beginning",
        was: "Every child had to begin inside a body.",
        happened:
          "After nine years of trying, her parents had Louise Brown, the first child conceived outside one.",
        happenedSourceIds: ["nobel-medicine-2010"],
        now: "By 2018, some ten to thirteen million children had begun the same way.",
        nowSourceIds: ["adamson-2025"],
      },
      {
        id: "cold",
        year: 1999,
        stop: "The cold",
        was: "Nobody chilled by accident to 13.7\u00a0°C had ever survived.",
        happened:
          "That was how cold a skier became after a fall trapped her under the ice in northern Norway. Doctors worked for nine hours, and she recovered well.",
        happenedSourceIds: ["gilbert-2000", "irish-times-2000"],
        now: "Surgeons cool some patients on purpose, and can stop the blood for up to 40 minutes while they work.",
        nowSourceIds: ["chau-2013"],
      },
      {
        id: "blood",
        year: 2023,
        stop: "Inherited blood",
        was: "No licensed medicine could edit the blood you inherited.",
        happened:
          "Britain licensed the first medicine made with CRISPR, for sickle cell disease. Of the 31 patients followed for long enough, 29 went at least a year without a severe pain crisis.",
        happenedSourceIds: ["mhra-2023", "fda-2023"],
        now: "Not ordinary yet. None of the others was, at first.",
      },
      {
        id: "one-child",
        year: 2025,
        stop: "One child",
        was: "Nobody had edited a gene for one child alone.",
        happened:
          "For one baby, doctors did: a gene editor built for his own mutation, given inside his body. Within seven weeks he could eat more protein, on half his starting dose of medicine.",
        happenedSourceIds: ["musunuru-2025"],
        now: "The results are early. In 2026, a trial opened to do the same for other children.",
        nowSourceIds: ["chop-2026"],
      },
    ],
    close: "A horizon is only as far as you can see from here.",
    link: { href: "/science/spudcell", label: "Is death inevitable at all?" },
  },

  cold: {
    anchor: "the-cold",
    title: "What the cold already keeps.",
    lede: "Everything here has been to deep cold and come back working. All of it is drawn to one scale, with a lens for the first three.",
    items: [
      {
        id: "egg",
        name: "A human egg",
        mm: 0.1,
        size: "0.1 mm",
        text: "About as small as the eye can make out. The first pregnancy from a frozen one was reported in 1986. By 2013, US fertility doctors no longer called it experimental.",
        sourceIds: ["utah-2026", "chen-1986", "asrm-2013"],
      },
      {
        id: "worm",
        name: "A worm, and its memory",
        mm: 1,
        size: "1 mm",
        text: "Taught a scent when young, then turned to glass and back, worms still knew it when they were grown.",
        scope: "One small study, 2015.",
        sourceIds: ["vita-more-2015"],
      },
      {
        id: "tissue",
        name: "Human brain tissue, grown in a laboratory",
        mm: 3,
        size: "3 mm",
        text: "Frozen and thawed, its cells went back to signaling in step. Reported in 2024.",
        sourceIds: ["xue-2024"],
      },
      {
        id: "rat-kidney",
        name: "A rat’s kidney",
        mm: 24,
        size: "2 cm",
        text: "Kept as glass for up to 100 days, warmed and transplanted. Each of five rats lived on one for the 30 days of the study.",
        sourceIds: ["han-2023"],
      },
      {
        id: "pig-kidney",
        name: "A pig’s kidney, about the size of yours",
        mm: 112,
        size: "11 cm",
        text: "Kept at −150\u00a0°C, warmed and transplanted. Three were followed for two hours, and each made urine at once.",
        scope: "Preprint, 2026. Not yet peer reviewed.",
        sourceIds: ["han-2026", "emamian-1993", "sampaio-1998"],
      },
    ],
    whole: "At this scale, a person would stand fifteen times as tall as that kidney.",
  },

  nature: {
    title: "Nature got there first.",
    items: [
      {
        id: "frogs",
        text: "Wood frogs in Alaska stay frozen for more than half the year, down to −18\u00a0°C. Then it is spring, and they get on with it.",
        sourceIds: ["larson-2014"],
      },
      {
        id: "tardigrade",
        text: "An Antarctic tardigrade, thawed after thirty years at −20\u00a0°C, went on to start a family.",
        sourceIds: ["tsujimoto-2016"],
      },
      {
        id: "worms",
        text: "Worms revived from Siberian permafrost had lain dormant for some 46,000 years. When they went in, there were still Neanderthals in Europe.",
        sourceIds: ["shatilovich-2023", "higham-2014"],
      },
    ],
    alt: "A tardigrade in clear glass: a plump body on eight short legs with fine claws, and a small clutch of eggs inside it, one of them lit.",
    caption: "A tardigrade, very much larger than life. A real one is half a millimeter long.",
    captionSourceIds: ["natgeo-2026"],
  },

  frontier: {
    anchor: "frontier",
    title: "Four good problems.",
    lede: "Between that kidney and a whole person stand four hard problems. Solving any one of them would change medicine.",
    alt: "A person in clear glass, standing, with one small kidney lit inside them.",
    caption: "The same kidney, to scale, inside a whole person.",
    problems: [
      {
        id: "warm",
        title: "Warm something large, evenly.",
        body: "Warmed unevenly, glass cracks or turns to ice. In 2017, a third of a cup of it was warmed evenly from within, by magnetic particles. By 2026, in a preprint, it was a whole pig’s kidney.",
        sourceIds: ["manuchehrabadi-2017", "han-2026"],
      },
      {
        id: "chemistry",
        title: "Find a gentler chemistry.",
        body: "The solution that keeps ice away is hard on cells, and slow to reach the middle of an organ. In 2023, a gentler one brought rat kidneys back to full function. Our own research looks for the genes that help a cell bear it.",
        sourceIds: ["fahy-2009", "han-2023"],
      },
      {
        id: "read",
        title: "Learn to read what was\u00a0kept.",
        body: "What matters most is what a brain still holds. In 2026, slices of mouse brain came back from deep cold with the machinery of learning at work. With whole brains, that work has only begun.",
        sourceIds: ["german-2026"],
      },
      {
        id: "mend",
        title: "Learn to mend, cell by cell.",
        body: "The largest of the four. In 2025, a baby was treated with an editor built for one letter of his DNA. A whole body would ask for far more, and that is the other half of our work.",
        sourceIds: ["musunuru-2025"],
        link: { href: "/research", label: "See the other half" },
      },
    ],
  },

  lineage: {
    anchor: "lineage",
    title: "People have chosen this since 1967.",
    lede: "Two things were done for the first time that year. One has since become ordinary. The other is still open.",
    year: "1967",
    lines: [
      {
        id: "heart",
        first:
          "In Cape Town, a human heart was moved from one person to another. The patient lived for 18 days.",
        firstSourceIds: ["brink-cooper-2005"],
        now: "It is now done more than 4,600 times a year in the United States alone.",
        nowSourceIds: ["srtr-heart-2026"],
      },
      {
        id: "person",
        first: "A retired professor of psychology became the first person to be cryopreserved.",
        firstSourceIds: ["gwynne-2017"],
        now: "Nobody can say yet what comes of it. Fifty years on, more than 250 people were being kept the same way.",
        nowSourceIds: ["gwynne-2017"],
      },
    ],
    link: { href: "/the-choice", label: "Weigh both futures for yourself" },
  },

  words: {
    anchor: "words",
    title: "If someone asks you tonight.",
    lede: "Three sentences you are welcome to borrow.",
    lines: [
      "In one lifetime, a stopped heart went from the end to an emergency.",
      "They have kept a rat’s kidney as glass, warmed it, and a rat lived on it.",
      "I would rather leave the question open, and you are looked after either way.",
    ],
    link: { href: "/families", label: "How to tell the people you love" },
  },

  closing: {
    title: "Tomorrow is unwritten. Have a say in it.",
    body: "It begins with one private conversation, about whatever brought you here.",
  },

  sources: [
    {
      id: "beck-1947",
      authors: "Beck CS, Pritchard WH, Feil HS",
      year: 1947,
      title: "Ventricular fibrillation of long duration abolished by electric shock",
      venue: "JAMA 135(15):985–986",
      url: "https://doi.org/10.1001/jama.1947.62890150005007a",
    },
    {
      id: "fda-aed-2024",
      authors: "US Food and Drug Administration",
      year: 2024,
      title: "Automated external defibrillators (AEDs)",
      venue: "FDA.gov, content current as of October 22, 2024",
      url: "https://www.fda.gov/medical-devices/cardiovascular-devices/automated-external-defibrillators-aeds",
    },
    {
      id: "nobel-medicine-1990",
      authors: "The Nobel Assembly at Karolinska Institutet",
      year: 1990,
      title: "Press release: The Nobel Prize in Physiology or Medicine 1990",
      venue: "NobelPrize.org, October 1990",
      url: "https://www.nobelprize.org/prizes/medicine/1990/press-release/",
    },
    {
      id: "hatzinger-2016",
      authors: "Hatzinger M, Stastny M, Grützmacher P, Sohn M",
      year: 2016,
      title: "The history of kidney transplantation",
      venue: "Der Urologe A 55(10):1353–1359. In German, with an English abstract",
      url: "https://doi.org/10.1007/s00120-016-0205-3",
    },
    {
      id: "godt-2025",
      authors: "Global Observatory on Donation and Transplantation",
      year: 2025,
      title: "International report on organ donation and transplantation activities 2024",
      venue: "World Health Organization and Organización Nacional de Trasplantes, December 2025",
      url: "https://graphics.tts.org/2024-data-global-report.pdf",
    },
    {
      id: "nist-2025",
      authors: "Martin K",
      year: 2025,
      title: "Shocking history: how a NIST engineer helped create lifesaving CPR",
      venue: "Taking Measure, US National Institute of Standards and Technology, June 4, 2025",
      url: "https://www.nist.gov/blogs/taking-measure/shocking-history-how-nist-engineer-helped-create-lifesaving-cpr",
    },
    {
      id: "kouwenhoven-1960",
      authors: "Kouwenhoven WB, Jude JR, Knickerbocker GG",
      year: 1960,
      title: "Closed-chest cardiac massage",
      venue: "JAMA 173(10):1064–1067",
      url: "https://doi.org/10.1001/jama.1960.03020280004002",
    },
    {
      id: "el-hai-2012",
      authors: "El-Hai J",
      year: 2012,
      title:
        "Resuscitation for the masses: how the invention of CPR shifted the line between life and death",
      venue: "el-hai.com, August 20, 2012",
      url: "https://www.el-hai.com/blog/2012/08/20/resuscitation-for-the-masses-how-the-invention-of-cpr-shifted-the-line-between-life-and-death.html",
    },
    {
      id: "aha-2024",
      authors: "American Heart Association",
      year: 2024,
      title:
        "Decades of CPR leadership have enhanced American Heart Association’s lifesaving mission",
      venue: "Heart.org, reviewed June 5, 2024",
      url: "https://www.heart.org/en/around-the-aha/decades-of-cpr-leadership-have-enhanced-ahas-lifesaving-mission",
    },
    {
      id: "harvard-1968",
      authors:
        "Ad Hoc Committee of the Harvard Medical School to Examine the Definition of Brain Death",
      year: 1968,
      title: "A definition of irreversible coma",
      venue: "JAMA 205(6):337–340",
      url: "https://doi.org/10.1001/jama.1968.03140320031009",
    },
    {
      id: "presidents-commission-1981",
      authors:
        "President’s Commission for the Study of Ethical Problems in Medicine and Biomedical and Behavioral Research",
      year: 1981,
      title:
        "Defining Death: A Report on the Medical, Legal and Ethical Issues in the Determination of Death",
      venue: "US Government Printing Office, Washington DC, July 1981",
      url: "https://archive.org/details/definingdeathrep00unit",
    },
    {
      id: "nobel-medicine-2010",
      authors: "The Nobel Assembly at Karolinska Institutet",
      year: 2010,
      title: "Press release: The Nobel Prize in Physiology or Medicine 2010",
      venue: "NobelPrize.org, October 4, 2010",
      url: "https://www.nobelprize.org/prizes/medicine/2010/press-release/",
    },
    {
      id: "adamson-2025",
      authors: "Adamson GD, Creighton P, de Mouzon J, Zegers-Hochschild F, Dyer S, Chambers GM",
      year: 2025,
      title: "How many infants have been born with the help of assisted reproductive technology?",
      venue: "Fertility and Sterility 124(1):40–50",
      url: "https://doi.org/10.1016/j.fertnstert.2025.02.009",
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
      id: "irish-times-2000",
      authors: "The Irish Times",
      year: 2000,
      title: "Skier ‘brought back from dead’",
      venue: "The Irish Times, January 28, 2000",
      url: "https://www.irishtimes.com/news/skier-brought-back-from-dead-1.238631",
    },
    {
      id: "chau-2013",
      authors: "Chau KH, Friedman T, Tranquilli M, Elefteriades JA",
      year: 2013,
      title: "Deep hypothermic circulatory arrest effectively preserves neurocognitive function",
      venue: "The Annals of Thoracic Surgery 96(5):1553–1559",
      url: "https://doi.org/10.1016/j.athoracsur.2013.06.127",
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
      id: "musunuru-2025",
      authors: "Musunuru K, Grandinette SA, Wang X, et al.",
      year: 2025,
      title: "Patient-specific in vivo gene editing to treat a rare genetic disease",
      venue: "New England Journal of Medicine 392(22):2235–2243",
      url: "https://doi.org/10.1056/NEJMoa2504747",
    },
    {
      id: "chop-2026",
      authors: "Children’s Hospital of Philadelphia",
      year: 2026,
      title: "Study of LNP.UCD.ABE in patients with urea cycle disorders",
      venue: "ClinicalTrials.gov NCT07667387, updated August 26, 2026",
      url: "https://clinicaltrials.gov/study/NCT07667387",
    },
    {
      id: "utah-2026",
      authors: "Genetic Science Learning Center, University of Utah",
      year: 2026,
      title: "Cell size and scale",
      venue: "Learn.Genetics, read December 2026",
      url: "https://learn.genetics.utah.edu/content/cells/scale/",
    },
    {
      id: "chen-1986",
      authors: "Chen C",
      year: 1986,
      title: "Pregnancy after human oocyte cryopreservation",
      venue: "The Lancet 327(8486):884–886",
      url: "https://doi.org/10.1016/S0140-6736(86)90989-X",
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
      id: "emamian-1993",
      authors: "Emamian SA, Nielsen MB, Pedersen JF, Ytte L",
      year: 1993,
      title:
        "Kidney dimensions at sonography: correlation with age, sex, and habitus in 665 adult volunteers",
      venue: "American Journal of Roentgenology 160(1):83–86",
      url: "https://doi.org/10.2214/ajr.160.1.8416654",
    },
    {
      id: "sampaio-1998",
      authors: "Sampaio FJ, Pereira-Sampaio MA, Favorito LA",
      year: 1998,
      title: "The pig kidney as an endourologic model: anatomic contribution",
      venue: "Journal of Endourology 12(1):45–50",
      url: "https://doi.org/10.1089/end.1998.12.45",
    },
    {
      id: "natgeo-2026",
      authors: "National Geographic",
      year: 2026,
      title: "Tardigrade",
      venue: "National Geographic animal facts, read December 2026",
      url: "https://www.nationalgeographic.com/animals/invertebrates/facts/tardigrades-water-bears",
    },
    {
      id: "larson-2014",
      authors: "Larson DJ, Middle L, Vu H, Zhang W, Serianni AS, Duman J, Barnes BM",
      year: 2014,
      title:
        "Wood frog adaptations to overwintering in Alaska: new limits to freezing tolerance",
      venue: "Journal of Experimental Biology 217(12):2193–2200",
      url: "https://doi.org/10.1242/jeb.101931",
    },
    {
      id: "tsujimoto-2016",
      authors: "Tsujimoto M, Imura S, Kanda H",
      year: 2016,
      title:
        "Recovery and reproduction of an Antarctic tardigrade retrieved from a moss sample frozen for over 30 years",
      venue: "Cryobiology 72(1):78–81",
      url: "https://doi.org/10.1016/j.cryobiol.2015.12.003",
    },
    {
      id: "shatilovich-2023",
      authors: "Shatilovich A, Gade VR, Pippel M, et al.",
      year: 2023,
      title:
        "A novel nematode species from the Siberian permafrost shares adaptive mechanisms for cryptobiotic survival with C. elegans dauer larva",
      venue: "PLOS Genetics 19(7):e1010798",
      url: "https://doi.org/10.1371/journal.pgen.1010798",
    },
    {
      id: "higham-2014",
      authors: "Higham T, Douka K, Wood R, et al.",
      year: 2014,
      title: "The timing and spatiotemporal patterning of Neanderthal disappearance",
      venue: "Nature 512(7514):306–309",
      url: "https://doi.org/10.1038/nature13621",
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
      id: "fahy-2009",
      authors: "Fahy GM, Wowk B, Pagotan R, et al.",
      year: 2009,
      title: "Physical and biological aspects of renal vitrification",
      venue: "Organogenesis 5(3):167–175",
      url: "https://doi.org/10.4161/org.5.3.9974",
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
      id: "brink-cooper-2005",
      authors: "Brink JG, Cooper DKC",
      year: 2005,
      title:
        "Heart transplantation: the contributions of Christiaan Barnard and the University of Cape Town/Groote Schuur Hospital",
      venue: "World Journal of Surgery 29(8):953–961",
      url: "https://doi.org/10.1007/s00268-005-0154-2",
    },
    {
      id: "srtr-heart-2026",
      authors: "Colvin MM, Smith JM, Stomberski CT, et al.",
      year: 2026,
      title: "OPTN/SRTR 2024 annual data report: heart",
      venue: "American Journal of Transplantation 26(8S1):S367–S473",
      url: "https://doi.org/10.1016/j.ajt.2026.05.723",
    },
    {
      id: "gwynne-2017",
      authors: "Gwynne P",
      year: 2017,
      title: "Preserving bodies in a deep freeze: 50 years later",
      venue: "Inside Science, American Institute of Physics, January 12, 2017",
      url: "https://www.aip.org/inside-science/preserving-bodies-in-a-deep-freeze-50-years-later",
    },
  ],
};
