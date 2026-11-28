import { Status } from "@/components/ui";
import type { LegacyInstrument, LegacyProvider } from "@/content/types";

const providerLabel: Record<LegacyProvider, string> = {
  cryspar: "Cryspar",
  bitwill: "With BitWill",
  counsel: "Your own counsel",
  shared: "Cryspar and BitWill",
};

/**
 * The legacy instruments as ruled rows. Each one says who delivers it, because
 * who holds what is the whole point of the page.
 */
export function InstrumentList({
  instruments,
  detailed = false,
}: {
  instruments: LegacyInstrument[];
  /** Show each instrument's points as well as its summary. */
  detailed?: boolean;
}) {
  return (
    <ul className="border-b border-abyss/14">
      {instruments.map((instrument) => (
        <li
          key={instrument.id}
          className="grid gap-x-10 gap-y-4 border-t border-abyss/14 py-8 lg:grid-cols-12 lg:py-10"
        >
          <div className="lg:col-span-4">
            <h3 className="type-h3">{instrument.name}</h3>
            <Status
              tone={instrument.provider === "bitwill" || instrument.provider === "shared" ? "tide" : "muted"}
              className="mt-3"
            >
              {providerLabel[instrument.provider]}
            </Status>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <p className="type-body max-w-[38rem] text-abyss/90">{instrument.summary}</p>
            {detailed ? (
              <ul className="mt-5 max-w-[38rem] space-y-2.5">
                {instrument.points.map((point) => (
                  <li key={point} className="type-small flex gap-3 text-fathom">
                    <span
                      aria-hidden="true"
                      className="mt-[0.6em] h-px w-3 flex-none bg-tide"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
