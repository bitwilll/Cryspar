import { SeaScene } from "@/components/art/sea/SeaScene";
import { ConsultationForm } from "@/components/site/ConsultationForm";
import { Container, TextLink } from "@/components/ui";
import { pageMetadata } from "@/lib/site";
import { beginLink } from "@/server/begin";
import { consultationOpen } from "@/server/env";

export const metadata = pageMetadata({
  title: "Request a private consultation",
  description:
    "One private conversation with Cryspar, at a time that suits you. Nothing is signed, and anyone you would like beside you is welcome.",
  path: "/consultation",
});

/*
 * The form is the page: a letter, written on the shore in full morning light.
 * Beside it stands only what is true of every request. What the conversation
 * covers, who holds it and how soon we reply wait for the founder, so the
 * page names none of them.
 */
export default function ConsultationPage() {
  const begin = beginLink();

  return (
    /* As tall as the letter, sent or not, so that the sun stays below the words beside it. */
    <div className="relative isolate [--sea-h:clamp(9rem,26svh,15rem)] max-lg:[&_.sea-birds]:hidden lg:min-h-[72rem]">
      <SeaScene className="absolute inset-0 -z-10" sunX={0.2} sunLift={0.62} warmth={0.6} />
      <Container className="grid grid-cols-1 gap-x-10 gap-y-11 pt-[calc(var(--header-h)+3rem)] pb-20 lg:grid-cols-12 lg:pt-[calc(var(--header-h)+4rem)] lg:pb-24">
        <div className="lg:col-span-5">
          <h1 className="type-h1 text-abyss">Start with a conversation.</h1>
          <p className="type-lede mt-6 max-w-[27rem] text-abyss/90">
            Tell us who you are and what is on your mind. We reply to find a time that suits you.
          </p>
          <div className="mt-8 grid max-w-[27rem] gap-4">
            <p className="type-body">
              It is private, and there is room beside you for whoever you would like: your partner,
              your physician, your lawyer, someone from your faith.
            </p>
            <p className="type-body">
              It is not a commitment. Nothing is signed, and you can take as long as you need to
              decide.
            </p>
            <p className="type-body">
              Not ready to talk?{" "}
              <TextLink href={begin.href} className="font-medium">
                {begin.label}
              </TextLink>
              , or{" "}
              <TextLink href="/questions" className="font-medium">
                read every question first
              </TextLink>
              .
            </p>
          </div>
        </div>
        <div className="lg:col-span-7 lg:col-start-6 xl:col-span-6 xl:col-start-7">
          <ConsultationForm enabled={consultationOpen()} />
        </div>
      </Container>
    </div>
  );
}
