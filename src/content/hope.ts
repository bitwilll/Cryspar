import type { HopeContent } from "./types";

/*
 * Why hope is reasonable: the /hope page and the home sections N1 to N6.
 *
 * Notes for whoever edits this file:
 * - Every fact comes from the team’s verified evidence base (December 2026),
 *   and each source object is copied from it exactly. Some items are cited
 *   under their publication’s id: the 1954 twin transplant as
 *   nobel-medicine-1990, the 1967 heart transplant as brink-cooper-2005, the
 *   first IVF birth as nobel-medicine-2010, the 1981 death statute as
 *   presidents-commission-1981, the 2025 thirty-year embryo as hamzelou-2025
 *   and the first cryopreservation as gwynne-2017. One site source joins
 *   them, copied exactly from science.ts: asrm-2013, the guideline behind the
 *   status of egg freezing as routine practice.
 * - Left out on purpose: the human-sized pig kidney preprint and other site
 *   sources that are not in the evidence base; anything still waiting for
 *   verification or for the founder; the history and member counts of other
 *   cryonics organizations; and the 2021 in-body editing trial, which would
 *   need its 2025–2026 safety hold stated beside it.
 * - The pig perfusion studies (BrainEx 2019, OrganEx 2022) stay off “The
 *   line keeps moving”: at the end of a run of rescues, cell functions
 *   restored after death would read as the dead becoming restorable. OrganEx
 *   appears only as the vision’s anchor for repair, and restored selected
 *   cellular functions only.
 * - The thirty-year embryo rests on news reporting, so the copy names MIT
 *   Technology Review. Fixative results show brain structure, not life, and
 *   carry their full note wherever they appear: the fixative cannot be
 *   undone, so this is a method for study only. Casgevy and the 2025 infant
 *   are described by their measured results, never as cures.
 * - Do not add Cryspar people, numbers, places, facilities, partners or
 *   results. Facts stay in the indicative; the future stays conditional.
 * - The experimental status is not stated here. The footer, /disclosures,
 *   the prices and the consultation consent carry it.
 * - The intro lede keeps the order the rest of the site uses: the reader’s
 *   own want first (more time, named without a promise), then what hope is
 *   and is not, then the evidence and where it is published. The journals
 *   it names are all cited on the page.
 * - The three figures under the intro are the first marks on /hope, so their
 *   sources open the list: hamzelou-2025, han-2023, jinek-2012, mhra-2023.
 *   Each figure repeats a fact told in full further down, in the same words
 *   where it can. Change one, and change the other with it.
 * - “All of them happened within a single lifetime” (onceImpossible.lede)
 *   holds while the cases span 1954 to 2025. Check it if a case is added.
 * - The two futures (continuity.paragraph) stay in the conditional and are
 *   never a wager about odds. /the-choice tells them in full; /hope links
 *   there, and on to /how-it-works and /families, from `next` (“From hope to
 *   a plan”), and the closing’s secondary link goes to /the-choice.
 */

