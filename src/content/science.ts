import type { ScienceContent } from "./types";

/*
 * Science page: the preservation procedure, what the evidence shows and the
 * frontier research is working on.
 *
 * Notes for whoever edits this file:
 * - Every claim here is about the published science, not about Cryspar. Do
 *   not add Cryspar results, equipment, timings or staff without the founder
 *   confirming them.
 * - The experimental status is stated in the site footer and on /disclosures,
 *   not on this page. Frame open questions as the frontier: the question,
 *   where the work stands, what would come next. Keep scope notes (species,
 *   scale, preprint) beside the claim, in a few words.
 * - Stage temperatures follow Best 2008: cooling to between 10 °C and 0 °C,
 *   rapid cooling from 0 °C to −130 °C, then slow cooling to −196 °C.
 * - The aldehyde-stabilized cryopreservation paper (Cryobiology 2015) was
 *   published under the first author’s former name. PubMed and Crossref now
 *   list the author as Song A, so the source below uses that name.
 * - The statement that a dewar needs no electricity is basic physics of a
 *   vacuum-insulated vessel; no single source below is cited for it.
 * - Han 2026 is a bioRxiv preprint, not peer reviewed. Its abstract reports
 *   urine production immediately after transplantation; press coverage says
 *   the kidneys were watched for two hours. Do not claim they sustained life.
 * - German 2026 (PNAS, March 2026) tested its slices over hours only, and one
 *   of three final whole-brain runs gave usable tissue. The authors judge the
 *   implications for cryonics limited. Cite it as 2026, never as the 2025
 *   preprint, and never as an answer to whether preservation keeps what makes
 *   a person.
 * - Xue 2024 cooled organoids and brain tissue to −80 °C and then into liquid
 *   nitrogen. That is freezing, not vitrification: say “frozen” or “thawed”.
 * - Song and Fahy 2015 and the Brain Preservation Foundation prizes
 *   (bpf-2018) used a fixative, glutaraldehyde. They show that brain
 *   structure can be kept, not a way to revive. The foundation endorses no
 *   provider. Never borrow its “mind uploading” framing. Wherever the
 *   fixative result appears, say beside it that the fixative cannot be
 *   undone, so it is a method for study only.
 * - The scale ladder holds only results in which the cold kept cells, tissue
 *   or organs. A fixative result stays off it, and the frontier is open sky
 *   above the last rung, drawn by ScaleLadder, never a rung of its own.
 * - Vita-More 2015 is one small, single-laboratory study in a
 *   millimeter-long worm. Present it as such and draw no wider conclusion.
 * - BrainEx and OrganEx (vrselja-2019, andrijevic-2022) restored selected
 *   cellular functions only, and the brains showed no organized brain-wide
 *   electrical activity. Never describe either as bringing anything back.
 * - The 2025 birth from an embryo frozen for 30.5 years rests on news
 *   reporting (hamzelou-2025), so the page says it was reported. Downing 1985
 *   is “one of the first” births from a frozen embryo, never “the first”.
 * - Casgevy (mhra-2023, fda-2023) and the 2025 infant (musunuru-2025) were
 *   treated, not cured. Never write “cure” about either.
 * - Use “first” or “record” only where the source does.
 * - Source links were checked on 2026-11-28. Several publisher sites block
 *   automated checks, but every DOI is registered and matches its record.
 *   Sources added in December 2026 come from a verified research brief, with
 *   their links as checked there.
 */

