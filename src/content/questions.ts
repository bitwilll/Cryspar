import { theChoice } from "./the-choice";
import type { QuestionsContent } from "./types";

/*
 * /questions: every question the site answers, in seven topics, with a field
 * that finds one as you type.
 *
 * For whoever edits this file:
 * - The first sentence answers, and an answer has 50 words or fewer.
 * - Questions answered on /membership and /legacy are shown by reference:
 *   `from` and the exact question. Their answers and sources are those pages'
 *   own; change them there. One that is added there and not named here still
 *   appears, at the end of its nearest topic.
 * - “What if it never works?” and “Isn’t it selfish?” are /the-choice's
 *   answers, read by id. The text after `??` is only a fallback.
 * - `words` are other words a visitor might type for that question. Nobody
 *   sees them. Add one only if the answer really answers it.
 * - “Will this work?” holds the site's one direct statement of the
 *   experimental status outside the terms. No other answer repeats it.
 * - Prices are read from membership.ts and shown beside the terms. Never type
 *   one here.
 * - `sources` holds what the answers written here cite, copied exactly from
 *   the module that cited it first. An animal result says it is one. The
 *   mouse brain slices spent ten minutes to seven days as glass and could
 *   then be potentiated; of whole brains, one in three was usable.
 */
export const questions: QuestionsContent = {
  meta: {
    title: "All questions",
    description:
      "Will it work, what does it cost, what would my family have to do? Every question about Cryspar, answered in the first sentence, with sources.",
  },

  intro: {
    title: "Ask the hardest one first.",
    lede: "Every answer here starts with the answer. The ones that rest on science name their sources, so your physician can check them too.",
  },

  find: {
    label: "What would you like to know?",
    placeholder: "cost, memory, my family",
    none: {
      title: "Nothing here answers that yet.",
      body: "Try a single word. Or bring the question to us in person: it may be one we should have answered on this page.",
      link: { href: "/consultation", label: "Request a private consultation" },
    },
  },

  hardest: "Will this work?",

  topics: [
    {
      id: "science",
      anchor: "the-science",
      title: "The science",
      link: { href: "/science", label: "How to hold time still" },
      items: [
        {
          from: "membership",
          q: "Will this work?",
          words: "chance chances odds probability success rate proof guarantee real experimental wake up revive revival come back alive again",
          link: { href: "/science#evidence", label: "All the evidence, with its sources" },
        },
        {
          q: "What if it never works?",
          a:
            theChoice.questions.items.find((item) => item.id === "never-works")?.a ??
            "Then the plan has still done its work: your family was provided for and your estate passed as you chose.",
          words: "fail fails failure waste wasted pointless nothing lose worth",
          link: { href: "/the-choice", label: "Weigh both futures for yourself" },
        },
        {
          q: "What does −196 °C actually do?",
          a: "It holds everything still. At the temperature of liquid nitrogen there is too little heat to drive the chemistry of decay, and vitrified tissue is a solid that no longer flows. By published estimates, cells could be kept this way for centuries.",
          words: "temperature cold liquid nitrogen how cold degrees minus centuries decay time",
          sourceIds: ["mazur-1984", "best-2008"],
        },
        {
          q: "Doesn’t freezing destroy cells?",
          a: "Ice does, which is why the aim is to form none. A protective solution replaces much of the water in the tissue, which then sets like glass as it cools. Fertility clinics routinely store human eggs and embryos this way.",
          words: "frozen freeze ice crystal crystals damage vitrification vitrify vitrified glass cryogenics cryonics cryoprotectant",
          sourceIds: ["mazur-1984", "fahy-wowk-2015", "asrm-2013", "rienzi-2017"],
          link: { href: "/science", label: "See ice and glass side by side" },
        },
        {
          q: "Would preservation keep my memories?",
          a: "No one knows yet. Memory is thought to live in the brain’s structure, which preservation aims to hold. Slices of mouse brain, kept as glass for up to a week, could still strengthen connections as learning does. With whole brains, that work has only begun.",
          words: "memory remember forget brain mind personality identity self consciousness same person",
          sourceIds: ["best-2008", "german-2026"],
        },
        {
          q: "What would revival require?",
          a: "Four things, none of them small. Warming a whole body without ice or cracks; the most so far is an animal’s kidney. A gentler protective solution. Repair of every injury, and of whatever caused death. And a way to read what the brain still holds.",
          words: "repair rewarm rewarming warm warming thaw cure disease missing solve nanowarming future",
          sourceIds: ["han-2023", "best-2008"],
          link: { href: "/science#open-problems", label: "See how far each has come" },
        },
      ],
    },

    {
      id: "procedure",
      anchor: "the-procedure",
      title: "The procedure",
      link: { href: "/how-it-works", label: "Everything that happens, in order" },
      items: [
        {
          from: "membership",
          q: "When does the procedure begin?",
          words: "start death die dying died sudden accident hospital autopsy how soon hours minutes pain hurt alive",
        },
        {
          q: "What happens, step by step?",
          a: "Four stages, each colder than the last. Once legal death is pronounced, the standby team restores circulation and starts cooling. Near 0 °C a protective solution replaces the blood. The body is cooled quickly until that solution sets as glass, then slowly to −196 °C.",
          words: "stage stages process procedure blood cooling standby how it works whole body",
          sourceIds: ["best-2008", "fahy-wowk-2015", "fahy-1990"],
          link: { href: "/how-it-works#at-the-time", label: "Follow the four stages on the body" },
        },
        {
          q: "What does long-term care involve?",
          a: "Keeping the cold constant. The body is held at −196 °C in a dewar, a vessel whose vacuum walls need no electricity. The nitrogen slowly boils away, so it is watched and topped up. Your agreement sets out how decades of care are funded.",
          words: "storage stored store vessel tank dewar nitrogen electricity power cut upkeep maintenance safe",
          sourceIds: ["best-2008"],
        },
        {
          q: "How long have people been choosing this?",
          a: "Since January 1967, when a retired psychology professor became the first. Fifty years later, a report found him still in care. Choosing today, you would have about sixty years more science behind you than he had.",
          words: "history first others who else famous 1967 since when old idea",
          sourceIds: ["gwynne-2017"],
        },
        {
          from: "membership",
          q: "Who would decide to attempt revival, and when?",
          words: "decision date wake consent how long",
        },
      ],
    },

    {
      id: "membership",
      anchor: "membership-and-money",
      title: "Membership and money",
      link: { href: "/membership", label: "Compare the three memberships" },
      items: [
        {
          from: "membership",
          q: "Why does it cost what it costs?",
          words: "price prices pricing fee fees how much expensive dollars million money cheaper",
          prices: true,
        },
        {
          q: "Which membership fits me?",
          a: "The one that matches how you live: Horizon if you stay mostly in one region, Meridian if you travel often or live across borders, Continuum for a family or household together. The procedure is the same in all three.",
          words: "horizon meridian continuum difference compare tier tiers package packages travel which one",
          link: { href: "/membership", label: "Compare the three memberships" },
        },
        {
          from: "membership",
          q: "Can I pay in Bitcoin?",
          words: "btc crypto cryptocurrency payment paying address",
        },
        {
          from: "legacy",
          q: "Does Cryspar or BitWill ever hold my Bitcoin or my keys?",
          words: "custody custodial wallet seed phrase private key coins safe stolen hacked scam",
        },
        {
          from: "membership",
          q: "Can I change my mind?",
          words: "cancel cancellation refund contract leave withdraw quit stop regret",
        },
        {
          q: "Does a consultation commit me to anything?",
          a: "No. It is one private conversation, and you can bring anyone you like. If you want to go further, a medical and legal review comes next, and only then an agreement to read with your lawyer.",
          words: "meeting call appointment talk obligation contract sign pressure sales contact first step",
          link: { href: "/consultation", label: "How a consultation works" },
        },
        {
          q: "Why not wait until the science is further along?",
          a: "You can, and nothing here has a deadline. But preservation is itself a way of waiting for the science, and only you can choose it for yourself.",
          words: "later early hurry now sooner",
        },
      ],
    },

    {
      id: "family",
      anchor: "family",
      title: "Your family",
      link: { href: "/families", label: "A page for the people you love" },
      items: [
        {
          from: "membership",
          q: "What should I tell my family?",
          words: "talk conversation explain children kids son daughter wife husband partner say",
          link: { href: "/families#talking", label: "How to tell the people you love" },
        },
        {
          from: "legacy",
          q: "What will my family have to do?",
          words: "heirs executor burden funeral instructions wife husband children kids son daughter",
        },
        {
          from: "membership",
          q: "Can my family join?",
          words: "wife husband spouse partner children child kids son daughter parents mother father couple together dementia capacity",
        },
        {
          from: "legacy",
          q: "Can my family contest this?",
          words: "object objects objection disagree against refuse refuses oppose stop says no next of kin wife husband son daughter challenge court sue lawsuit disinherit dispute inheritance",
        },
      ],
    },

    {
      id: "legacy",
      anchor: "legacy-and-the-law",
      title: "Legacy and the law",
      link: { href: "/legacy", label: "How the legacy plan works" },
      items: [
        {
          from: "membership",
          q: "Is this legal where I live?",
          words: "law laws country state allowed banned illegal jurisdiction abroad",
        },
        {
          from: "legacy",
          q: "Am I legally dead while I am preserved?",
          words: "alive death certificate status widow married",
        },
        {
          from: "membership",
          q: "What happens to my assets?",
          words: "money estate inheritance will house property wealth heirs tax taxes",
        },
        {
          from: "legacy",
          q: "Can a trust hold assets for me in case I am revived?",
          words: "trustee reserve money return come back wealth",
        },
        {
          from: "legacy",
          q: "Could Bitcoin be kept waiting for a possible revival?",
          words: "time lock timelock btc crypto reserve future return",
        },
        {
          from: "legacy",
          q: "What about assets that are not Bitcoin?",
          words: "property house shares stocks companies company art securities",
        },
        {
          from: "legacy",
          q: "What does my own lawyer do?",
          words: "counsel attorney solicitor notary legal advice tax will draft",
        },
        {
          from: "legacy",
          q: "Can I change my plan later?",
          words: "update edit revise beneficiary beneficiaries heirs divorce",
        },
        {
          from: "legacy",
          q: "What if the law changes?",
          words: "future regulation tax rules",
        },
      ],
    },

    {
      id: "beliefs",
      anchor: "beliefs-and-ethics",
      title: "Beliefs and ethics",
      link: { href: "/hope", label: "Why hope is reasonable" },
      items: [
        {
          q: "Is it reasonable to hope for this?",
          a: "Yes, as long as you do not mistake hope for a forecast. What medicine calls irreversible has moved before. And cold already keeps life for decades: in 2025 a boy was born from an embryo frozen more than thirty years earlier.",
          words: "crazy foolish realistic believe science fiction evidence sane",
          sourceIds: ["hamzelou-2025"],
          link: { href: "/hope#the-line", label: "See how far the line has moved" },
        },
        {
          q: "Is death inevitable?",
          a: "Perhaps not. “There is nothing in biology yet found that indicates the inevitability of death,” Richard Feynman said in 1964. Some animals do not seem to grow likelier to die as they age. Biologists still argue over whether aging can be avoided. The question is open.",
          words:
            "die dying disease cured cure aging ageing old age immortal immortality forever spudcell synthetic artificial cell man-made life",
          sourceIds: ["feynman-1999", "schaible-2015", "nelson-masel-2017", "mitteldorf-fahy-2018"],
          link: { href: "/science/spudcell", label: "What a man-made cell adds to the question" },
        },
        {
          q: "Isn’t it selfish?",
          a:
            theChoice.questions.items.find((item) => item.id === "selfish")?.a ??
            "It need not be. Faced with death, people have long done two things: left something for those they love, and hoped for more. This plan does both.",
          words: "ethics ethical moral wrong right guilt children money",
          link: { href: "/families#talking", label: "How to tell the people you love" },
        },
        {
          q: "Does it conflict with my faith?",
          a: "Only you can answer that, with the people you trust on such questions. Bring your priest, your rabbi, your imam or whoever you turn to: they are as welcome as your lawyer. What your faith asks for can be written down with your wishes.",
          words: "religion religious god church christian catholic jewish muslim hindu buddhist soul heaven funeral burial",
        },
        {
          q: "Would membership change my medical care?",
          a: "No. Your treatment stays between you and your physicians, and nothing of ours begins until legal death has been pronounced. Until then we only plan: standby, medical alert details, documents. If you cannot speak for yourself, your directive and your healthcare proxy do.",
          words: "doctor doctors physician hospital treatment sick ill illness cancer terminal diagnosis resuscitation dementia",
        },
      ],
    },

    {
      id: "about",
      anchor: "about-cryspar",
      title: "About Cryspar",
      link: { href: "/about", label: "What Cryspar does, and does not do" },
      items: [
        {
          q: "How can I check what you tell me?",
          a: "Start with the sources: the science on this site names the publications behind it, and labels a preprint as one. Then bring your physician and your lawyer to the consultation and let them ask.",
          words: "trust you proof scam fraud real legit legitimate evidence sources verify honest",
          link: { href: "/about#check", label: "Five ways to check us" },
        },
        {
          q: "What is the member portal?",
          a: "An account where your plan takes shape. You open it with a passkey, so there is no password. It holds the people you name, your letters, a legacy draft, your messages with our team and where each document stands.",
          untilAccountsOpen: "Accounts are not open yet, but you can already walk through a sample.",
          words: "account login log in sign in sign up passkey password app online tour website dashboard",
          link: { href: "/tour", label: "Tour the member portal" },
        },
        {
          q: "Why does Cryspar fund gene-editing research?",
          a: "Because anyone preserved today would need repair, and gene editing may be one of the tools. CRISPR took eleven years from test tube to licensed medicine. Part of the fee pays for our own questions, such as which genes help cells bear the protective solution.",
          words: "crispr genes dna genetic genetics therapy science",
          sourceIds: ["jinek-2012", "mhra-2023", "fda-2023"],
          link: { href: "/research", label: "See what our research is asking" },
        },
        {
          from: "membership",
          q: "What happens if Cryspar ceases to exist?",
          words: "bankrupt bankruptcy insolvent insolvency closes close down shut goes out of business company fails sold",
        },
      ],
    },
  ],

  closing: {
    title: "Some questions are best asked in person.",
    body: "Ask us the one this page did not answer.",
    action: "Request a private consultation",
    secondary: { href: "/the-choice", label: "Weigh both futures for yourself" },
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
      id: "best-2008",
      authors: "Best BP",
      year: 2008,
      title: "Scientific justification of cryonics practice",
      venue: "Rejuvenation Research 11(2):493–503",
      url: "https://doi.org/10.1089/rej.2008.0661",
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
      id: "han-2023",
      authors: "Han Z, Rao JS, Gangwar L, et al.",
      year: 2023,
      title:
        "Vitrification and nanowarming enable long-term organ cryopreservation and life-sustaining kidney transplantation in a rat model",
      venue: "Nature Communications 14:3407",
      url: "https://doi.org/10.1038/s41467-023-38824-8",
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
      id: "gwynne-2017",
      authors: "Gwynne P",
      year: 2017,
      title: "Preserving bodies in a deep freeze: 50 years later",
      venue: "Inside Science, American Institute of Physics, January 12, 2017",
      url: "https://www.aip.org/inside-science/preserving-bodies-in-a-deep-freeze-50-years-later",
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
      id: "feynman-1999",
      authors: "Feynman RP",
      year: 1999,
      title: "What is and what should be the role of scientific culture in modern society",
      venue: "A lecture of 1964, in The Pleasure of Finding Things Out, Perseus Books",
      url: "https://archive.org/details/pleasureoffindin00rich",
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
      id: "jinek-2012",
      authors: "Jinek M, Chylinski K, Fonfara I, Hauer M, Doudna JA, Charpentier E",
      year: 2012,
      title:
        "A programmable dual-RNA–guided DNA endonuclease in adaptive bacterial immunity",
      venue: "Science 337(6096):816–821",
      url: "https://doi.org/10.1126/science.1225829",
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
  ],
};
