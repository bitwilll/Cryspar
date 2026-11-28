import type { ScienceContent } from "./types";

/*
 * Science page: the preservation procedure, what the evidence supports and
 * what nobody knows.
 *
 * Notes for whoever edits this file:
 * - Every claim here is about the published science, not about Cryspar. Do
 *   not add Cryspar results, equipment, timings or staff without the founder
 *   confirming them.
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
 * - Source links were checked on 2026-11-28. Several publisher sites block
 *   automated checks, but every DOI is registered and matches its record.
 */

export const science: ScienceContent = {
  intro: {
    title: "What preservation tries to do, and what it cannot",
    lede: "Cryopreservation tries to hold the structure of the brain and body so still, for so long, that a future medicine might one day repair it. It is not a treatment, and it reverses nothing. It is a bet on research that does not yet exist, and the bet may never pay off.",
  },

  vitrification: {
    title: "Why ice is the problem, and glass the aim",
    paragraphs: [
      "Water expands and forms crystals as it freezes. In living tissue, ice usually forms first outside the cells. It draws water out of them and leaves them crowded into narrowing channels of concentrated salts, which injures them. If cooling is too fast for water to leave, ice forms inside the cells instead, which is usually lethal. In an organ, growing crystals also disrupt the fine structure between cells.",
      "Cryoprotectants are chemicals that work like antifreeze, such as dimethyl sulfoxide and ethylene glycol. They replace much of the water in tissue. At high enough concentrations, and with fast enough cooling, the liquid never crystallizes. It thickens until, below the glass transition temperature, it becomes a solid with the disordered structure of a liquid. This is vitrification, from the Latin word for glass. Fertility clinics store human eggs and embryos this way.",
      "Glass has costs. The concentrations needed to prevent ice are toxic to cells, and that toxicity remains a central obstacle to vitrifying large organs. Large vitrified samples can crack as they cool below the glass transition, because their outside cools and contracts before their inside. And tissue is injured during every minute without circulation, from cardiac arrest onward. Vitrification can limit ice. It does not undo these other injuries.",
    ],
  },

  stages: [
    {
      id: "stabilize",
      temperatureC: 10,
      phase: "Stabilize",
      window: "Once legal death is pronounced",
      title: "Protect the body while it cools",
      summary:
        "Nothing begins until legal death has been pronounced. A preservation team then restores circulation and oxygenation mechanically, gives protective medications and cools the body in circulating ice water. The aim is to slow injury, not to resuscitate.",
      detail: [
        "Without circulation, tissue begins to be injured within minutes, and the brain is especially vulnerable. Some of the harmful processes that follow cardiac arrest take hours to run their course, which is why acting quickly may matter. Stabilization is designed to slow that damage. It begins only after legal death has been pronounced, and it does not change that legal status.",
        "A mechanical device compresses and releases the chest to move blood and carry oxygen, and medications are given to protect tissue. The body lies in circulating ice water, which removes heat far more effectively than ice packs. The target is a temperature between about 10 °C and 0 °C. Cold slows the chemistry of injury. It does not stop it, and any delay before this stage adds injury that no one today can repair.",
      ],
      sourceIds: ["best-2008"],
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
        "Perfusion works only where blood vessels are open. Clots, or injury from time without circulation, can leave some regions poorly reached, and those regions may form ice later. Even in a rabbit kidney prepared under laboratory conditions, getting enough cryoprotectant into every region was the main obstacle. Bodies prepared after legal death face harder conditions, and how evenly the solution reaches every tissue is hard to measure.",
      ],
      sourceIds: ["fahy-wowk-2015", "fahy-2009", "best-2015"],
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
        "A large body cannot cool evenly. Its surface cools well before its core, and that difference sets up mechanical stress. Experiments with large volumes of cryoprotectant show that cracks, called fractures, can form at or below the glass transition, and that slower, more uniform cooling postpones them. Fractures would split tissue along their path. No one knows how such damage could be repaired, or how often it occurs.",
      ],
      sourceIds: ["fahy-1990", "best-2008"],
    },
    {
      id: "store",
      temperatureC: -196,
      phase: "Store",
      window: "For decades, perhaps longer",
      title: "Long-term storage in liquid nitrogen",
      summary:
        "Below the glass transition, cooling continues slowly to −196 °C, the temperature of liquid nitrogen, to limit cracking. The body is then stored in an insulated vessel called a dewar. At this temperature, biological change is effectively arrested.",
      detail: [
        "At −196 °C there is too little heat energy for the chemistry of decay to proceed in any meaningful way. Cells can endure storage at this temperature, and physical estimates suggest they could do so for centuries. Below about −130 °C, vitrified tissue is a solid that does not flow. Storage cannot reverse anything that happened earlier. It holds the body in whatever state the earlier stages left it.",
        "A dewar is a vessel insulated by a vacuum between its walls. It holds its temperature without electricity or moving parts. Liquid nitrogen slowly boils away and has to be refilled at regular intervals. The risks are therefore practical as well as scientific: a vessel can lose its vacuum, and storage depends on a nitrogen supply, funding, staff and an institution that lasts for decades.",
      ],
      sourceIds: ["mazur-1984", "best-2008"],
    },
  ],

  ledger: {
    established: [
      {
        claim:
          "Vitrification is routine for human eggs and embryos in fertility clinics.",
        detail:
          "Mouse embryos were first vitrified in 1985, and since 2013 professional guidance has said egg vitrification is no longer experimental. The caveat is scale: an egg is a single cell, and an early embryo a few cells, with no blood vessels.",
        sourceIds: ["rall-fahy-1985", "asrm-2013", "rienzi-2017"],
      },
      {
        claim:
          "A rabbit kidney functioned after vitrification, rewarming and transplantation.",
        detail:
          "A 2009 report describes one rabbit kidney that survived vitrification and was then transplanted. It was a single case, and the authors named poor distribution of cryoprotectant to the inner kidney as the main obstacle still to overcome.",
        sourceIds: ["fahy-2009"],
      },
      {
        claim:
          "Vitrified rat kidneys, stored for up to 100 days, worked after transplantation.",
        detail:
          "Researchers rewarmed the kidneys with magnetic nanoparticles and transplanted them into rats whose own kidneys had been removed, restoring the function needed to live. A rat kidney is small, human-scale rewarming is unproven, and a kidney is not a brain.",
        sourceIds: ["han-2023"],
      },
      {
        claim: "Worms kept a learned behavior after being vitrified and revived.",
        detail:
          "Young worms trained to respond to an odor still responded to it as adults after vitrification. This is one study, in an animal with 302 neurons. It suggests that some memory can survive the process, not that a human mind would.",
        sourceIds: ["vita-more-2015"],
      },
      {
        claim:
          "A fixative plus vitrification preserved the fine structure of rabbit and pig brains.",
        detail:
          "Electron microscopy showed intact synapses and traceable nerve fibers across whole brains. The method first perfuses glutaraldehyde, a fixative that kills cells and locks their proteins in place. It preserves structure for study, and no known method could restore life after it.",
        sourceIds: ["song-fahy-2015"],
      },
    ],
    unknown: [
      {
        claim:
          "No one knows whether a preserved human brain retains what makes a person.",
        detail:
          "Memory and personality are thought to depend on the brain’s physical connections. Whether cryopreservation keeps those connections in enough detail is unknown, and no method exists that could read the information back to find out.",
        sourceIds: ["best-2008", "song-fahy-2015"],
      },
      {
        claim: "No one knows how to rewarm a human brain or body evenly.",
        detail:
          "Rewarming must be fast and uniform to avoid ice and cracking. Nanowarming, rewarming with magnetic nanoparticles, has worked in rat kidneys and 50-milliliter tissue samples. A 2026 preprint, not yet peer reviewed, reports pig kidneys making urine after transplantation. None approaches a human brain.",
        sourceIds: ["manuchehrabadi-2017", "han-2023", "han-2026"],
      },
      {
        claim:
          "No one knows how to repair injury from toxicity, fractures or lost circulation.",
        detail:
          "Each stage adds damage: from time without circulation, from cryoprotectant chemistry and from cracking during cooling. Repairing it would mean acting on cells throughout the body, in place, with tools that do not exist today.",
        sourceIds: ["best-2008", "best-2015", "fahy-1990"],
      },
      {
        claim: "Revival would also require a cure for what caused death.",
        detail:
          "Preservation does not treat the illness or injury that led to legal death, or the effects of aging. A revived person would need medicine able to cure those conditions too. Whether such medicine will ever exist is unknown.",
        sourceIds: ["best-2008"],
      },
      {
        claim: "No one knows whether any of this will ever become possible.",
        detail:
          "There is no timeline, because there is no demonstrated path. The evidence that revival could work is indirect. It may need advances in several fields, each uncertain, and it may never happen. Anyone considering preservation is weighing that possibility.",
        sourceIds: ["best-2008"],
      },
    ],
  },

  openProblems: [
    {
      title: "Rewarming at human scale",
      body: "A vitrified brain or body would have to be rewarmed quickly and evenly enough to avoid ice and cracking. Nanowarming has restored rat kidneys and 50-milliliter tissue samples. A 2026 preprint, not yet peer reviewed, reports human-sized pig kidneys producing urine after transplantation. Nothing near a human brain or body has been shown.",
    },
    {
      title: "Removing cryoprotectant without harm",
      body: "After rewarming, the cryoprotectant would have to be washed out, and the toxic injury it caused would have to be reversed. In small organs, washing out is done by perfusion. Whether that injury can be reversed across a whole human body is not known.",
    },
    {
      title: "Repair at the scale of cells",
      body: "Fractures, ice in poorly perfused regions and injury from time without circulation would all need repair. That means finding and fixing damage in billions of cells, inside the body, without destroying what makes the person who they are. No such technology exists today.",
    },
    {
      title: "A way to tell if it worked",
      body: "Even if a body were restored to life, there is no accepted way to confirm that a person’s memories and identity had survived. Science has no method for reading the information in a brain at the detail that would require. Without one, success could not be measured.",
    },
  ],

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
        "Ice forming in a vitrified sample, usually during rewarming that is too slow. It can damage tissue that was cooled without any ice.",
    },
    {
      term: "Ischemia",
      definition:
        "Too little blood flow to tissue, which deprives it of oxygen. After cardiac arrest, ischemic injury begins within minutes and grows with time.",
    },
    {
      term: "Perfusion",
      definition:
        "Pumping a fluid through an organ’s blood vessels so that it reaches the tissue from the inside. Here it is used to deliver cryoprotectant.",
    },
    {
      term: "Legal death",
      definition:
        "Death as declared by an authorized person under the law of the place where it occurs. Cryopreservation can begin only after it.",
    },
    {
      term: "Dewar",
      definition:
        "A container insulated by a vacuum between its walls, used to hold liquid nitrogen. It is named after James Dewar, who invented the design.",
    },
  ],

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
      id: "rall-fahy-1985",
      authors: "Rall WF, Fahy GM",
      year: 1985,
      title:
        "Ice-free cryopreservation of mouse embryos at −196 °C by vitrification",
      venue: "Nature 313(6003):573–575",
      url: "https://doi.org/10.1038/313573a0",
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
      authors: "Han Z, Namsrai B, Chimedtseren A, et al.",
      year: 2026,
      title:
        "Functional recovery of vitrified and nanowarmed human-scale pig kidneys",
      venue: "bioRxiv preprint, not peer reviewed",
      url: "https://doi.org/10.64898/2026.10.07.756990",
    },
  ],
};
