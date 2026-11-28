import type { ResearchContent } from "./types";

/**
 * Research page: the gene-editing research program.
 *
 * Notes for whoever edits this file:
 * - Aims are written as directions and questions. Do not turn any of them
 *   into a result, a finding or a timeline unless Cryspar has published it.
 * - "maturity" and "maturityNote" describe the wider field, not Cryspar.
 * - The principles are proposals for the founder to review. They name no
 *   committee, person or date on purpose.
 * - Only aims carry sourceIds. The regulator announcements are cited from
 *   the banking aim because the first approved CRISPR medicine starts from a
 *   patient’s own cells. jinek-2012 supports the primer and appears only in
 *   the full source list, because primer paragraphs cannot carry sourceIds.
 * - Source links and bibliographic details were checked on 2026-11-28.
 */
export const research: ResearchContent = {
  intro: {
    title: "Why a preservation company studies gene editing",
    lede: "Cryopreservation aims only to halt decay. If revival is ever possible, it would need ways to repair cells and tissues that do not exist today. Gene editing is one of the tools that may help build them, and it gives researchers better laboratory models now. It does not make revival possible today.",
  },

  primer: [
    "CRISPR is a way to change DNA at a chosen place. It was adapted from a defense system that bacteria use against viruses. In 2012, researchers showed that its cutting protein, Cas9, could be steered to a chosen DNA sequence by a short guide made of RNA, a close chemical cousin of DNA. Base editing, reported in 2016, changes a single DNA letter. Prime editing, reported in 2019, writes small corrections without cutting through the DNA.",
    "The first approved CRISPR medicine is exagamglogene autotemcel, sold as Casgevy. The UK’s medicines regulator authorized it in November 2023 for sickle-cell disease and transfusion-dependent beta-thalassemia, two inherited blood disorders. The US Food and Drug Administration approved it for sickle-cell disease in December 2023. Doctors collect a patient’s own blood stem cells, edit them in a laboratory and infuse them back after high-dose chemotherapy. Editing cells outside the body is a long way from editing a whole person.",
  ],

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
        "Stem cells from a hibernating squirrel, and studies of how cold kills human cells, have given first laboratory results.",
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
        "Judging how well vitrification and rewarming worked is hard. Candidate test systems include human cell lines engineered to report their own health, organoids, which are small lab-grown versions of organ tissue, and thin tissue slices. Precise editing tools can be used to build such reporter cells. Our program asks which of these test systems best predicts damage after rewarming.",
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
        "Our program asks how a member’s genome could be sequenced and their living cells stored, with consent, so future researchers would have a reference. The first approved CRISPR medicine starts from a patient’s own cells, and adult cells can be turned back into stem cells. A genome is not a person, though. It holds no memories, and stored cells are not a copy of anyone.",
      maturity: "demonstrated",
      maturityNote:
        "A human cell line’s genome was fully sequenced in 2022. Adult cells became stem cells in 2007. Use for revival is untested.",
      sourceIds: ["nurk-2022", "takahashi-2007", "mhra-2023", "fda-2023"],
    },
  ],

  limits: [
    {
      title: "It cannot repair preserved tissue",
      body: "Gene editing changes the instructions written in DNA. It cannot mend cells broken by lack of oxygen, by cryoprotectant toxicity or by cracking during cooling. Repair of that kind, across a whole body, would need technology that does not exist today.",
    },
    {
      title: "It cannot yet reach every cell",
      body: "The first approved CRISPR medicine edits cells outside the body and returns them. Getting an editor safely into every cell of an adult body is unsolved, and nobody knows whether it can be done. Edits can also land in the wrong place, which remains an active safety concern.",
    },
    {
      title: "It cannot restore memory or identity",
      body: "Memory and identity seem to depend on the physical structure of the brain, not on genes alone. If that structure is lost, editing DNA cannot bring it back. Nobody knows how much of it survives preservation.",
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
      body: "We will publish our methods and any results, including negative results and experiments that do not work. Findings that are not shared cannot be checked, and a field this uncertain needs to know what fails as well as what works.",
    },
    {
      title: "Independent ethical review",
      body: "We will submit research that involves human cells, samples or data to independent ethical review before it begins. We will follow the law of each country where the work takes place, and will report what the reviewers ask us to change.",
    },
  ],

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
