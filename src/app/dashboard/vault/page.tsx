import type { Metadata } from "next";
import { BoilOff } from "@/components/art/portal/BoilOff";
import { RefillRhythm } from "@/components/art/portal/RefillRhythm";
import { VaultVessel } from "@/components/art/portal/VaultVessel";
import { Reveal } from "@/components/art/Reveal";
import {
  Caption,
  Day,
  figure,
  PageHeader,
  Surface,
  Unit,
} from "@/components/portal/primitives";
import { TemperatureTraceChart } from "@/components/portal/vault";
import { cn } from "@/lib/cn";
import { formatTemperature } from "@/lib/format";
import { vault } from "@/lib/portal/sample";

export const metadata: Metadata = {
  title: "Vault",
};

export default function VaultPage() {
  return (
    <>
      <PageHeader title="Your place in the vault">
        Held at the temperature of liquid nitrogen, checked every day and
        refilled on a schedule. The figures here are sample data.
      </PageHeader>

      <Surface labelledBy="temperature-heading">
        <div className="grid items-start gap-x-10 gap-y-9 xl:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h2 id="temperature-heading" className="type-h4">
              Temperature
            </h2>
            <p className={cn(figure.hero, "mt-6 text-abyss")}>
              {formatTemperature(vault.temperatureC)}
              <Unit>°C</Unit>
            </p>
            <p className="type-body mt-5 max-w-[34rem] text-fathom">
              Steady, as it has been every day this month.
            </p>
          </div>
          {/* Beside the figure on wide screens; under it, with its caption alongside, on narrower ones. */}
          <figure className="m-0 sm:flex sm:items-end sm:gap-8 xl:-mt-4 xl:block xl:w-[19rem]">
            <VaultVessel
              percent={vault.nitrogenLevelPercent}
              temperature={`${formatTemperature(vault.temperatureC)} °C`}
              play
              className="max-w-[19rem] flex-none"
            />
            <figcaption className="type-label mt-3 text-fathom sm:mt-0 sm:max-w-[13rem] sm:pb-4 xl:mt-3 xl:max-w-none xl:pb-0">
              A schematic, drawn from the sample figures on this page.
            </figcaption>
          </figure>
        </div>

        <div className="mt-10 border-t border-abyss/10 pt-8 sm:mt-12">
          <h3 className="type-h4">The last 30 days</h3>
          <div className="mt-6">
            <TemperatureTraceChart trace={vault.trace} />
          </div>
        </div>
      </Surface>

      <div className="mt-5 grid gap-5 xl:grid-cols-12">
        <Surface labelledBy="level-heading" className="xl:col-span-5">
          <h2 id="level-heading" className="type-h4">
            Liquid nitrogen
          </h2>
          <div className="mt-6 flex flex-wrap items-end gap-x-10 gap-y-7">
            <div>
              <Caption>Level</Caption>
              <p className={cn(figure.large, "mt-2 text-abyss")}>
                {vault.nitrogenLevelPercent}
                <Unit>%</Unit>
              </p>
            </div>
            <Reveal as="figure" className="m-0 max-w-[21rem] min-w-[15rem] flex-1">
              <RefillRhythm log={vault.refillLog} now={vault.nitrogenLevelPercent} />
              <figcaption className="type-label mt-2 text-fathom">
                The level between refills, from the log. The dot is the level now.
              </figcaption>
            </Reveal>
          </div>
          <dl className="mt-8 grid gap-5 border-t border-abyss/10 pt-6 sm:grid-cols-2 xl:grid-cols-1">
            <div>
              <dt className="type-label text-fathom">Last refill</dt>
              <dd className={cn(figure.small, "mt-1 text-abyss")}>
                <Day day={vault.lastRefill} />
              </dd>
            </div>
            <div>
              <dt className="type-label text-fathom">Next refill window</dt>
              <dd className={cn(figure.small, "mt-1 text-abyss")}>
                <Day day={vault.nextRefillWindow.from} />
                <span className="text-fathom"> to </span>
                <Day day={vault.nextRefillWindow.to} />
              </dd>
            </div>
          </dl>
        </Surface>

        <Surface labelledBy="refill-heading" quiet className="xl:col-span-7">
          <h2 id="refill-heading" className="type-h4">
            Refill log
          </h2>
          <div className="-mx-1 mt-5 overflow-x-auto px-1">
            <table
              aria-labelledby="refill-heading"
              className="w-full border-collapse text-left"
            >
              <thead>
                <tr className="border-b border-abyss/10">
                  <th
                    scope="col"
                    className="type-label py-3 pr-4 font-medium text-fathom"
                  >
                    Date
                  </th>
                  <th
                    scope="col"
                    className="type-label py-3 pr-4 text-right font-medium text-fathom"
                  >
                    Before
                  </th>
                  <th
                    scope="col"
                    className="type-label py-3 text-right font-medium text-fathom"
                  >
                    After
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-abyss/10">
                {vault.refillLog.map((entry) => (
                  <tr key={entry.day}>
                    <th scope="row" className="py-3.5 pr-4 font-normal">
                      <Day
                        day={entry.day}
                        className={cn(figure.text, "text-abyss")}
                      />
                    </th>
                    <td
                      className={cn(
                        figure.text,
                        "py-3.5 pr-4 text-right text-abyss",
                      )}
                    >
                      {entry.levelBefore}%
                    </td>
                    <td
                      className={cn(
                        figure.text,
                        "py-3.5 text-right text-abyss",
                      )}
                    >
                      {entry.levelAfter}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="type-small mt-4 text-fathom">
            Nitrogen level in the vessel before and after each refill.
          </p>
        </Surface>
      </div>

      <section
        aria-labelledby="cold-heading"
        className="mt-12 grid items-center gap-x-12 gap-y-8 sm:mt-16 md:grid-cols-[minmax(0,40rem)_auto]"
      >
        <div>
          <h2 id="cold-heading" className="type-h3">
            Why it needs refilling, not electricity
          </h2>
          <p className="type-body mt-4 text-abyss">
            Liquid nitrogen holds −196 °C by slowly boiling away. As long as some
            of it remains, the vessel cannot grow warmer, whatever happens to the
            power. The vault therefore needs refilling, not electricity: a little
            of the nitrogen leaves as gas each day, and it is topped up at regular
            intervals.
          </p>
        </div>
        <Reveal className="w-full max-w-[14rem] md:w-[14rem]">
          <BoilOff />
        </Reveal>
      </section>
    </>
  );
}
