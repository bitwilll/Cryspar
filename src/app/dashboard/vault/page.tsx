import type { Metadata } from "next";
import {
  Caption,
  Day,
  figure,
  PageHeader,
  Surface,
  Unit,
} from "@/components/portal/primitives";
import { TemperatureTraceChart, VesselGauge } from "@/components/portal/vault";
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
          <div className="mt-6 flex items-end gap-6 sm:gap-8">
            <VesselGauge
              percent={vault.nitrogenLevelPercent}
              className="h-40 w-auto flex-none sm:h-48"
            />
            <div className="pb-1">
              <Caption>Level</Caption>
              <p className={cn(figure.large, "mt-2 text-abyss")}>
                {vault.nitrogenLevelPercent}
                <Unit>%</Unit>
              </p>
            </div>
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
        className="mt-12 max-w-[40rem] sm:mt-16"
      >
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
      </section>
    </>
  );
}
