import { Glass } from "@/components/art/glass/Glass";
import { TIER_GLASS } from "@/components/site/tierGlass";
import type { ComparisonRow, Tier } from "@/content/types";
import { cn } from "@/lib/cn";
import styles from "./CompareTable.module.css";

/** What the content writes for something a membership does not include. */
const NONE = "—";

type Run = { value: string; from: number; span: number };

/** Neighbours that share a value share one cell. */
function runs(values: ComparisonRow["values"]): Run[] {
  const found: Run[] = [];
  values.forEach((value, from) => {
    const last = found.at(-1);
    if (last?.value === value) last.span += 1;
    else found.push({ value, from, span: 1 });
  });
  return found;
}

const differs = (row: ComparisonRow) => new Set(row.values).size > 1;

/** "Member portal", or "Will and directives, coordinated with your lawyer". */
function shared({ label, values: [value] }: ComparisonRow): string {
  return value === "Included" ? label : `${label}, ${value.charAt(0).toLowerCase()}${value.slice(1)}`;
}

/**
 * The three memberships, line by line: every row that changes, and a last one
 * for all that is the same in the three. The rules of a table are switched off
 * so that a phone can lay it out its own way, so its roles are written out for
 * assistive technology.
 */
export function CompareTable({ tiers, rows }: { tiers: Tier[]; rows: ComparisonRow[] }) {
  return (
    <table role="table" aria-labelledby="compare-title" className={styles.table}>
      <thead role="rowgroup" className={styles.head}>
        <tr role="row" className={styles.row}>
          <td role="cell" className="max-lg:hidden" />
          {tiers.map((tier) => (
            <th key={tier.id} role="columnheader" scope="col" className={styles.name}>
              <Glass name={TIER_GLASS[tier.id]} sizes="(min-width: 64rem) 7rem, 3.5rem" className="-ml-1" />
              {tier.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className={styles.body}>
        {rows.filter(differs).map((row) => (
          <tr key={row.label} role="row" className={styles.row}>
            <th role="rowheader" scope="row" className={styles.label}>
              {row.label}
            </th>
            {runs(row.values).map(({ value, from, span }) => (
              <td
                key={from}
                role="cell"
                colSpan={span}
                aria-colspan={span}
                style={{ gridColumnEnd: `span ${span}` }}
                className={cn(styles.value, value === NONE && styles.none)}
              >
                {value === NONE ? "Not included" : value}
              </td>
            ))}
          </tr>
        ))}
        <tr role="row" className={styles.row}>
          <th role="rowheader" scope="row" className={styles.label}>
            In all three
          </th>
          <td role="cell" colSpan={tiers.length} aria-colspan={tiers.length} className={cn(styles.value, styles.all)}>
            <ul className={styles.shared}>
              {rows
                .filter((row) => !differs(row))
                .map((row) => (
                  <li key={row.label}>{shared(row)}</li>
                ))}
            </ul>
          </td>
        </tr>
      </tbody>
    </table>
  );
}