export const hope: HopeContent = {
  intro: {
    title: "Why hope is reasonable",
    lede: "Wanting more time is human. Hope is not certainty: it is what a careful person feels when the evidence points somewhere and the work is under way. Here is that evidence, every fact sourced, from JAMA and The Lancet to Nature and the New England Journal of Medicine. Weigh it with the people you love.",
    figures: [
      {
        id: "embryo",
        figure: "30.5 years",
        text: "A boy was born in 2025 from an embryo frozen in 1994, MIT Technology Review reported.",
        sourceIds: ["hamzelou-2025"],
      },
      {
        id: "kidneys",
        figure: "100 days",
        text: "Vitrified rat kidneys, stored for up to 100 days, were rewarmed and transplanted; all five recipients survived the 30-day study.",
        sourceIds: ["han-2023"],
      },
      {
        id: "crispr",
        figure: "11 years",
        text: "From the 2012 paper in Science that showed how to aim CRISPR, to the first licensed CRISPR medicine in 2023.",
        sourceIds: ["jinek-2012", "mhra-2023"],
      },
    ],
  },

  line: {
    anchor: "the-line",
    title: "The line keeps moving",
    lede: "For most of history, a stopped heart was the end. Within living memory, medicine has moved that line more than once, and people who would once have been past saving have recovered.",
    moments: [
      {
        id: "defibrillation",
        year: 1947,
        title: "A heart’s rhythm, restored by shock",
        body: "During surgery, a 14-year-old boy’s heart began to quiver instead of beating. An electric shock restored its rhythm: the first successful human defibrillation. He went on to live a normal life.",
        sourceIds: ["beck-1947"],
      },
      {
        id: "cardiac-massage",
        year: 1960,
        title: "Blood kept moving, by hand",
        body: "Researchers described closed-chest cardiac massage: rhythmic pressure on the breastbone that keeps blood moving during cardiac arrest, without surgery.",
        sourceIds: ["kouwenhoven-1960"],
      },
      {
        id: "brain-death",
        year: 1968,
        title: "A new criterion for death",
        body: "A Harvard committee proposed irreversible coma, now called brain death, as a criterion for death beside the stopped heart.",
        sourceIds: ["harvard-1968"],
      },
      {
        id: "death-in-law",
        year: 1981,
        title: "What the law calls death",
        body: "The Uniform Determination of Death Act, the US legal standard, defines death as the irreversible end of circulation and breathing, or of all brain function.",
        sourceIds: ["presidents-commission-1981"],
      },
      {
        id: "hypothermia-rescue",
        year: 1999,
        title: "Cold that protects",
        body: "Trapped in icy water in northern Norway, a skier’s body cooled to 13.7 °C and her heart stopped. Rewarmed over nine hours, she recovered well.",
        scope: "Accidental hypothermia, not cryopreservation.",
        sourceIds: ["gilbert-2000"],
      },
      {
        id: "circulatory-arrest",
        year: 2013,
        title: "Circulation stopped, on purpose",
        body: "In some aortic surgery, doctors cool patients deeply and stop circulation entirely. In one study, stops of up to 40 minutes caused no more cognitive decline than surgery without a stop.",
        sourceIds: ["chau-2013"],
      },
    ],
    close:
      "These are moments from medicine and the law. They show that what counts as irreversible has changed, and keeps changing.",
    home: {
      momentIds: ["defibrillation", "death-in-law", "hypothermia-rescue", "circulatory-arrest"],
      link: { href: "/hope#the-line", label: "Read why hope is reasonable" },
    },
  },

  onceImpossible: {
    anchor: "once-impossible",
    title: "Once impossible",
    lede: "Each of these was a frontier once, and one was held to be impossible. All of them happened within a single lifetime. The oldest are now ordinary medicine; the newest are only beginning.",
    cases: [
      {
        id: "kidney-transplant",
        year: 1954,
        title: "A kidney transplant between twins",
        body: "In the late 1940s, a leading scientist held that transplants between people would forever fail. In 1954, surgeons transplanted a kidney between identical twins. By 1990, kidney transplants numbered tens of thousands a year.",
        sourceIds: ["nobel-medicine-1990"],
      },
      {
        id: "heart-transplant",
        year: 1967,
        title: "The first human heart transplant",
        body: "In Cape Town, the first patient lived 18 days. Of the hospital’s first ten heart-transplant patients, four lived more than a year, two of them for 13 and 23 years.",
        sourceIds: ["brink-cooper-2005"],
      },
      {
        id: "ivf",
        year: 1978,
        title: "The first birth through IVF",
        body: "Louise Brown was born after her parents’ nine years of trying. By 2010, about four million people had been born through in vitro fertilization.",
        sourceIds: ["nobel-medicine-2010"],
      },
      {
        id: "frozen-embryo-birth",
        year: 1984,
        title: "A birth from a frozen embryo",
        body: "In Melbourne, a girl was born from an embryo that had been frozen and thawed, one of the world’s first such births.",
        sourceIds: ["downing-1985"],
      },
      {
        id: "crispr-medicine",
        year: 2023,
        title: "The first licensed CRISPR medicine",
        body: "Eleven years after researchers showed how to aim CRISPR, the UK licensed Casgevy. Of 31 evaluable sickle cell patients in the study the FDA reviewed, 29 went at least a year without severe pain crises.",
        sourceIds: ["jinek-2012", "mhra-2023", "fda-2023"],
      },
      {
        id: "base-editing",
        year: 2025,
        title: "A gene editor built for one child",
        body: "A baby with a rare, often fatal disease became the first person treated with a base-editing therapy built for his own mutation. Within seven weeks he could eat more protein, on less medicine.",
        sourceIds: ["musunuru-2025"],
      },
    ],
    close: "Not every frontier is crossed. These were.",
  },

  cold: {
    anchor: "the-cold",
    title: "What the cold already keeps",
    lede: "Since 1949, what the cold can keep has grown from single cells to human embryos stored for decades, brain tissue and, in animals, whole organs that worked again after transplant. Here is each step, and how established it is.",
    statusLabels: {
      routine: "Routine practice",
      shown: "Shown in research",
      preprint: "Preprint, not yet peer reviewed",
      frontier: "The frontier",
      structure: "Structure only",
    },
    rungs: [
      {
        id: "sperm",
        scale: "Sperm cells",
        result:
          "Glycerol, shown in 1949 to protect sperm during freezing, kept frozen human sperm able to fertilize after thawing. The first such pregnancy was reported in 1953.",
        year: 1953,
        status: "routine",
        sourceIds: ["polge-1949", "bunge-sherman-1953"],
      },
      {
        id: "eggs",
        scale: "Human eggs",
        result:
          "Human eggs frozen to −196 °C and thawed led to the first such pregnancy, and twins were born.",
        year: 1986,
        status: "routine",
        sourceIds: ["chen-1986", "asrm-2013"],
      },
      {
        id: "embryos",
        scale: "Human embryos",
        result:
          "MIT Technology Review reported a boy born from an embryo frozen in 1994: a record 30.5 years in storage.",
        year: 2025,
        status: "routine",
        sourceIds: ["hamzelou-2025"],
      },
      {
        id: "worm-memory",
        scale: "A worm’s memory",
        result:
          "Roundworms taught to recognize a scent as larvae still responded to it as adults, after being vitrified and revived.",
        year: 2015,
        status: "shown",
        scope: "One small study, in a millimeter-long worm.",
        sourceIds: ["vita-more-2015"],
      },
      {
        id: "brain-organoids",
        scale: "Human brain organoids",
        result:
          "Thawed human brain organoids, small lab-grown models of brain tissue, kept their structure and neural network activity.",
        year: 2024,
        status: "shown",
        sourceIds: ["xue-2024"],
      },
      {
        id: "brain-slices",
        scale: "Mouse brain slices",
        result:
          "Vitrified slices of adult mouse hippocampus, rewarmed after up to a week in deep cold, largely recovered metabolism, electrical activity and a cellular model of memory.",
        year: 2026,
        status: "shown",
        scope: "Fresh slices of mouse brain, tested over hours.",
        sourceIds: ["german-2026"],
      },
      {
        id: "tissue-samples",
        scale: "Larger tissue samples",
        result:
          "To avoid ice and cracking, rewarming must be fast and even. Nanowarming, which heats magnetic nanoparticles with a radio-frequency field, did both for vitrified samples of up to 80 mL.",
        year: 2017,
        status: "shown",
        sourceIds: ["manuchehrabadi-2017"],
      },
      {
        id: "kidneys",
        scale: "Whole organs",
        result:
          "Vitrified rat kidneys, stored for up to 100 days, were nanowarmed and transplanted, and restored full, life-sustaining kidney function.",
        year: 2023,
        status: "shown",
        scope: "Five rats, followed for 30 days.",
        sourceIds: ["han-2023"],
      },
      {
        id: "whole-brain",
        scale: "Whole-brain structure",
        result:
          "A fixative followed by vitrification kept the fine structure of whole rabbit and pig brains, with synapses clear under the electron microscope.",
        year: 2015,
        status: "structure",
        scope: "The fixative cannot be undone, so this is a method for study only.",
        sourceIds: ["song-fahy-2015", "bpf-2018"],
      },
    ],
    nature: {
      title: "Nature got there first",
      items: [
        {
          id: "wood-frogs",
          year: 2014,
          title: "Wood frogs, frozen all winter",
          body: "In Interior Alaska, wood frogs stay frozen for about 193 days in a row, at temperatures as low as −18 °C, and survive to spring.",
          sourceIds: ["larson-2014"],
        },
        {
          id: "tardigrades",
          year: 2016,
          title: "Tardigrades, after thirty years",
          body: "Tardigrades from an Antarctic moss sample kept frozen at −20 °C for 30.5 years revived, and one went on to reproduce repeatedly.",
          sourceIds: ["tsujimoto-2016"],
        },
        {
          id: "permafrost-worms",
          year: 2023,
          title: "Worms from the permafrost",
          body: "Nematode worms revived from Siberian permafrost had survived in a dormant state for about 46,000 years, according to radiocarbon dating.",
          sourceIds: ["shatilovich-2023"],
        },
      ],
    },
    close:
      "These are results from single cells to whole organs in animals. They show how much the cold already keeps, and how far that has come.",
  },

  frontier: {
    anchor: "frontier",
    title: "The frontier",
    lede: "A reasonable hope is clear about what is not yet solved. Here are four open problems, where each stands today, and what would come next.",
    labels: { standsAt: "Where it stands", next: "What would come next" },
    problems: [
      {
        id: "rewarming",
        title: "Rewarming at human scale",
        standsAt:
          "Nanowarming has rewarmed vitrified samples of up to 80 mL quickly and evenly, and rat kidneys stored for up to 100 days worked after transplantation.",
        next: "Rewarming organs the size of human ones just as quickly and evenly.",
        sourceIds: ["manuchehrabadi-2017", "han-2023"],
      },
      {
        id: "chemistry",
        title: "Better protective chemistry",
        standsAt:
          "With a vitrified rabbit kidney in 2009, getting enough cryoprotectant into the inner tissue was the chief obstacle. In 2024, a new mix kept thawed human brain organoids active.",
        next: "Mixes that reach every tissue and do less harm. Cryspar’s research asks which genes change how well human cells tolerate them.",
        sourceIds: ["fahy-2009", "xue-2024"],
      },
      {
        id: "repair",
        title: "Repair at the scale of cells",
        standsAt:
          "Gene editing inside the body has begun, as in a 2025 therapy built for one infant’s own mutation.",
        next: "Repair would take more than editing: tools that could find and mend damage in cells, in place.",
        sourceIds: ["musunuru-2025"],
      },
      {
        id: "what-is-kept",
        title: "Knowing what preservation keeps",
        standsAt:
          "Whole rabbit and pig brains kept their synapses under an irreversible fixative, for study only. Vitrified fresh mouse brain slices, tested over hours, largely recovered a cellular model of memory.",
        next: "Showing the same in brains preserved without a fixative, at human scale. Measuring what survives is one of the questions Cryspar’s research pursues.",
        sourceIds: ["bpf-2018", "german-2026"],
      },
    ],
    link: { href: "/science#open-problems", label: "Read the science behind each one" },
  },

  tracks: {
    title: "Three fields, moving at once",
    lede: "This is the work that repair after preservation would draw on. Each field shows three dated steps, with their sources.",
    fields: [
      {
        id: "organs",
        name: "Organs in the cold",
        points: [
          {
            id: "rabbit-kidney",
            year: 2009,
            text: "A rabbit kidney was vitrified, rewarmed and transplanted, and kept the rabbit alive as its only kidney.",
            sourceIds: ["fahy-2009"],
          },
          {
            id: "nanowarming",
            year: 2017,
            text: "A method called nanowarming rewarmed vitrified samples of up to 80 mL quickly and evenly.",
            sourceIds: ["manuchehrabadi-2017"],
          },
          {
            id: "rat-kidneys",
            year: 2023,
            text: "Vitrified rat kidneys, stored for up to 100 days, were nanowarmed and transplanted; all five recipients survived the 30-day study.",
            sourceIds: ["han-2023"],
          },
        ],
      },
      {
        id: "brain",
        name: "The brain in the cold",
        points: [
          {
            id: "whole-brain-structure",
            year: 2015,
            text: "A fixative followed by vitrification kept the fine structure of whole rabbit and pig brains.",
            scope: "The fixative cannot be undone, so this is a method for study only.",
            sourceIds: ["song-fahy-2015"],
          },
          {
            id: "brain-organoids",
            year: 2024,
            text: "Thawed human brain organoids, small lab-grown models of brain tissue, kept their structure and network activity.",
            sourceIds: ["xue-2024"],
          },
          {
            id: "hippocampus",
            year: 2026,
            text: "Vitrified slices of mouse hippocampus largely recovered electrical activity and a cellular model of memory.",
            scope: "Fresh slices of mouse brain, tested over hours.",
            sourceIds: ["german-2026"],
          },
        ],
      },
      {
        id: "editing",
        name: "Gene editing",
        points: [
          {
            id: "cas9",
            year: 2012,
            text: "Researchers showed that the Cas9 enzyme could be guided to cut DNA at a chosen site.",
            sourceIds: ["jinek-2012"],
          },
          {
            id: "casgevy",
            year: 2023,
            text: "The UK and then the US approved Casgevy for sickle cell disease, the first licensed CRISPR medicine.",
            sourceIds: ["mhra-2023", "fda-2023"],
          },
          {
            id: "base-editing",
            year: 2025,
            text: "An infant became the first person treated with a base-editing therapy built for his own mutation.",
            sourceIds: ["musunuru-2025"],
          },
        ],
      },
    ],
    close:
      "Each step is a result in its own field. Repair would draw on all three, and all three are moving.",
    links: [
      { href: "/science", label: "Read the science of preservation" },
      { href: "/research", label: "Read about our gene-editing research" },
    ],
  },

  vision: {
    anchor: "vision",
    title: "What medicine could become",
    lede: "Four directions in the wider field, each beginning in research that is real today. Any one of them would change medicine for everyone.",
    paragraph:
      "Picture the medicine the people who come after you could take for granted. Organs that could wait in the cold until someone needs one. Brain tissue that could come through vitrification with its connections intact. Gene editing designed for one person. Repair that could reach single cells throughout the body. Revival would draw on all of them, and each begins in work you can read about today.",
    directions: [
      {
        id: "organs",
        toward: "Toward organs that can wait",
        vision:
          "Organs that could be banked in deep cold and rewarmed when a patient needs one.",
        today:
          "In 2023, vitrified rat kidneys stored for up to 100 days were rewarmed and transplanted; all five recipients survived the 30-day study.",
        sourceIds: ["han-2023"],
      },
      {
        id: "brain",
        toward: "Toward a brain that comes through the cold",
        vision:
          "Brain tissue that could be vitrified and rewarmed with its connections and activity intact.",
        today:
          "In 2026, vitrified fresh slices of mouse brain, rewarmed after up to a week and tested over hours, largely recovered a cellular model of memory.",
        sourceIds: ["german-2026"],
      },
      {
        id: "editing",
        toward: "Toward editing designed for one person",
        vision:
          "Gene editors that could be designed for one person’s cells and delivered wherever they are needed.",
        today:
          "In 2025, a base editor built for one infant’s mutation was used inside his body. In 2026, the FDA proposed guidance to speed such therapies.",
        sourceIds: ["musunuru-2025", "fda-2026"],
      },
      {
        id: "repair",
        toward: "Toward repair at the scale of cells",
        vision:
          "Medicine that could find and mend damage in cells throughout the body.",
        today:
          "This is the frontier. In 2022, a perfusion system restored selected cellular functions across pigs’ organs after an hour without blood flow.",
        sourceIds: ["andrijevic-2022"],
      },
    ],
    close: "Research moves toward this future. Preservation keeps the chance to see it.",
    home: {
      link: { href: "/hope#vision", label: "Read more about these four directions" },
    },
  },

  continuity: {
    anchor: "continuity",
    title: "What you leave, and what you keep open",
    lede: "One begins with the plan you make now: the people you love, provided for. The other is the possibility you keep open. A good plan holds both.",
    paragraph:
      "Faced with death, people have long done two things: left something behind for the people they love, and hoped for more. A Cryspar plan does both. If revival never becomes possible, your family has been provided for and your estate passes as you chose. If it does, the possibility was kept open.",
    now: {
      heading: "What you put in place now",
      items: [
        {
          title: "Your will and directives",
          body: "Drafted by your own counsel under the law that applies to you, so the people you love are provided for.",
        },
        {
          title: "Your Bitcoin, passed on",
          body: "BitWill’s Inheritance Protocol is designed to pass your Bitcoin to the people you choose, without anyone taking custody.",
        },
        {
          title: "Your wishes, in writing",
          body: "Your preservation wishes, set down with your counsel, so the people around you know what you chose and why.",
        },
        {
          title: "Your letters",
          body: "Letters to the people you love, and to whoever is there. Try one in the portal preview, and keep the finished letters with your counsel.",
        },
      ],
    },
    open: {
      heading: "What you keep open",
      items: [
        {
          title: "Preservation and long-term care",
          body: "A team on standby, preservation at −196 °C and long-term care, so the chance to see what comes next stays open.",
        },
        {
          title: "A revival reserve",
          body: "Assets set aside in case you return, designed with your counsel and with a fallback to the heirs or charities you name. Included with Meridian and Continuum.",
        },
      ],
    },
    choice: { href: "/the-choice", label: "See how a plan provides for both futures" },
    link: { href: "/legacy", label: "See how legacy planning works with BitWill" },
  },

  letters: {
    anchor: "letters",
    /** Shown word for word on the home page as well: say what a letter gives the reader. */
    title: "A letter can say what a will cannot",
    lede: "Some letters are for the people you love. Some are for the future. One can be for you, in case you read it one day.",
    note: "A will passes on what you own. A letter passes on who you are.",
    recipients: [
      {
        id: "yourself",
        to: "Yourself",
        prompt: "What matters to me now, and what I hope for.",
      },
      {
        id: "family",
        to: "Your family",
        prompt: "What I want you to know.",
      },
      {
        id: "whoever-is-there",
        to: "Whoever is there",
        prompt: "If you are reading this one day, here is who I was.",
      },
    ],
    action: { href: "/dashboard/letters", label: "Write a letter in the portal preview" },
    home: {
      portal: { href: "/dashboard", label: "Open the portal preview" },
    },
  },

  words: {
    anchor: "words",
    title: "Words for when someone asks",
    lede: "If a spouse, a friend or an adviser asks why, here is one way to say it, in three sentences: two drawn from the evidence above, and one your own.",
    lines: [
      "Medicine keeps changing what it can restore.",
      "The cold already keeps embryos, and in animal studies, whole organs.",
      "I would rather keep the question open, and I have made sure you are provided for.",
    ],
    invitation: "Bring them to the consultation.",
    link: { href: "/families#talking", label: "Read how to begin the conversation with your family" },
  },

  lineage: {
    anchor: "lineage",
    title: "A choice people have made since 1967",
    lede: "People have chosen cryopreservation since January 1967. Choosing it today, you would have nearly sixty years more science behind you than the first person had.",
    moments: [
      {
        id: "first-cryopreservation",
        year: 1967,
        title: "The first person cryopreserved",
        body: "A retired psychology professor became the first person to be cryopreserved. Fifty years on, a 2017 report said he was still in care.",
        sourceIds: ["gwynne-2017"],
      },
      {
        id: "vitrification",
        year: 1985,
        title: "Glass instead of ice",
        body: "Researchers showed that mouse embryos cooled to −196 °C as a glass, with no ice at all, survived in high proportions.",
        sourceIds: ["rall-fahy-1985"],
      },
      {
        id: "vitrified-kidney",
        year: 2009,
        title: "A vitrified kidney, transplanted",
        body: "A rabbit kidney was vitrified, rewarmed and transplanted, and kept the rabbit alive as its only kidney.",
        sourceIds: ["fahy-2009"],
      },
      {
        id: "worm-memory",
        year: 2015,
        title: "A worm’s memory, kept through the cold",
        body: "Roundworms taught a scent as larvae still responded to it as adults, after being vitrified and revived.",
        scope: "One small study, in a millimeter-long worm.",
        sourceIds: ["vita-more-2015"],
      },
      {
        id: "thirty-year-embryo",
        year: 2025,
        title: "Thirty years in the cold",
        body: "A boy was born from an embryo frozen in 1994, after a record 30.5 years in storage, MIT Technology Review reported.",
        sourceIds: ["hamzelou-2025"],
      },
    ],
    close: "These are steps in the science of preservation, a few of many. The learning goes on.",
  },

  next: {
    anchor: "next",
    title: "From hope to a plan",
    lede: "If the reasons on this page hold for you, three pages show what a plan would mean in practice: for your decision, at each step, and for your family.",
    items: [
      {
        id: "the-choice",
        href: "/the-choice",
        title: "Making the choice",
        body: "Two futures, both provided for: what a plan gives you while you live, what it keeps open, example plans and the questions people weigh.",
      },
      {
        id: "how-it-works",
        href: "/how-it-works",
        title: "How it works",
        body: "Every step in order, from a first private conversation to long-term care at −196 °C: who takes it, and what comes next.",
      },
      {
        id: "families",
        href: "/families",
        title: "For families",
        body: "What your family would gain, how to begin the conversation, and how a family can arrange it together.",
      },
    ],
  },

  closing: {
    title: "Tomorrow is unwritten. You can have a say in it.",
    body: "One private conversation, with no obligation and at your own pace. Bring your physician, your lawyer, your family and every question you have.",
    action: "Request a private consultation",
    secondary: { href: "/the-choice", label: "Read about making the choice" },
  },

  sources: [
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
      id: "beck-1947",
      authors: "Beck CS, Pritchard WH, Feil HS",
      year: 1947,
      title: "Ventricular fibrillation of long duration abolished by electric shock",
      venue: "JAMA 135(15):985",
      url: "https://doi.org/10.1001/jama.1947.62890150005007a",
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
      id: "gilbert-2000",
      authors: "Gilbert M, Busund R, Skagseth A, Nilsen PÅ, Solbø JP",
      year: 2000,
      title: "Resuscitation from accidental hypothermia of 13.7 °C with circulatory arrest",
      venue: "The Lancet 355(9201):375–376",
      url: "https://doi.org/10.1016/S0140-6736(00)01021-7",
    },
    {
      id: "chau-2013",
      authors: "Chau KH, Friedman T, Tranquilli M, Elefteriades JA",
      year: 2013,
      title: "Deep hypothermic circulatory arrest effectively preserves neurocognitive function",
      venue: "Annals of Thoracic Surgery 96(5):1553–1559",
      url: "https://doi.org/10.1016/j.athoracsur.2013.06.127",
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
      id: "brink-cooper-2005",
      authors: "Brink JG, Cooper DKC",
      year: 2005,
      title:
        "Heart transplantation: the contributions of Christiaan Barnard and the University of Cape Town/Groote Schuur Hospital",
      venue: "World Journal of Surgery 29(8):953–961",
      url: "https://doi.org/10.1007/s00268-005-0154-2",
    },
    {
      id: "nobel-medicine-2010",
      authors: "The Nobel Assembly at Karolinska Institutet",
      year: 2010,
      title: "Press release: The Nobel Prize in Physiology or Medicine 2010",
      venue: "NobelPrize.org, 4 October 2010",
      url: "https://www.nobelprize.org/prizes/medicine/2010/press-release/",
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
      id: "manuchehrabadi-2017",
      authors: "Manuchehrabadi N, Gao Z, Zhang J, et al.",
      year: 2017,
      title:
        "Improved tissue cryopreservation using inductive heating of magnetic nanoparticles",
      venue: "Science Translational Medicine 9(379):eaah4586",
      url: "https://doi.org/10.1126/scitranslmed.aah4586",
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
      id: "fahy-2009",
      authors: "Fahy GM, Wowk B, Pagotan R, et al.",
      year: 2009,
      title: "Physical and biological aspects of renal vitrification",
      venue: "Organogenesis 5(3):167–175",
      url: "https://doi.org/10.4161/org.5.3.9974",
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
      id: "andrijevic-2022",
      authors: "Andrijevic D, Vrselja Z, Lysyy T, et al.",
      year: 2022,
      title: "Cellular recovery after prolonged warm ischaemia of the whole body",
      venue: "Nature 608(7922):405–412",
      url: "https://doi.org/10.1038/s41586-022-05016-1",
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
      id: "rall-fahy-1985",
      authors: "Rall WF, Fahy GM",
      year: 1985,
      title:
        "Ice-free cryopreservation of mouse embryos at −196 °C by vitrification",
      venue: "Nature 313(6003):573–575",
      url: "https://doi.org/10.1038/313573a0",
    },
  ],
};
