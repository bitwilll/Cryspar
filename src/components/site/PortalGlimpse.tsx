import { Status, TextLink } from "@/components/ui";
import { site } from "@/content";
import { cn } from "@/lib/cn";
import { formatTemperature } from "@/lib/format";
import { initialReadiness, initialReserveShare, readinessItems, vault } from "@/lib/portal/sample";

/**
 * A still from the member portal preview. The figures are read from the
 * preview's own sample data, so the still always matches what the preview
 * opens with, and it is marked as sample data before anything else.
 */
export function PortalGlimpse({
  action,
  className,
}: {
  /** The link into the preview, set under the figures. */
  action: { href: string; label: string };
  className?: string;
}) {
  const words = site.portalGlimpse;
  const figures = [
    { value: formatTemperature(vault.temperatureC), unit: "°C", label: words.vault },
    { value: String(initialReserveShare), unit: "%", label: words.reserve },
    {
      value: String(initialReadiness.length),
      unit: `of ${readinessItems.length}`,
      label: words.readiness,
    },
  ];

  return (
    <div className={cn("glass rounded-[1.25rem] p-7 sm:p-9", className)}>
      <Status tone="muted">{words.sample}</Status>
      <dl className="mt-7 grid gap-7 sm:grid-cols-3 sm:gap-6">
        {figures.map((figure) => (
          <div
            key={figure.label}
            className="flex flex-col border-t border-abyss/12 pt-6 first:border-t-0 first:pt-0 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6 sm:first:border-l-0 sm:first:pl-0"
          >
            {/* The figure reads first; the label stays first for assistive technology. */}
            <dt className="type-small order-2 mt-2 text-fathom">{figure.label}</dt>
            <dd className="type-figure text-[clamp(2.25rem,1.7rem+1.8vw,3.25rem)] leading-none text-abyss">
              {figure.value}
              <span className="ml-1.5 align-baseline font-sans text-[0.3em] font-medium tracking-normal text-fathom">
                {figure.unit}
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="type-body mt-8 border-t border-abyss/10 pt-6">
        <TextLink href={action.href} className="font-medium">
          {action.label}
        </TextLink>
      </p>
    </div>
  );
}