export const science: ScienceContent = {
  intro: {
    title: "Holding time still while medicine moves forward",
    lede: "Preservation is a way of giving medicine time. At −196 °C the chemistry of decay effectively stops, so what has been preserved can wait for decades or longer, for a medicine that might one day repair it. Here is how it is done, what has been shown and what is still being worked on.",
  },

  vitrification: {
    title: "Ice harms tissue. Glass holds it still.",
    lede: {
      text: "The whole procedure rests on this principle, which is already routine at small scale: fertility clinics use it to store human eggs and embryos.",
      sourceIds: ["asrm-2013", "rienzi-2017"],
    },
    paragraphs: [
      {
        text: "Water expands and forms crystals as it freezes. In living tissue, ice usually forms first outside the cells. It draws water out of them and leaves them crowded into narrowing channels of concentrated salts, which injures them. If cooling is too fast for water to leave, ice forms inside the cells instead, which is usually lethal. In an organ, growing crystals also disrupt the fine structure between cells.",
        sourceIds: ["mazur-1984"],
      },
      {
        text: "Cryoprotectants are chemicals that work like antifreeze, such as dimethyl sulfoxide and ethylene glycol. They replace much of the water in tissue. At high enough concentrations, and with fast enough cooling, the liquid never crystallizes. It thickens until, below the glass transition temperature, it becomes a solid with the disordered structure of a liquid. This is vitrification, from the Latin word for glass. Fertility clinics store human eggs and embryos this way.",
        sourceIds: ["fahy-wowk-2015", "rienzi-2017"],
      },
      {
        text: "Three challenges remain, and each is an active field. The concentrations that prevent ice are toxic to cells, and reducing that toxicity is central to vitrifying whole organs. Large samples can crack as they cool below the glass transition; slower, more even cooling postpones cracking. And tissue is injured by time without circulation, which a standby team works to keep short. Glass answers the problem of ice. These three are the work ahead.",
        sourceIds: ["best-2015", "fahy-1990", "best-2008"],
      },
    ],
  },

  stagesHeading: {
    title: "What happens, stage by stage",
    lede: "Here is how that principle becomes a procedure. Once legal death has been pronounced, four stages follow, each colder than the last and each protecting the one after it.",
    link: {
      href: "/how-it-works",
      label: "How it works, from a first conversation to long-term care",
    },
  },

  stages: [
    {
      id: "stabilize",
      temperatureC: 10,
      phase: "Stabilize",
      window: "When care begins",
      title: "Protect the body while it cools",
      summary:
        "Once legal death has been pronounced, a preservation team restores circulation and oxygen mechanically, gives protective medications and cools the body in circulating ice water. The sooner this begins, the more of the brain and body it protects.",
      detail: [
        "Without circulation, tissue begins to be injured within minutes, and the brain is especially vulnerable. Some of the harmful processes that follow cardiac arrest take hours to run their course, so there is time in which cold can slow them. Stabilization begins once legal death has been pronounced, and it does not change that legal status. Its purpose is to protect the brain and body for the stages that follow.",
        "A mechanical device compresses and releases the chest to move blood and carry oxygen, and medications are given to protect tissue. The body lies in circulating ice water, which removes heat far more effectively than ice packs. The target is a temperature between about 10 °C and 0 °C. Cold slows the chemistry of injury, which is why a standby team ready at the bedside matters so much.",
      ],
      sourceIds: ["best-2008"],
      plain: {
        title: "Cool the body and protect it",
        what: "A standby team keeps blood and oxygen moving with a machine and cools the body in circulating ice water.",
        why: "Cold slows the injury that begins when circulation stops, protecting the brain and body for what follows.",
        label:
          "A plain outline of a human figure. A ring of moving dashes in the chest shows circulation kept going by machine, and level lines on either side show cold water.",
      },
    },
    {
      id: "perfuse",
      temperatureC: 0,
      phase: "Perfuse",
      window: "Over the following hours",
      title: "Replace water with cryoprotectant",
      summary:
        "The blood is washed out and replaced, through the body’s own blood vessels, with a cryoprotectant solution. Its concentration rises gradually while the body is held near 0 °C, where the chemicals are less toxic. Much of the water in tissue is replaced.",
      detail: [
        "Perfusion means pumping a fluid through blood vessels. Here it delivers cryoprotectant to tissue from the inside, which is the only practical way to reach cells deep within a large organ. The concentration is raised in steps, because a sudden change would draw water out of cells too quickly and damage them. Cooling to near 0 °C slows the chemical reactions that make high concentrations toxic.",
        "Where blood vessels are open, perfusion carries cryoprotectant deep into tissue. Clots, or time without circulation, can leave some regions less well reached, and those regions may form ice later. In a rabbit kidney prepared in the laboratory, getting enough of the solution into the inner kidney was the main obstacle the researchers named. Better ways to deliver the solution, and to measure how far it reaches, are part of the frontier.",
      ],
      sourceIds: ["fahy-wowk-2015", "fahy-2009", "best-2015"],
      plain: {
        title: "Carry the cryoprotectant in",
        what: "The blood is replaced with a cryoprotectant, carried through the body’s own blood vessels so it reaches the tissues from the inside.",
        why: "Where it reaches, it takes the place of much of the water, and that is what keeps ice from forming later.",
        label:
          "The same figure, with its blood vessels drawn as one line branching from the chest to the head, arms and legs, and the solution travelling out along every branch.",
      },
    },
    {
      id: "vitrify",
      temperatureC: -130,
      phase: "Vitrify",
      window: "Once perfusion ends",
      title: "Cool through the glass transition",
      summary:
        "The body is cooled quickly through the range where ice can form, until the cryoprotectant solution becomes a glass. For the solutions used, this happens at roughly −120 °C to −130 °C. Below that point the tissue is a solid that no longer flows.",
      detail: [
        "Cooling decides whether ice forms. Between about 0 °C and the glass transition, crystals can start and grow if cooling is too slow or the cryoprotectant too dilute. Cooling as fast as a large body allows shortens the time at risk. Below the glass transition the solution no longer flows, and its molecules can no longer arrange themselves into crystals. The tissue is held in place, much as it was.",
        "A large body does not cool evenly. Its surface cools well before its core, and that difference sets up mechanical stress. Experiments with large volumes of cryoprotectant show that cracks, called fractures, can form at or below the glass transition, and that slower, more uniform cooling postpones them. That is why cooling slows below the glass transition, and why preventing fractures altogether is one of the field’s active problems.",
      ],
      sourceIds: ["fahy-1990", "best-2008"],
      plain: {
        title: "Turn to glass, not ice",
        what: "The body is cooled quickly to about −130 °C, the point at which the cryoprotectant sets into a glass.",
        why: "Glass holds the tissue in place, much as it was, without the ice crystals that would injure it.",
        label:
          "The same figure, filled with a pale wash and the scattered, still dots of a glass, with no crystal pattern anywhere in it.",
      },
    },
    {
      id: "store",
      temperatureC: -196,
      phase: "Hold",
      window: "For decades, perhaps longer",
      title: "Long-term care in liquid nitrogen",
      summary:
        "Below the glass transition, cooling continues slowly to −196 °C, the temperature of liquid nitrogen, to limit cracking. The body is then held in an insulated vessel called a dewar, where biological change effectively stops for as long as care continues.",
      detail: [
        "At −196 °C there is too little heat energy for the chemistry of decay to proceed in any meaningful way. Cells can be kept at this temperature, and physical estimates suggest they could be kept for centuries. Below about −130 °C, vitrified tissue is a solid that does not flow. The cold then holds that state, essentially unchanged, for as long as care continues.",
        "A dewar is a vessel insulated by a vacuum between its walls. It holds its temperature without electricity or moving parts. Liquid nitrogen slowly boils away, so it is replenished at regular intervals. Long-term care is therefore a practical craft: vessels are monitored, supply is planned, and an institution has to be built to last. Membership pays for that care, and for the people who give it.",
      ],
      sourceIds: ["mazur-1984", "best-2008"],
      plain: {
        title: "Kept in liquid nitrogen",
        what: "Cooling continues slowly to −196 °C, and the body is kept in a dewar, a vacuum-insulated vessel of liquid nitrogen that is topped up as it slowly boils away.",
        why: "At this temperature, biological change effectively stops, for as long as care continues.",
        label:
          "The same figure, upright inside a tall double-walled vessel, below the level of the liquid nitrogen, which is kept topped up.",
      },
    },
  ],

  scale: {
    title: "From a single cell to whole organs",
    lede: "The first question is whether life can come through deep cold at all. Each rung is a reported result in which it did, with its source, smallest first.",
    rungs: [
      {
        id: "sperm",
        scale: "Sperm cells",
        result:
          "Glycerol was reported to protect sperm during freezing in 1949, and the first pregnancy with frozen human sperm was reported in 1953.",
        year: 1953,
        status: "routine",
        sourceIds: ["polge-1949", "bunge-sherman-1953"],
      },
      {
        id: "eggs",
        scale: "Human eggs",
        result:
          "The first pregnancy from a frozen and thawed human egg was reported in 1986. Since 2013, egg vitrification has no longer been considered experimental.",
        year: 1986,
        status: "routine",
        sourceIds: ["chen-1986", "asrm-2013"],
      },
      {
        id: "embryos",
        scale: "Human embryos",
        result:
          "One of the first births from a frozen embryo came in 1984. In 2025, a baby was born from an embryo frozen 30.5 years earlier, a record.",
        scope: "The 2025 record is news-reported.",
        year: 1984,
        status: "routine",
        sourceIds: ["downing-1985", "rienzi-2017", "hamzelou-2025"],
      },
      {
        id: "brain-slices",
        scale: "Mouse brain slices",
        result:
          "Vitrified slices of adult mouse hippocampus, rewarmed after up to a week in deep cold, largely recovered electrical activity and a cellular model of memory.",
        scope: "Fresh slices of mouse brain, tested over hours.",
        year: 2026,
        status: "shown",
        sourceIds: ["german-2026"],
      },
      {
        id: "small-kidneys",
        scale: "Rabbit and rat kidneys",
        result:
          "A vitrified rabbit kidney sustained its recipient, as its only kidney, until a planned end on day 48. Rat kidneys stored up to 100 days restored full function after transplant.",
        scope: "Small animal studies, followed for weeks.",
        year: 2009,
        status: "shown",
        sourceIds: ["fahy-2009", "han-2023"],
      },
      {
        id: "tissue",
        scale: "Tissue up to 50 mL",
        result:
          "Nanowarming rewarmed vitrified samples of up to 80 mL quickly and evenly, and pig artery and heart-valve tissue up to 50 mL stayed viable.",
        year: 2017,
        status: "shown",
        sourceIds: ["manuchehrabadi-2017"],
      },
      {
        id: "human-sized-kidneys",
        scale: "Human-sized pig kidneys",
        result:
          "Vitrified and nanowarmed pig kidneys the size of human ones made urine after transplantation.",
        year: 2026,
        status: "preprint",
        sourceIds: ["han-2026"],
      },
    ],
    close:
      "These are results in human cells and embryos, and in animal tissue and organs. They show that the cold can already hold life still, at a scale that keeps growing.",
  },

  evidence: {
    title: "What has been shown, and where the frontier is",
    lede: "Every claim links to its source, so you and your physician can check it. One column holds what has been shown; the other, what researchers are working on now.",
  },

  ledger: {
    established: [
      {
        claim:
          "Vitrification is routine for human eggs and embryos in fertility clinics.",
        detail:
          "In 1985, mouse embryos vitrified at −196 °C survived in high proportions, and since 2013 professional guidance has said egg vitrification is no longer experimental. The next step is scale: from single cells and early embryos to whole organs.",
        sourceIds: ["rall-fahy-1985", "asrm-2013", "rienzi-2017"],
      },
      {
        claim: "Animal kidneys have been vitrified, rewarmed and transplanted.",
        detail:
          "In 2009, a vitrified rabbit kidney kept its recipient alive as the only kidney until the study’s planned end on day 48. In 2023, rat kidneys stored up to 100 days were rewarmed with nanoparticles, transplanted and restored full, life-sustaining function.",
        sourceIds: ["fahy-2009", "han-2023"],
      },
      {
        claim:
          "Vitrified slices of mouse hippocampus largely recovered a cellular model of memory.",
        detail:
          "Fresh slices of the hippocampus, a brain region central to memory, largely regained metabolism and electrical activity after up to a week in deep cold, tested over hours. The team also vitrified whole mouse brains; one of three final runs gave tissue fit for testing.",
        sourceIds: ["german-2026"],
      },
      {
        claim: "Worms kept a learned memory through vitrification and rewarming.",
        detail:
          "Young roundworms trained to respond to a scent were vitrified, rewarmed and tested as adults. In one small study, the learned response to the scent survived vitrification.",
        sourceIds: ["vita-more-2015"],
      },
      {
        claim:
          "A fixative and vitrification preserved the fine wiring of rabbit and pig brains.",
        detail:
          "In 2016 and 2018, electron microscopy confirmed synapse-level preservation across whole rabbit and pig brains, kept with the fixative glutaraldehyde. The fixative cannot be undone, so this is a method for study only. It shows that the brain’s finest wiring can be kept.",
        sourceIds: ["song-fahy-2015", "bpf-2018"],
      },
    ],
    frontier: [
      {
        claim: "Rewarming at human scale is the frontier.",
        detail:
          "Rewarming must be fast and even to avoid ice and cracking. Nanowarming has rewarmed samples up to 80 mL quickly and evenly. The scale keeps growing: from rat kidneys to, in a 2026 preprint, human-sized pig kidneys that made urine after transplantation.",
        sourceIds: ["manuchehrabadi-2017", "han-2023", "han-2026"],
      },
      {
        claim:
          "Whether preservation keeps what makes a person is the central open question.",
        detail:
          "Memory is thought to live in the brain’s structure, and preservation aims to hold that structure still. Thawed human brain organoids, small lab-grown models of brain tissue, have kept their network activity; showing the same in whole brains would be the next test.",
        sourceIds: ["best-2008", "xue-2024"],
      },
      {
        claim:
          "Cells may recover more after circulation stops than was once thought.",
        detail:
          "In 2019, pig brains connected to a perfusion system four hours after death regained circulation in small vessels and some cellular functions, though not organized brain-wide electrical activity. In 2022, whole pigs regained selected cellular functions after an hour without blood flow.",
        sourceIds: ["vrselja-2019", "andrijevic-2022"],
      },
      {
        claim:
          "Repairing injury from toxicity, fractures and lost circulation is work for future medicine.",
        detail:
          "Each stage can add injury: from time without circulation, from cryoprotectant chemistry and from cracking during cooling. Repairing it in place, cell by cell, is the long-range goal, and the reason preservation holds structure still.",
        sourceIds: ["best-2008", "best-2015", "fahy-1990"],
      },
      {
        claim: "Revival would also mean treating whatever caused death.",
        detail:
          "Preservation holds the body as it was; it does not treat illness, injury or aging. Medicine keeps moving: in 2023 the UK and US approved the first CRISPR-based therapy, for sickle-cell disease, eleven years after the method was described.",
        sourceIds: ["best-2008", "jinek-2012", "mhra-2023", "fda-2023"],
      },
    ],
  },

  frontier: {
    title: "Four open problems, and the progress on each",
    lede: "What would still need solving, and how far each problem has come. Preservation holds the possibility open while the work goes on.",
    link: {
      href: "/research#questions",
      label: "See the four questions our gene-editing research is asking",
    },
    problems: [
      {
        id: "rewarming",
        title: "Rewarming at human scale",
        body: "A vitrified body would have to be rewarmed quickly and evenly, so that no ice forms and nothing cracks. The larger the volume, the harder that is, because heat moves slowly from surface to core.",
        standing:
          "Nanowarming, which heats from within, has rewarmed samples up to 80 mL and rat kidneys that worked after transplantation. A 2026 preprint reports human-sized pig kidneys making urine.",
        next: "Larger organs would come next, then volumes the size of a human brain, rewarmed evenly enough to avoid ice and cracking.",
        sourceIds: ["manuchehrabadi-2017", "han-2023", "han-2026"],
      },
      {
        id: "chemistry",
        title: "Gentler chemistry",
        body: "The cryoprotectant concentrations that prevent ice are toxic to cells, and the injury builds with time and temperature. Less toxic solutions, or cells that tolerate them better, would let tissue reach the glass with less injury.",
        standing:
          "A 2015 review set out what is known about cryoprotectant toxicity. In 2024, a new protective mix let frozen human brain organoids keep their structure and network activity after thawing.",
        next: "Less toxic mixtures would come next. Our gene-editing research asks which genes change how well human cells tolerate cryoprotectants.",
        sourceIds: ["best-2015", "xue-2024"],
      },
      {
        id: "repair",
        title: "Repair at the scale of cells",
        body: "Injury from time without circulation, from cryoprotectant and from fractures would need repair across billions of cells, in place, while keeping the brain’s structure intact.",
        standing:
          "Editing genes inside the body has begun: in 2025, an infant received a gene-editing therapy built for his own mutation. Repair in place is the longer road.",
        next: "Next would come tools that find and mend injury cell by cell, in place, a long-range goal for future medicine.",
        sourceIds: ["musunuru-2025"],
      },
      {
        id: "knowing",
        title: "Knowing what preservation keeps",
        body: "Memory and personality are thought to depend on the brain’s physical connections. The question is how much of that structure, and of its function, preservation keeps, and how it could be measured.",
        standing:
          "Whole rabbit and pig brains kept their synapses with an irreversible fixative, so this is a method for study only. Vitrified fresh mouse brain slices, tested over hours, largely recovered a cellular model of memory.",
        next: "Measuring the same things in whole brains preserved without a fixative, over longer times, would come next.",
        sourceIds: ["bpf-2018", "german-2026"],
      },
    ],
  },

  hopeLink: {
    title: "Why hope is reasonable",
    body: "This page shows what the cold already keeps. The wider case, from the history of medicine to the work under way now, is set out with its sources on one page.",
    action: "Read the case for hope",
  },

  closing: {
    body: "A private consultation is one conversation with no obligation. Bring your physician and every question this page raises; we answer plainly, from what is established to where the frontier is.",
    secondary: { href: "/the-choice", label: "See how a plan provides for both\u00a0futures" },
  },

  glossary: [
    {
      term: "Vitrification",
      definition:
        "Cooling a liquid so that it becomes a glass-like solid without forming ice crystals. In tissue, it requires high concentrations of cryoprotectant.",
    },
    {
      term: "Cryoprotectant",
      definition:
        "A chemical, such as dimethyl sulfoxide or ethylene glycol, that lowers the freezing point of water and, at high concentrations with fast cooling, prevents ice altogether.",
    },
    {
      term: "Glass transition",
      definition:
        "The temperature below which a cooled liquid stops flowing and becomes a solid glass. For cryopreservation solutions it lies at roughly −120 °C to −130 °C.",
    },
    {
      term: "Devitrification",
      definition:
        "Ice forming in a vitrified sample, usually when rewarming is too slow. Fast, even rewarming, such as nanowarming, is designed to prevent it.",
    },
    {
      term: "Nanowarming",
      definition:
        "Rewarming a vitrified sample by heating magnetic nanoparticles spread through it with a radio-frequency field, so that it warms quickly and evenly from within.",
    },
    {
      term: "Ischemia",
      definition:
        "Too little blood flow to tissue, which deprives it of oxygen. After cardiac arrest, ischemic injury begins within minutes, and cooling slows it.",
    },
    {
      term: "Perfusion",
      definition:
        "Pumping a fluid through an organ’s blood vessels so that it reaches the tissue from the inside. Here it is used to deliver cryoprotectant.",
    },
    {
      term: "Fixative",
      definition:
        "A chemical, such as glutaraldehyde, that locks a cell’s proteins and structure in place. It preserves structure for study, not life.",
    },
    {
      term: "Legal death",
      definition:
        "Death as declared by a physician or another authorized person, under the law of the place where it occurs.",
    },
    {
      term: "Dewar",
      definition:
        "A container insulated by a vacuum between its walls, used to hold liquid nitrogen. It is named after James Dewar, who invented the design.",
    },
  ],

  sources: [
    {
      id: "polge-1949",
      authors: "Polge C, Smith AU, Parkes AS",
      year: 1949,
      title:
        "Revival of spermatozoa after vitrification and dehydration at low temperatures",
      venue: "Nature 164(4172):666",
      url: "https://doi.org/10.1038/164666a0",
    },
    {
      id: "bunge-sherman-1953",
      authors: "Bunge RG, Sherman JK",
      year: 1953,
      title: "Fertilizing capacity of frozen human spermatozoa",
      venue: "Nature 172(4382):767–768",
      url: "https://doi.org/10.1038/172767b0",
    },
    {
      id: "mazur-1984",
      authors: "Mazur P",
      year: 1984,
      title: "Freezing of living cells: mechanisms and implications",
      venue: "American Journal of Physiology – Cell Physiology 247(3):C125–C142",
      url: "https://doi.org/10.1152/ajpcell.1984.247.3.C125",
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
      id: "downing-1985",
      authors: "Downing BG, Mohr LR, Trounson AO, Freeman LE, Wood C",
      year: 1985,
      title: "Birth after transfer of cryopreserved embryos",
      venue: "Medical Journal of Australia 142(7):409–411",
      url: "https://doi.org/10.5694/j.1326-5377.1985.tb133158.x",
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
      id: "fahy-1990",
      authors: "Fahy GM, Saur J, Williams RJ",
      year: 1990,
      title: "Physical problems with the vitrification of large biological systems",
      venue: "Cryobiology 27(5):492–510",
      url: "https://doi.org/10.1016/0011-2240(90)90038-6",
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
      id: "fahy-2009",
      authors: "Fahy GM, Wowk B, Pagotan R, et al.",
      year: 2009,
      title: "Physical and biological aspects of renal vitrification",
      venue: "Organogenesis 5(3):167–175",
      url: "https://doi.org/10.4161/org.5.3.9974",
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
      id: "asrm-2013",
      authors:
        "Practice Committees of the American Society for Reproductive Medicine and the Society for Assisted Reproductive Technology",
      year: 2013,
      title: "Mature oocyte cryopreservation: a guideline",
      venue: "Fertility and Sterility 99(1):37–43",
      url: "https://doi.org/10.1016/j.fertnstert.2012.09.028",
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
      id: "best-2015",
      authors: "Best BP",
      year: 2015,
      title: "Cryoprotectant toxicity: facts, issues, and questions",
      venue: "Rejuvenation Research 18(5):422–436",
      url: "https://doi.org/10.1089/rej.2014.1656",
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
      id: "vita-more-2015",
      authors: "Vita-More N, Barranco D",
      year: 2015,
      title:
        "Persistence of long-term memory in vitrified and revived Caenorhabditis elegans",
      venue: "Rejuvenation Research 18(5):458–463",
      url: "https://doi.org/10.1089/rej.2014.1636",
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
      id: "manuchehrabadi-2017",
      authors: "Manuchehrabadi N, Gao Z, Zhang J, et al.",
      year: 2017,
      title:
        "Improved tissue cryopreservation using inductive heating of magnetic nanoparticles",
      venue: "Science Translational Medicine 9(379):eaah4586",
      url: "https://doi.org/10.1126/scitranslmed.aah4586",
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
      id: "vrselja-2019",
      authors: "Vrselja Z, Daniele SG, Silbereis J, et al.",
      year: 2019,
      title: "Restoration of brain circulation and cellular functions hours post-mortem",
      venue: "Nature 568(7752):336–343",
      url: "https://doi.org/10.1038/s41586-019-1099-1",
    },
    {
      id: "andrijevic-2022",
      authors: "Andrijevic D, Vrselja Z, Lysyy T, et al.",
      year: 2022,
      title: "Cellular recovery after prolonged warm ischaemia of the whole body",
      venue: "Nature 608(7922):405–412",
      url: "https://doi.org/10.1038/s41586-022-05016-1",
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
      id: "xue-2024",
      authors: "Xue W, Li H, Xu J, Yu X, Liu L, Liu H, Zhao R, Shao Z",
      year: 2024,
      title: "Effective cryopreservation of human brain tissue and neural organoids",
      venue: "Cell Reports Methods 4(5):100777",
      url: "https://doi.org/10.1016/j.crmeth.2024.100777",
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
      id: "hamzelou-2025",
      authors: "Hamzelou J",
      year: 2025,
      title:
        "Exclusive: A record-breaking baby has been born from an embryo that’s over 30 years old",
      venue: "MIT Technology Review, July 29, 2025",
      url: "https://www.technologyreview.com/2025/07/29/1120769/exclusive-record-breaking-baby-born-embryo-over-30-years-old/",
    },
    {
      id: "german-2026",
      authors:
        "German A, Akdaş EY, Flügel-Koch C, Erterek E, Frischknecht R, Fejtova A, Winkler J, Alzheimer C, Zheng F",
      year: 2026,
      title:
        "Functional recovery of the adult murine hippocampus after cryopreservation by vitrification",
      venue: "Proceedings of the National Academy of Sciences 123(10):e2516848123",
      url: "https://doi.org/10.1073/pnas.2516848123",
    },
    {
      id: "han-2026",
      authors: "Han Z, Namsrai B, Chimedtseren A, et al.",
      year: 2026,
      title:
        "Functional recovery of vitrified and nanowarmed human-scale pig kidneys",
      venue: "bioRxiv preprint, not peer reviewed",
      url: "https://doi.org/10.64898/2026.10.07.756990",
    },
  ],
};
