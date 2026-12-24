import { Deep } from "@/components/site/Sections";
import { SourceMarks } from "@/components/site/SourceMarks";
import type { FamiliesContent, Source } from "@/content/types";
import { cn } from "@/lib/cn";
import { siteUrl } from "@/lib/site";
import { MessageToSend } from "./MessageToSend";

/**
 * A first conversation, set as a play: who speaks in the margin, what they say
 * beside it. The reader's own lines are the larger ones, because they are the
 * ones to be said aloud. On wide screens the heading stays beside them as they
 * go by, and at the end, for those who would rather write, is a message to send.
 */
export function TalkingSection({
  talking,
  sentAnchor,
  sources,
}: {
  talking: FamiliesContent["talking"];
  /** Where the message leads: the part of the page for the one who was sent it. */
  sentAnchor: string;
  sources: Source[];
}) {
  const { anchor, title, lede, setting, speakers, turns, message } = talking;

  return (
    // Clipped rather than hidden: a hidden overflow would keep the heading from staying in view.
    <div className="[&>section]:overflow-clip">
      <Deep id={anchor} labelledBy="talking-title">
        <div className="grid gap-x-10 lg:grid-cols-12 lg:grid-rows-[1fr_auto]">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+3.5rem)] lg:pb-16">
              <h2 id="talking-title" className="type-h2">
                {title}
              </h2>
              <p className="type-lede mt-6 max-w-[25rem] text-white/90">{lede}</p>
            </div>
          </div>

          <div className="mt-14 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:mt-2">
            <p className="text-white/90 lg:ml-20">{setting}</p>
            <dl className="mt-8 space-y-7 lg:mt-9 lg:space-y-8">
              {turns.map(({ who, text, sourceIds }) => (
                <div key={text} className="grid items-baseline gap-y-1.5 lg:grid-cols-[5rem_1fr]">
                  <dt className="type-small text-sky lg:text-[1.0625rem]">{speakers[who]}</dt>
                  <dd
                    className={cn(
                      "font-serif font-light text-pretty",
                      who === "you"
                        ? "text-[clamp(1.5rem,1.2rem+0.9vw,1.875rem)] leading-[1.32] tracking-[-0.008em] text-white"
                        : "text-[clamp(1.3125rem,1.15rem+0.55vw,1.5rem)] leading-[1.35] text-zenith",
                    )}
                  >
                    {text}
                    {sourceIds ? <SourceMarks ids={sourceIds} sources={sources} basePath="/families" /> : null}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <MessageToSend
            message={message}
            address={`${siteUrl}/families#${sentAnchor}`}
            className="mt-16 lg:col-span-4 lg:row-start-2 lg:mt-0"
          />
        </div>
      </Deep>
    </div>
  );
}
