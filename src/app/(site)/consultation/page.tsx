import { consultationEnabled } from "@/lib/consultation";
import { pageMetadata } from "@/lib/site";
import { StepMark } from "@/components/art/pages/StepMarks";
import { ConsultationForm } from "@/components/site/ConsultationForm";
import { Container } from "@/components/ui";

export const metadata = pageMetadata({
  title: "Request a private consultation",
  description:
    "One private conversation with Cryspar, with no obligation. Bring your physician, your lawyer, your family and every question you have.",
  path: "/consultation",
});

const steps = [
  {
    title: "You send a few lines",
    body: "Your name, how to reach you, and anything you want us to know before we speak.",
  },
  {
    title: "We arrange a private conversation",
    body: "Private, at a time that suits you. Your physician, your lawyer and your family are welcome to join.",
  },
  {
    title: "You decide what happens next",
    body: "Take as long as you need. Whatever you decide, you will decide it with the full picture.",
  },
];

export default function ConsultationPage() {
  const enabled = consultationEnabled();

  return (
    <div className="pt-[calc(var(--header-h)+4.5rem)] pb-24 sm:pt-[calc(var(--header-h)+6.5rem)]">
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <h1 className="type-h1 text-abyss">Start with a conversation.</h1>
            <p className="type-lede mt-7 max-w-[30rem] text-abyss/90">
              A consultation is private, unhurried and free of obligation. Bring every question
              you have, and anyone you would like beside you.
            </p>

            <ol className="mt-12 max-w-[30rem]">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className="grid grid-cols-[2.75rem_1fr] gap-x-2 border-t border-abyss/14 py-6 sm:grid-cols-[3.5rem_1fr] sm:gap-x-5"
                >
                  <div className="flex flex-col items-center gap-3">
                    <span className="type-figure text-[1.75rem] leading-none text-tide">
                      {index + 1}
                    </span>
                    <StepMark index={index} play className="max-sm:size-10 sm:size-14" />
                  </div>
                  <div>
                    <h2 className="type-h4">{step.title}</h2>
                    <p className="type-small mt-1.5 text-fathom">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <ConsultationForm enabled={enabled} />
          </div>
        </div>
      </Container>
    </div>
  );
}
