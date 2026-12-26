import copies from "@/components/art/cell/images/copies.webp";
import divides from "@/components/art/cell/images/divides.webp";
import feeds from "@/components/art/cell/images/feeds.webp";
import grows from "@/components/art/cell/images/grows.webp";
import { Deep } from "@/components/site/Sections";
import { spudcell } from "@/content";
import { CellRound } from "./CellRound";
import { Marks } from "./parts";

const pictures = { feeds, grows, copies, divides };

/** Below the surface once, where the parts have become a cell and it goes on its round. */
export function RoundSection() {
  const { anchor, title, lede, sourceIds, control, play, pause, steps, note } = spudcell.round;

  return (
    <Deep id={anchor} labelledBy="round-title" className="lg:pt-[calc(var(--header-h)+1.75rem)] lg:pb-10">
      <CellRound
        control={control}
        play={play}
        pause={pause}
        note={note}
        steps={steps.map((step) => ({ ...step, picture: pictures[step.id] }))}
      >
        <h2 id="round-title" className="type-h2">
          {title}
        </h2>
        <p className="type-lede mt-5 text-balance text-haze">
          {lede}
          <Marks ids={sourceIds} />
        </p>
      </CellRound>
    </Deep>
  );
}
