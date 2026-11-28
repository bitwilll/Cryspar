import type { QA } from "@/content/types";
import { cn } from "@/lib/cn";

/** Questions as native disclosure rows: keyboard and screen-reader friendly with no script. */
export function Faq({ items, className }: { items: QA[]; className?: string }) {
  return (
    <div className={cn("border-b border-abyss/14", className)}>
      {items.map((item) => (
        <details key={item.q} className="group border-t border-abyss/14">
          <summary className="flex list-none items-start justify-between gap-6 py-6 text-abyss">
            <span className="font-serif text-[1.3125rem] leading-[1.3] sm:text-[1.4375rem]">
              {item.q}
            </span>
            <span className="disclosure-mark mt-2.5 text-tide" aria-hidden="true" />
          </summary>
          <p className="type-body max-w-[44rem] pr-10 pb-8 text-fathom">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
