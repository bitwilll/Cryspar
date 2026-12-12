import { ScaleLadder } from "@/components/art/hope/ScaleLadder";
import { Reveal } from "@/components/art/Reveal";
import { Section, Status } from "@/components/ui";
import { hope } from "@/content";
import type { HopeRung } from "@/content/types";
import { cn } from "@/lib/cn";
import { CloseLine, HopeMarks, Scope, titleId } from "../HopeParts";

/*
 * Results that keep structure only, not function (status "structure"): the
 * whole brains kept with a fixative, which cannot be undone. They stand
 * beside the ladder, never on it, so a fixed brain never reads as a rung
 * reached on the way to a whole body.
 */
function isStructureOnly(rung: HopeRung): boolean {
  return rung.status === "structure";
}

/** A filled dot for what is in place (routine, or shown in research); an open ring for the rest. */
function tone(rung: HopeRung): "tide" | "muted" {
  return rung.status === "routine" || rung.status === "shown" ? "tide" : "muted";
}

/** A rung's name, its status and its year, on one line that wraps. */
function RungHead({
  rung,
  label,
  headingId,
}: {
  rung: HopeRung;
  label?: string;
  headingId?: string;
}) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
      <h3 id={headingId} className="type-h4 text-abyss">
        {rung.scale}
      </h3>
      {label ? <Status tone={tone(rung)}>{label}</Status> : null}
      {rung.year ? (
        <p className="type-figure ml-auto text-[1.5rem] leading-none text-abyss">{rung.year}</p>
      ) : null}
    </div>
  );
}

function RungBody({ rung }: { rung: HopeRung }) {
  return (
    <>
      <p className="type-small mt-3 max-w-[36rem] text-fathom">
        {rung.result}
        <HopeMarks ids={rung.sourceIds} />
      </p>
      {rung.scope ? <Scope className="mt-2.5">{rung.scope}</Scope> : null}
    </>
  );
}

/**
 * 3. What the cold already keeps. The list is the labelled ladder: one row
 * for each result that recovered function, from single cells to whole
 * organs, each with its status, year and source, beside the drawing of the
 * same ladder, which stays in view on wide screens. The drawing's rungs are
 * evenly spaced, so its caption says it is not drawn to scale. The ladder
 * ends in open sky: the frontier is never listed as a rung (the next section
 * names it). The closing line under the list carries the scope line.
 * Structure-only results stand apart, under it. Then the panel on what
 * nature already does.
 */
export function TheColdSection() {
  const { cold } = hope;
  const id = titleId(cold.anchor);
  const labels = cold.statusLabels;

  const reached = cold.rungs.filter((rung) => rung.status !== "frontier");
  const ladder = reached.filter((rung) => !isStructureOnly(rung));
  const apart = reached.filter(isStructureOnly);

  return (
    <Section id={cold.anchor} aria-labelledby={id} rule>
      <div className="grid gap-x-10 lg:grid-cols-12">
        <div className="lg:col-span-7 lg:col-start-6 lg:row-start-1">
          <h2 id={id} className="type-h2">
            {cold.title}
          </h2>
          <p className="type-lede mt-6 max-w-[36rem] text-fathom">{cold.lede}</p>
        </div>

        <div className="mt-12 lg:col-span-4 lg:row-span-2 lg:row-start-1 lg:mt-0">
          <Reveal className="max-w-[12rem] sm:max-w-[14rem] lg:sticky lg:top-[calc(var(--header-h)+2.5rem)] lg:max-w-[17.5rem]">
            <ScaleLadder rungs={ladder.length} />
            {/* Inside the sticky block, so the caption stays with the drawing it describes. */}
            <p className="type-small mt-4 text-pretty text-fathom">
              Ordered from single cells to whole organs, not drawn to scale.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 lg:col-span-7 lg:col-start-6 lg:row-start-2 lg:mt-14">
          <ol className="border-b border-abyss/14">
            {ladder.map((rung) => (
              <li key={rung.id} className="border-t border-abyss/14 py-6 lg:py-7">
                <RungHead rung={rung} label={labels[rung.status]} />
                <RungBody rung={rung} />
              </li>
            ))}
          </ol>

          <CloseLine className="mt-10">{cold.close}</CloseLine>

          {apart.map((rung) => (
            <aside
              key={rung.id}
              aria-labelledby={`${rung.id}-title`}
              className="mt-12 rounded-[1.25rem] border border-abyss/14 p-6 sm:p-7"
            >
              <RungHead rung={rung} label={labels.structure} headingId={`${rung.id}-title`} />
              <RungBody rung={rung} />
            </aside>
          ))}
        </div>
      </div>

      <NaturePanel className="mt-16 lg:mt-24" />
    </Section>
  );
}

/** Animals that come through the cold on their own: a side panel, not more rungs. */
function NaturePanel({ className }: { className?: string }) {
  const { anchor, nature } = hope.cold;
  const id = `${anchor}-nature-title`;

  return (
    <aside
      aria-labelledby={id}
      className={cn("glass-quiet rounded-[1.25rem] p-7 sm:p-10 lg:p-12", className)}
    >
      <h3 id={id} className="type-h3">
        {nature.title}
      </h3>
      <ul className="mt-8 grid gap-x-10 gap-y-8 lg:grid-cols-3">
        {nature.items.map((item) => (
          <li key={item.id}>
            <h4 className="type-h4 text-abyss">{item.title}</h4>
            <p className="type-small mt-2 max-w-[34rem] text-fathom">
              {item.body}
              <HopeMarks ids={item.sourceIds} />
            </p>
            {item.scope ? <Scope className="mt-2">{item.scope}</Scope> : null}
          </li>
        ))}
      </ul>
    </aside>
  );
}
