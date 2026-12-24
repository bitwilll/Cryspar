import type { CSSProperties, ReactNode } from "react";
import type { ResearchContent } from "@/content/types";
import { cn } from "@/lib/cn";
import css from "./FieldsChart.module.css";

type Fields = ResearchContent["fields"];

const at = (value: number) => ({ "--at": value }) as CSSProperties;

/**
 * Three fields on one true scale of years. On a wide screen time runs down,
 * and all three lines arrive at the same horizon: this year. On a phone each
 * field has the same scale lying down, and its results under it.
 */
export function FieldsChart({
  fields: { from, to, today, lanes },
  mark,
}: {
  fields: Fields;
  /** The citation marks of a result. */
  mark: (ids: string[]) => ReactNode;
}) {
  const years = Array.from({ length: to - from + 1 }, (_, index) => from + index);

  return (
    <div className={css.chart} style={{ "--span": to - from } as CSSProperties}>
      <ol aria-hidden="true" className={css.years}>
        {years.map((year) => (
          <li key={year} style={at(year - from)} data-now={year === to || undefined}>
            {year}
          </li>
        ))}
      </ol>
      <div aria-hidden="true" className={css.horizon}>
        <span className={css.sun} />
        <span className={css.today}>{today}</span>
      </div>

      <ul className={css.lanes}>
        {lanes.map((lane) => (
          <li key={lane.id} className={css.lane}>
            <h3 className={css.name}>{lane.name}</h3>
            <div aria-hidden="true" className={css.scale} style={{ "--first": lane.points[0].year - from } as CSSProperties}>
              {lane.points.map((point) => (
                <span key={point.id} style={at(point.year - from)} className={cn(css.dot, point.kind && css.open)} />
              ))}
            </div>
            <ol className={css.points}>
              {lane.points.map((point) => (
                <li key={point.id} style={at(point.year - from)} data-now={point.year === to || undefined}>
                  <span className={css.year}>{point.year}</span> {point.text}
                  {mark(point.sourceIds)}
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ul>
    </div>
  );
}
