import { ButtonLink } from "@/components/ui";

const figures = [
  { value: "−196", unit: "°C", label: "Your place in the vault" },
  { value: "35", unit: "%", label: "Held in reserve for you" },
  { value: "5", unit: "of 7", label: "Readiness steps in place" },
];

/** A still from the member portal, using the same sample figures the preview opens with. */
export function PortalGlimpse() {
  return (
    <div className="glass rounded-[1.25rem] p-7 sm:p-10">
      <dl className="grid gap-8 sm:grid-cols-3 sm:gap-6">
        {figures.map((figure) => (
          <div
            key={figure.label}
            className="border-t border-abyss/12 pt-6 first:border-t-0 first:pt-0 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6 sm:first:border-l-0 sm:first:pl-0"
          >
            <dt className="type-small order-2 text-fathom">{figure.label}</dt>
            <dd className="type-figure mt-2 text-[clamp(2.5rem,1.8rem+2.4vw,3.75rem)] leading-none text-abyss">
              {figure.value}
              <span className="ml-1.5 align-baseline font-sans text-[0.3em] font-medium tracking-normal text-fathom">
                {figure.unit}
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-abyss/10 pt-7">
        <ButtonLink href="/dashboard" variant="quiet">
          Open the portal preview
        </ButtonLink>
        <p className="type-small text-fathom">Sample data. Nothing you enter leaves your browser.</p>
      </div>
    </div>
  );
}
