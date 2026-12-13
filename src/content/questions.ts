import { hope } from "./hope";
import { theChoice } from "./the-choice";
import type { QuestionsContent } from "./types";

/*
 * /questions, "All questions": every question the site answers, in seven
 * topics, with the hardest linked from the top.
 *
 * Notes for whoever edits this file:
 * - Questions already answered on /membership and /legacy are shown here by
 *   reference: `from` and the exact question text. Their answers and sources
 *   come from membership.ts and legacy.ts, so the pages never disagree. Never
 *   copy one of those answers into this file to change it; change it there.
 *   “Will this work?” is one of the site’s agreed statements of the
 *   experimental status, and this page shows it word for word, from
 *   membership.ts. No answer written here states the status again.
 * - If a question in those modules is renamed or added and not referenced
 *   here, the page still shows it, at the end of its nearest topic. Update the
 *   reference so it returns to its place.
 * - “What if it never works?” and “Isn’t it selfish?” are /the-choice’s
 *   answers, read from the-choice.ts by id, so the two pages never disagree.
 *   The text after `??` is only a fallback, should an id ever change; it
 *   repeats what membership.ts and legacy.ts say and adds nothing.
 * - Every scientific or historical claim in a new answer repeats a claim the
 *   site already makes, with the same source ids. The page looks the sources
 *   up in science.ts, hope.ts, research.ts, membership.ts and legacy.ts and
 *   shows each one exactly as it is there, numbered in order of first
 *   citation.
 * - Facts about Cryspar repeat membership.ts and legacy.ts and add nothing:
 *   no people, places, numbers or inclusions. BitWill statements keep the
 *   “designed to” wording. The member portal is described as it will be once
 *   it opens; letters are something to try in the portal preview.
 * - Revival stays conditional: would, could, might, if. Never “will” about
 *   revival or return, and no odds or dates. The 30.5-year embryo rests on
 *   news reporting, so the answer says it was reported. The fixative result
 *   carries its note: the fixative cannot be undone, so it is for study only.
 *   Xue 2024 froze its organoids, so they are “thawed”, never “rewarmed”. The
 *   worm study is one small study, and says so beside the claim.
 * - No pressure: “Why not wait” answers gently, and nothing is a deadline.
 * - The prices appear once, under “Why does it cost what it costs?”, read
 *   from membership.tiers and set beside the terms statement, as on
 *   /membership. Never type a price into an answer here.
 * - Links to /hope sections are built from hope.ts’s own anchors, so they
 *   follow that page if a section is renamed.
 */

/** A link into /hope, built from the anchor hope.ts gives the section. */
const onHope = (anchor?: string) => (anchor ? `/hope#${anchor}` : "/hope");

