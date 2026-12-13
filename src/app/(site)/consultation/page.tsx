import { consultationEnabled } from "@/lib/consultation";
import { pageMetadata } from "@/lib/site";
import { Conversation } from "@/components/art/membership/Conversation";
import { StepMark } from "@/components/art/pages/StepMarks";
import { Reveal } from "@/components/art/Reveal";
import { ConsultationForm } from "@/components/site/ConsultationForm";
import { Container, TextLink } from "@/components/ui";

export const metadata = pageMetadata({
  title: "Request a private consultation",
  description:
    "One private conversation with Cryspar, with no obligation and nothing to sign. Bring your physician, your lawyer, your family and every question you have.",
  path: "/consultation",
});

/*
 * Only what is true of every request: what is sent, how we reply, and what
 * the visitor decides. What the conversation covers waits for the founder,
 * so the page names no agenda. The privacy line repeats /disclosures#privacy;
 * the later steps are those of “How joining works” on /membership.
 */
const steps = [
  {
    title: "You send a few lines",
    body: "Your name, how to reach you and anything you would like us to know. We use it only to reply to you.",
  },
  {
    title: "We arrange a private conversation",
    body: "We reply to find a time that suits you, and the people you would like with you.",
  },
  {
    title: "You decide what happens next",
    body: "Take as long as you need. If you go further, a medical and legal review comes next, and nothing is signed until you and your counsel have read the agreement.",
  },
];

/*
 * The words, the form, the drawing, then what happens after a request is
 * sent. On wide screens the words stand beside the form and the drawing
 * settles under them, level with the end of the form; the steps follow
 * across the full width. On narrow screens it is one column in that order,
 * so the form comes straight after the words.
 */
export default function ConsultationPage() {
  const enabled = consultationEnabled();

  return (
    <div className="pt-[calc(var(--header-h)+4.5rem)] pb-24 sm:pt-[calc(var(--header-h)+6.5rem)]">
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5 lg:row-start-1">
            <h1 className="type-h1 text-abyss">Start with one private conversation</h1>
            <p className="type-lede mt-7 max-w-[30rem] text-abyss/90">
              There is no obligation and nothing to sign. Ask every question you have, and take as
              long as you need to decide.
            </p>
            <p className="type-body mt-6 max-w-[30rem] text-fathom">
              Bring anyone you would like beside you: your spouse or partner, your physician, your
              lawyer, your family or a faith adviser. Their questions are as welcome as yours.
            </p>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1">
            <ConsultationForm enabled={enabled} />
          </div>

          <Reveal className="w-full max-w-[22rem] justify-self-center sm:max-w-[26rem] lg:col-span-5 lg:row-start-2 lg:max-w-none lg:self-end lg:justify-self-stretch">
            <Conversation />
          </Reveal>
        </div>

        <section aria-labelledby="next-title" className="mt-20 lg:mt-28">
          <h2 id="next-title" className="type-h3">
            What happens next
          </h2>
          <Reveal as="ol" className="mt-6 grid gap-x-10 border-b border-abyss/14 md:grid-cols-3">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="grid grid-cols-[2.75rem_1fr] gap-x-2 border-t border-abyss/14 py-7 sm:grid-cols-[3.5rem_1fr] sm:gap-x-5"
              >
                <div className="flex flex-col items-center gap-3">
                  <span className="type-figure text-[1.75rem] leading-none text-tide">
                    {index + 1}
                  </span>
                  <StepMark index={index} className="max-sm:size-10 sm:size-14" />
                </div>
                <div>
                  <h3 className="type-h4">{step.title}</h3>
                  <p className="type-small mt-1.5 max-w-[30rem] text-fathom">{step.body}</p>
                </div>
              </li>
            ))}
          </Reveal>
          <p className="type-small mt-6 text-fathom">
            Prefer to read first?{" "}
            <TextLink href="/questions" className="font-medium text-abyss">
              Read every question
            </TextLink>
            , or{" "}
            <TextLink href="/how-it-works" className="font-medium text-abyss">
              see how it works, step by step
            </TextLink>
            .
          </p>
        </section>
      </Container>
    </div>
  );
}
