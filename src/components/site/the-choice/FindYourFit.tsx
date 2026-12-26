"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { lights } from "@/components/account/lights";
import { Glass } from "@/components/art/glass/Glass";
import { SeaScene } from "@/components/art/sea/SeaScene";
import { TIER_GLASS } from "@/components/site/tierGlass";
import { ButtonLink, Container, TextLink } from "@/components/ui";
import type { ChoiceLink, TheChoiceContent, Tier } from "@/content/types";
import {
  EMPTY_ANSWERS,
  FOR_WHOM,
  type ForWhom,
  type ReasonId,
  REASONS,
  suggestTier,
  type Travel,
  TRAVEL,
} from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { useEarly } from "@/lib/early";
import styles from "./FindYourFit.module.css";

function Choice({
  type,
  name,
  checked,
  onChange,
  children,
}: {
  type: "checkbox" | "radio";
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className={cn(styles.choice, "type-body leading-tight")}>
      <input
        type={type}
        name={name}
        checked={checked}
        autoComplete="off"
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className={styles.mark} aria-hidden="true" />
      {children}
    </label>
  );
}

function Group({ legend, children }: { legend: ReactNode; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="type-h4">{legend}</legend>
      <div className="mt-3.5 flex flex-wrap gap-2.5">{children}</div>
    </fieldset>
  );
}

/**
 * What people ask themselves before they decide, as something to do: choose
 * what is true, and hear it back in the first person, with the membership and
 * the first step that would fit. The same words and the same rule as a plan
 * begun in an account (src/lib/account/model.ts). Each reason puts a light on
 * the water, the morning comes on with every answer, and of the three pieces
 * waiting on the water the one that fits comes forward. Nothing is stored and
 * nothing is sent.
 */
export function FindYourFit({
  copy,
  tiers,
  begin,
}: {
  copy: TheChoiceContent["fit"];
  tiers: ReadonlyArray<Pick<Tier, "id" | "name">>;
  begin: ChoiceLink;
}) {
  const [reasons, setReasons] = useState<ReadonlyArray<ReasonId>>([]);
  const [whom, setWhom] = useState<ForWhom | null>(null);
  const [travel, setTravel] = useState<Travel | null>(null);
  const part = useRef<HTMLElement>(null);
  // What was chosen before the page was awake is heard as well. No browser brings back older answers here.
  useEarly(part);

  // Next keeps a page one has left. These answers go with whoever gave them, as the page promises.
  useLayoutEffect(
    () => () => {
      setReasons([]);
      setWhom(null);
      setTravel(null);
    },
    [],
  );

  const fit = suggestTier({ ...EMPTY_ANSWERS, forWhom: whom, travel });
  const nameOf = (id: Tier["id"]) => tiers.find((tier) => tier.id === id)?.name ?? "";
  const said = REASONS.filter(({ id }) => reasons.includes(id));
  const answered = [reasons.length > 0, whom !== null, travel !== null].filter(Boolean).length;

  return (
    <section ref={part} id="what-matters" aria-labelledby="fit-title" className={styles.shore}>
      <SeaScene
        className={styles.scene}
        sunX={0.79}
        sunLift={-0.16 + answered * 0.2}
        warmth={0.2 + answered * 0.15}
        birds={false}
        lights={lights(reasons.length)}
        pulse={reasons.length}
      />
      <Container className={styles.answers}>
        <h2 id="fit-title" className="type-h2">
          {copy.title}
        </h2>
        <p className="type-lede mt-4 text-fathom">{copy.lede}</p>

        <div className="mt-10 grid gap-x-10 gap-y-14 lg:mt-12 lg:grid-cols-12">
          <div className="grid content-start gap-9 lg:col-span-7">
            <Group legend={<span className="sr-only">{copy.title}</span>}>
              {REASONS.map(({ id, label }) => (
                <Choice
                  key={id}
                  type="checkbox"
                  name="reasons"
                  checked={reasons.includes(id)}
                  onChange={(chosen) =>
                    setReasons((now) => (chosen ? [...now, id] : now.filter((other) => other !== id)))
                  }
                >
                  {label}
                </Choice>
              ))}
            </Group>
            <Group legend={copy.whom}>
              {FOR_WHOM.map(({ id, label }) => (
                <Choice key={id} type="radio" name="whom" checked={whom === id} onChange={() => setWhom(id)}>
                  {label}
                </Choice>
              ))}
            </Group>
            <Group legend={copy.travel}>
              {TRAVEL.map(({ id, label }) => (
                <Choice key={id} type="radio" name="travel" checked={travel === id} onChange={() => setTravel(id)}>
                  {label}
                </Choice>
              ))}
            </Group>
          </div>

          <div className="flex flex-col justify-between lg:col-span-5">
            <p className="font-serif text-[1.5rem] leading-[1.35] font-light tracking-[-0.01em] text-pretty lg:text-[1.625rem]">
              {said.length > 0 ? (
                said.map(({ line }) => line.replaceAll("I ", "I\u00a0")).join(" ")
              ) : (
                <span className={cn(styles.unsaid, "text-fathom")}>{copy.unsaid}</span>
              )}
            </p>

            <div className="mt-9">
              <div role="status">
                {fit ? (
                  <>
                    <h3 className="type-h2 text-[2.25rem]">
                      {nameOf(fit.tier)} {copy.verdict}
                    </h3>
                    <p className="type-body mt-3">
                      {fit.because}
                      {whom ? ` ${copy.firstStep[whom]}` : null}
                    </p>
                  </>
                ) : (
                  <>
                    <h3 className="type-h4">{copy.empty.heading}</h3>
                    <dl className="mt-1.5">
                      {copy.empty.lines.map(({ tier, text }) => (
                        <div
                          key={tier}
                          className="flex flex-wrap justify-between gap-x-6 border-b border-abyss/14 py-2.5"
                        >
                          <dt className="type-body text-fathom">{text}</dt>
                          <dd className="type-body font-medium">{nameOf(tier)}</dd>
                        </div>
                      ))}
                    </dl>
                  </>
                )}
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
                <ButtonLink href={fit ? `/consultation?tier=${fit.tier}` : "/consultation"}>
                  Request a private consultation
                </ButtonLink>
                <TextLink href={begin.href} className="inline-flex min-h-11 items-center font-medium">
                  {begin.label}
                </TextLink>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.pieces} data-fit={fit?.tier} aria-hidden="true">
          {tiers.map(({ id }, index) => (
            <div
              key={id}
              className={cn(styles.piece, fit?.tier === id && styles.shown)}
              style={{ "--at": index - 1 } as CSSProperties}
            >
              <Glass name={TIER_GLASS[id]} sizes="(min-width: 64rem) 18rem, 14rem" />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