export const questions: QuestionsContent = {
  meta: {
    title: "All questions",
    description:
      "Plain answers on Cryspar: the science, the procedure, the cost, your family, the law and belief. Every scientific answer names its published source.",
  },

  intro: {
    title: "Questions worth asking before you decide",
    lede: "Whether it could work, what happens and when, what it costs and what your family would receive: here is each answer, as plainly as we can give it. Every scientific answer names its published source, so you, your physician and your lawyer can check it.",
  },

  hardest: {
    title: "Start with the four hardest",
    questions: [
      "Will this work?",
      "What if it never works?",
      "Why does it cost what it costs?",
      "What should I tell my family?",
    ],
  },

  topics: [
    {
      id: "science",
      anchor: "the-science",
      title: "The science",
      lede: "What the cold already keeps, what has been shown in research, and where the frontier is.",
      link: { href: "/science", label: "Read the science of preservation" },
      items: [
        {
          from: "membership",
          q: "Will this work?",
          link: { href: "/science#evidence", label: "Read what has been shown, with sources" },
        },
        {
          q: "What if it never works?",
          a:
            theChoice.questions.items.find((item) => item.id === "never-works")?.a ??
            "Then the plan has still done its work for the people you love. They were provided for from the start, your wishes were in writing and your estate passed as you chose. With Meridian and Continuum, the revival reserve goes to the heirs or charities you named.",
          link: { href: "/the-choice#two-futures", label: "See how a plan provides for both futures" },
        },
        {
          q: "What does −196 °C actually do?",
          a: "It holds the body still. At −196 °C, the temperature of liquid nitrogen, there is too little heat energy for the chemistry of decay to proceed in any meaningful way. Cells can be kept at this temperature, and physical estimates suggest they could be kept for centuries. Below about −130 °C, vitrified tissue is a solid that no longer flows, so the cold holds it essentially unchanged for as long as care continues.",
          sourceIds: ["mazur-1984", "best-2008"],
        },
        {
          q: "Doesn’t freezing destroy cells?",
          a: "Ice injures them, which is why the aim is glass, not ice. Cryoprotectants replace much of the water in tissue. At high enough concentrations, and with fast enough cooling, the liquid never crystallizes: it thickens into a glass. This is vitrification. In 1985, mouse embryos vitrified at −196 °C survived in high proportions, and today fertility clinics store human eggs and embryos this way as routine practice.",
          sourceIds: ["mazur-1984", "fahy-wowk-2015", "rall-fahy-1985", "asrm-2013", "rienzi-2017"],
        },
        {
          q: "Would preservation keep my memories?",
          a: "It is the central open question. Memory is thought to live in the brain’s structure, which preservation aims to hold still. Whole rabbit and pig brains have kept their synapses with a fixative, which cannot be undone, so that method is for study only. In one small study, roundworms kept a learned response through vitrification and rewarming. Thawed human brain organoids, small lab-grown models of brain tissue, have kept their network activity. Whole brains would be the next test.",
          sourceIds: ["best-2008", "song-fahy-2015", "bpf-2018", "vita-more-2015", "xue-2024"],
        },
        {
          q: "What would revival require?",
          a: "At least three things, each still a frontier. First, rewarming quickly and evenly enough to avoid ice and cracking: rat kidneys rewarmed this way have worked after transplant, and a 2026 preprint reports human-sized pig kidneys making urine. Second, repairing injury from lost circulation and from the procedure itself, which is work for future medicine. Third, treating whatever caused death. Medicine keeps moving: in 2023, the UK and US approved the first CRISPR-based therapy, for sickle-cell disease.",
          sourceIds: ["han-2023", "han-2026", "best-2008", "mhra-2023", "fda-2023"],
          link: { href: "/science#open-problems", label: "Read where each open problem stands" },
        },
      ],
    },

    {
      id: "procedure",
      anchor: "the-procedure",
      title: "The procedure",
      lede: "What happens, in order, once legal death is pronounced, and how care continues after it.",
      link: { href: "/how-it-works", label: "See the whole path, step by step" },
      items: [
        { from: "membership", q: "When does the procedure begin?" },
        {
          q: "What happens, step by step?",
          a: "After legal death is pronounced, four stages follow, each colder than the last. First, the standby team restores circulation and oxygen mechanically, gives protective medications and cools the body in circulating ice water. Next, the blood is replaced with a cryoprotectant solution while the body is held near 0 °C. Then the body is cooled quickly through the glass transition, at roughly −120 °C to −130 °C. Last, cooling slows to −196 °C, and long-term care begins.",
          sourceIds: ["best-2008", "fahy-wowk-2015", "fahy-1990"],
          link: { href: "/how-it-works#at-the-time", label: "Follow the four stages, one by one" },
        },
        {
          q: "What does long-term care involve?",
          a: "Steady, practical work. The body is held at −196 °C in a dewar, a vessel insulated by a vacuum between its walls, which holds the cold without electricity or moving parts. Liquid nitrogen slowly boils away, so it is replenished at regular intervals, and the vessels are monitored. Because care may need to last for decades or longer, your membership agreement sets out how it is funded.",
          sourceIds: ["best-2008"],
        },
        {
          q: "How long have people been choosing this?",
          a: "Since January 1967, when a retired psychology professor became the first person to be cryopreserved. Fifty years on, a 2017 report said he was still in care. The science has moved a long way since: in 1985, researchers showed that mouse embryos cooled to −196 °C as a glass, with no ice at all, survived in high proportions. Choosing today, you would have nearly sixty years more science behind you than he had.",
          sourceIds: ["gwynne-2017", "rall-fahy-1985"],
          link: { href: onHope(hope.lineage?.anchor), label: "See how the science has moved since 1967" },
        },
        { from: "membership", q: "Who would decide to attempt revival, and when?" },
      ],
    },

    {
      id: "membership",
      anchor: "membership-and-money",
      title: "Membership and money",
      lede: "What the fee pays for, how you pay, and what stays in your hands.",
      link: { href: "/membership", label: "Compare the three memberships in full" },
      items: [
        {
          q: "Does a consultation commit me to anything?",
          a: "No. A private consultation is one conversation, with no obligation. Bring your physician, your lawyer, your family and every question you have. If you decide to go further, a medical and legal review with your physician and counsel comes next. Nothing is signed until you and your counsel have read the agreement, and each step is taken at your pace.",
          link: { href: "/how-it-works#in-life", label: "See every step of joining" },
        },
        {
          q: "Which membership fits me?",
          a: "It depends on where you live and travel, and on who is arranging it with you. Horizon is for one person who lives mostly in one region. Meridian is for one person who travels often or lives across borders, with worldwide standby. Continuum is for a family or household making the arrangement together. The procedure is the same in all three; what changes is how far standby reaches, how much support you have and who is covered.",
          link: { href: "/the-choice#examples", label: "See example plans for each membership" },
        },
        { from: "membership", q: "Why does it cost what it costs?", prices: true },
        { from: "membership", q: "Can I pay in Bitcoin?" },
        { from: "legacy", q: "Does Cryspar or BitWill ever hold my Bitcoin or my keys?" },
        { from: "membership", q: "Can I change my mind?" },
        {
          q: "Why not wait until the science is further along?",
          a: "You can. A conversation commits you to nothing, and you can take as long as you need to decide. One fact is worth weighing as you do: the arrangement is made in life. Consent, standby, documents and funding help only if they are in place before they are needed. If you decide to begin, each step is taken at your pace, with your counsel.",
          link: { href: "/the-choice#arranged-in-life", label: "Read why it is arranged in life" },
        },
      ],
    },

    {
      id: "family",
      anchor: "family",
      title: "Your family",
      lede: "How the people you love are provided for from the start, told and included.",
      link: { href: "/families", label: "Read the guide for families" },
      items: [
        { from: "membership", q: "Can my family join?" },
        { from: "legacy", q: "What will my family have to do?" },
        {
          from: "membership",
          q: "What should I tell my family?",
          link: { href: "/families#talking", label: "Read how to start the conversation" },
        },
        { from: "membership", q: "What if someone in my family objects?" },
        { from: "legacy", q: "Can my family contest this?" },
      ],
    },

    {
      id: "legacy",
      anchor: "legacy-and-the-law",
      title: "Legacy and the law",
      lede: "What the law does at legal death, and how your plan works within it.",
      link: { href: "/legacy", label: "See how legacy planning works with BitWill" },
      items: [
        { from: "membership", q: "Is this legal where I live?" },
        { from: "legacy", q: "Am I legally dead while I am preserved?" },
        { from: "membership", q: "What happens to my assets?" },
        { from: "legacy", q: "Can a trust hold assets for me in case I am revived?" },
        { from: "legacy", q: "Could Bitcoin be kept waiting for a possible revival?" },
        { from: "legacy", q: "What about assets that are not Bitcoin?" },
        { from: "legacy", q: "What does my own lawyer do?" },
        { from: "legacy", q: "Can I change my plan later?" },
        { from: "legacy", q: "What if the law changes?" },
      ],
    },

    {
      id: "beliefs",
      anchor: "beliefs-and-ethics",
      title: "Beliefs and ethics",
      lede: "Questions of hope, conscience and faith. The facts are here; the weighing is yours.",
      link: { href: "/hope", label: "Read why hope is reasonable" },
      items: [
        {
          q: "Is it reasonable to hope for this?",
          a: "Yes, if hope means what it should: not certainty, but what a careful person feels when the evidence points somewhere and the work is under way. What counts as irreversible has moved before: in 1947, an electric shock restored a quivering heart’s rhythm, the first successful human defibrillation. In 2025, a baby was born from an embryo frozen 30.5 years earlier, MIT Technology Review reported. Animal kidneys have been vitrified, rewarmed and transplanted. The judgment is yours to make.",
          sourceIds: ["beck-1947", "hamzelou-2025", "fahy-2009", "han-2023"],
          link: { href: onHope(hope.line.anchor), label: "See how medicine has redrawn the line" },
        },
        {
          q: "Isn’t it selfish?",
          a:
            theChoice.questions.items.find((item) => item.id === "selfish")?.a ??
            "It need not be. Faced with death, people have long done two things: left something behind for the people they love, and hoped for more. A Cryspar plan does both, and provides for your family first, from the start. Before you sign, your counsel can show what the fee and any revival reserve would mean for your heirs. The possibility is for you; the provision is for them.",
          link: { href: "/families", label: "Read what it means for your family" },
        },
        {
          q: "Does it conflict with my faith?",
          a: "Only you can answer that, with the people you trust to help you think it through. It is a personal question, and it deserves time. You are welcome to bring a faith adviser to the consultation, alongside your family, your physician and your lawyer, and to put every question to us there. Your wishes, whatever they are, can be set down in writing with your counsel.",
        },
        {
          q: "Would membership change my medical care?",
          a: "Your treatment stays yours to decide, with your physicians. Nothing in the procedure begins until legal death has been pronounced, by a physician or another person the law authorizes, and stabilization does not change that legal status. While you live, Cryspar’s part is planning: your standby plan, your medical alert details and your documents. If you cannot decide for yourself, your directive and the healthcare proxy you name apply.",
        },
      ],
    },

    {
      id: "about",
      anchor: "about-cryspar",
      title: "About Cryspar",
      lede: "What Cryspar does, who it works with, and how to check what it tells you.",
      link: { href: "/about", label: "Read about Cryspar" },
      items: [
        {
          q: "Why does Cryspar fund gene-editing research?",
          a: "Because preservation holds the body still, and repair would come after. Gene editing is one of the tools repair could draw on, and it is moving fast: from a 2012 discovery to the first licensed CRISPR medicine in 2023. Part of the membership fee funds Cryspar’s research program, which asks focused questions, such as which genes change how well human cells tolerate cryoprotectants.",
          sourceIds: ["jinek-2012", "mhra-2023", "fda-2023"],
          link: { href: "/research", label: "Read about the research program" },
        },
        {
          q: "What is the member portal?",
          a: "A private place for your plan. Once it opens, it will keep copies of your will, directives and written wishes, and if you have a BitWill plan, it will show only that plan’s status, never your balances. The signed originals stay with your counsel and trustees. On this website you can try a preview now: it shows a fictional member and sample figures, and you can write a letter in it.",
          link: { href: "/dashboard", label: "Open the portal preview" },
        },
        { from: "membership", q: "What happens if Cryspar ceases to exist?" },
        {
          q: "How can I check what you tell me?",
          a: "Start with the sources. The science on this website is cited to its sources, in journals such as Nature, Science and the New England Journal of Medicine, and preprints are labelled as preprints. Then bring your physician and your lawyer to the consultation and put the same questions to them. Before you sign anything, you and your counsel read the full membership agreement.",
          link: { href: "/disclosures", label: "Read the disclosures" },
        },
      ],
    },
  ],

  voices: {
    title: "In their own words",
    lede: "Members, their families and their advisers, quoted with written consent. Any connection to Cryspar is shown beside their words.",
  },

  sources: {
    title: "Sources",
    lede: "The publications behind the answers above, numbered in the order they are first cited. The numbers match the marks under each answer.",
  },

  closing: {
    title: "Some questions are best asked in person.",
    body: "One private conversation, with no obligation. Bring your physician, your lawyer, your family and every question this page has not answered.",
    action: "Request a private consultation",
    secondary: { href: "/the-choice", label: "Read about making the choice" },
  },
};
