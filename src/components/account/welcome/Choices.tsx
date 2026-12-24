import type { ReactNode } from "react";
import { Lit } from "@/components/portal/controls";
import { cn } from "@/lib/cn";

/** Answers to choose from, as lines under hairlines. Named by the question above them. */
export function Choices({ children, describedBy }: { children: ReactNode; describedBy?: string }) {
  return (
    <fieldset
      aria-labelledby="question"
      aria-describedby={describedBy}
      className="min-w-0 divide-y divide-abyss/12 border-y border-abyss/12"
    >
      {children}
    </fieldset>
  );
}

/** One answer. The whole line is the target, and choosing it lights it. */
export function Choice({
  type = "radio",
  name,
  checked,
  onChange,
  label,
  hint,
  end,
}: {
  type?: "radio" | "checkbox";
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint?: string;
  /** At the far end of the first line, where the eye compares: a price. */
  end?: ReactNode;
}) {
  return (
    <label
      className={cn(
        "relative isolate flex min-h-[clamp(2.75rem,5.8svh,3.25rem)] cursor-pointer items-center gap-4 py-2",
        // The light behind the line reaches past it on both sides, so the words stay where the question begins.
        "before:absolute before:-inset-x-3 before:inset-y-0 before:-z-10 before:rounded-lg before:transition-colors before:duration-200",
        "hover:before:bg-white/45 has-checked:before:bg-white/60",
      )}
    >
      <Lit
        type={type}
        name={name}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span
        className={cn(
          "grid min-w-0 flex-1 items-baseline sm:gap-x-5",
          !end && "sm:grid-cols-[auto_minmax(0,1fr)]",
        )}
      >
        {/* With larger text the end takes a line of its own. */}
        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="type-h4 text-balance text-abyss max-sm:text-[1.125rem]">{label}</span>
          {end}
        </span>
        {hint ? (
          <span className={cn("type-small text-balance text-abyss/85", !end && "sm:text-right")}>
            {hint}
          </span>
        ) : null}
      </span>
    </label>
  );
}
