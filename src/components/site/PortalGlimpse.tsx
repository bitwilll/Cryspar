import Image from "next/image";
import type { CSSProperties } from "react";
import { PlanCard } from "@/components/account/PlanCard";
import { Glass } from "@/components/art/glass/Glass";
import water from "@/components/art/home/water-plan.webp";
import { Reveal } from "@/components/art/Reveal";
import { sample } from "@/lib/account/sample";
import { cn } from "@/lib/cn";
import css from "./home/home.module.css";

/** Four small lights, one for each thing the section asks for. */
const LIGHTS = [css.far, css.near, css.mid, css.far];

/**
 * A look into the member portal, made of its own pieces: the plan as it is
 * written there, for the invented member of the tour; a letter; and the lights
 * that stand on the water there for what is in place, coming up one after
 * another. It is a picture, so nothing in it can be pressed, and its caption
 * says that the member is made up.
 */
export function PortalGlimpse({ caption, className }: { caption: string; className?: string }) {
  const { plan, people, letters } = sample;

  return (
    <figure className={cn("relative", className)}>
      <Reveal className={css.glimpse}>
        <div aria-hidden="true" inert>
          <Image src={water} alt="" sizes="max(75rem, 62vw)" className={css.sea} />
          <div className={css.lights}>
            {LIGHTS.map((light, index) => (
              <span
                key={index}
                className={cn("art-fade", light)}
                style={{ "--art-i": index * 5, "--art-wait": "0.5s" } as CSSProperties}
              />
            ))}
          </div>
          <div className={css.sheet}>
            <PlanCard
              answers={plan.answers}
              person={people.find(({ first }) => first)?.name}
              letter={letters[0]?.title}
            />
          </div>
          <Glass name="letter" sizes="(min-width: 64rem) 19rem, 16rem" className={css.letter} />
        </div>
      </Reveal>
      <figcaption className={cn("type-small text-fathom", css.caption)}>{caption}</figcaption>
    </figure>
  );
}
