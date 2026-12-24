import { cn } from "@/lib/cn";

/** A light beside a line of a list: on once what the line is about is in place. The line says so in words as well. */
export function Light({ lit, className }: { lit: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-block size-3.5 flex-none rounded-full ring-1 ring-inset",
        lit ? "ring-tide/45" : "ring-abyss/40",
        className,
      )}
    >
      {lit ? (
        <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle,#fff_18%,var(--color-dawn)_62%)] shadow-[0_0_0.875rem_0.3125rem_rgb(255_208_143/0.6)] transition-opacity duration-700 ease-calm motion-reduce:transition-none starting:opacity-0" />
      ) : null}
    </span>
  );
}
