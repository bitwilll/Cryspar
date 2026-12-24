import Image from "next/image";
import { Glass } from "@/components/art/glass/Glass";
import warm from "@/components/art/hope/glass/person-warm.webp";
import type { HopeContent } from "@/content/types";
import { cn } from "@/lib/cn";
import css from "./WholePerson.module.css";

type Lit = HopeContent["frontier"]["problems"][number]["id"];

/** What each problem lights: all of the body evenly, its vessels, its brain, or every cell. */
const LIGHTS = { warm: css.warm, chemistry: css.vessels, read: css.brain, mend: css.cells } satisfies Record<Lit, string>;

/**
 * The site's figure with one kidney lit in it, at its true size and place.
 * With `lit` it shows that problem's light and nothing else; without it, it
 * follows the data-reading of the <Reading> around it.
 */
export function WholePerson({
  lit,
  alt = "",
  sizes,
  className,
}: {
  lit?: Lit;
  alt?: string;
  sizes: string;
  className?: string;
}) {
  const lights = lit ? [lit] : (Object.keys(LIGHTS) as Lit[]);

  return (
    <span className={cn(css.person, className)} data-lit={lit}>
      <Glass name="figure-dawn" alt={alt} sizes={sizes} />
      {lights.map((id) => (
        <span key={id} className={cn(css.light, LIGHTS[id])}>
          {id === "warm" ? <Image src={warm} alt="" sizes={sizes} draggable={false} className="h-auto w-full" /> : null}
        </span>
      ))}
      <span className={css.kidney} />
    </span>
  );
}
