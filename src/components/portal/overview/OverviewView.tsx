import Link from "next/link";
import type { ReactNode } from "react";
import { SeaScene } from "@/components/art/sea/SeaScene";
import { ButtonLink } from "@/components/ui";
import {
  type Milestone,
  MILESTONE_STATES,
  type PlanAnswers,
  REASONS,
  STAGES,
} from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { Light } from "../Light";
import { OnDay } from "../messages/OnDay";
import { PageHeader, PartHeader } from "../primitives";
import styles from "./overview.module.css";
import { type Account, type Base, comesNext, countLights, inShort, ownRows, stageInWords } from "./standing";
import { placed, SUN } from "./water";

/**
 * The overview: a member's own sea, with a light for each thing in place, and
 * the one thing that matters most now. Below it their own words, what is in
 * place, and where they are on the way.
 */
export function OverviewView({ base, ...account }: Account & { base: Base }) {
  const { viewer, overview } = account;
  const lit = countLights(account);
  const share = lit / (overview.own.length + overview.together.length);

  return (
    <>
      <section className={styles.opening}>
        {/* The ring is sent when the number of lights changes: from the light that has just been lit. */}
        <SeaScene
          className={styles.scene}
          sunX={SUN}
          sunLift={-0.14 + 1.05 * share}
          warmth={0.7 - 0.45 * share}
          lights={placed(lit)}
          pulse={lit}
        />
        <PageHeader title={`${viewer.onboarded ? "Good to see you" : "Welcome"}, ${viewer.callName}`}>
          {inShort(account)}
        </PageHeader>
        <NextStep account={account} base={base} />
      </section>

      <Why answers={overview.plan.answers} base={base} />
      <InPlace account={account} lit={lit} base={base} />
      <Way account={account} />
    </>
  );
}

function NextStep({ account, base }: { account: Account; base: Base }) {
  const { title, line, action, also } = comesNext(account, base);
  return (
    <div className="max-w-[34rem]">
      <h2 className="type-h3 wrap-anywhere">{title}</h2>
      <p className="type-body mt-1.5 wrap-anywhere text-fathom">{line}</p>
      {action ? (
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
          <ButtonLink href={action.href}>{action.label}</ButtonLink>
          {also ? (
            <Link href={also.href} className="link type-small inline-flex min-h-11 items-center">
              {also.label}
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/** Large and in even lines while it is short, and smaller the more there is of it. */
function quoteSize(length: number) {
  if (length <= 190) return "text-balance text-[length:clamp(1.75rem,1.3rem+1.9vw,2.75rem)] leading-[1.26]";
  if (length <= 420) return "text-pretty text-[length:clamp(1.5rem,1.25rem+1.1vw,2.125rem)] leading-[1.36]";
  return "text-pretty text-[length:clamp(1.25rem,1.1rem+0.6vw,1.5rem)] leading-[1.5]";
}

/** Their own words back to them. Until there are some, the reasons they chose; until then, a question. */
function Why({ answers, base }: { answers: PlanAnswers; base: Base }) {
  const own = answers.ownWords;
  const reasons = REASONS.filter(({ id }) => answers.reasons.includes(id)).map(({ line }) => line);
  const words = own || reasons.join(" ");
  const change = `${base}/plan#why`;

  return (
    <section aria-labelledby="why" className="mt-14 grid gap-x-10 gap-y-5 lg:mt-20 xl:grid-cols-[11rem_minmax(0,1fr)]">
      <h2 id="why" className="type-h4 xl:pt-2.5">
        Why you began
      </h2>
      {words ? (
        <figure>
          <blockquote
            className={cn(
              "max-w-[46rem] font-serif font-light tracking-[-0.012em] whitespace-pre-line wrap-anywhere",
              "before:-ml-[0.44em] before:inline-block before:w-[0.44em] before:content-['“'] after:content-['”']",
              quoteSize(words.length),
            )}
          >
            {words}
          </blockquote>
          <figcaption className="type-body mt-5 max-w-[40rem] text-fathom">
            {own && reasons.length > 0 ? `${reasons.join(" ")} ` : null}
            <Link href={change} className="link inline-block text-abyss">
              {own ? "Change your words" : "Say it in your own words"}
            </Link>
          </figcaption>
        </figure>
      ) : (
        <div>
          <p className={cn("font-serif font-light tracking-[-0.012em]", quoteSize(0))}>What brought you here?</p>
          <p className="type-body mt-4 text-fathom">
            A sentence is enough, and it stays at the heart of your plan.
          </p>
          <Link href={change} className="link type-body mt-1 inline-flex min-h-11 items-center">
            Write it down
          </Link>
        </div>
      )}
    </section>
  );
}

function InPlace({ account, lit, base }: { account: Account; lit: number; base: Base }) {
  const { together } = account.overview;
  const begun = together.some(({ state }) => state !== "todo");
  return (
    <section aria-labelledby="in-place" className="mt-20 lg:mt-28">
      <PartHeader id="in-place" title={lit === 0 ? "What you can put in place" : "What is in place"}>
        {begun
          ? null
          : "Some of it is yours to do, in any order. The rest we do together, step by step, if you decide to go ahead."}
      </PartHeader>
      <div className="mt-9 grid gap-x-16 gap-y-14 lg:grid-cols-2">
        <div>
          <h3 className="type-h4">By your own hand</h3>
          <ul className="@container mt-4 border-b border-abyss/12">
            {ownRows(account, base).map(({ id, lit, text, detail, href }) => (
              <Entry key={id} lit={lit}>
                {/* The whole line takes the press. */}
                <Link
                  href={href}
                  className={cn("link after:absolute after:inset-0", !lit && "text-fathom hover:text-abyss")}
                >
                  {text}
                </Link>
                <span className="sr-only">{lit ? " (in place)" : " (still open)"}</span>
                {detail ? <p className="type-small text-pretty wrap-anywhere text-fathom">{detail}</p> : null}
              </Entry>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="type-h4">Together with Cryspar</h3>
          <ul className="@container mt-4 border-b border-abyss/12">
            {together.map((milestone) => (
              <Together key={milestone.id} milestone={milestone} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** One line of a list of lights. What stands `aside` goes under the words where the list is narrow. */
function Entry({ lit, aside, children }: { lit: boolean; aside?: ReactNode; children: ReactNode }) {
  return (
    <li className="relative grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 border-t border-abyss/12 py-3.5 @[27rem]:grid-cols-[auto_minmax(0,1fr)_auto]">
      <Light lit={lit} className="mt-[0.4rem] self-start" />
      <div className="min-w-0 text-balance">{children}</div>
      {aside ? <p className="type-small col-start-2 text-fathom @[27rem]:col-start-3">{aside}</p> : null}
    </li>
  );
}

/** A step taken with Cryspar: when it was done, or that it is under way. An unlit one needs no words. */
function Together({ milestone: { label, state, note, updatedAt } }: { milestone: Milestone }) {
  const done = state === "done";
  const word = MILESTONE_STATES.find(({ id }) => id === state)?.label;
  return (
    <Entry
      lit={done}
      aside={
        done && updatedAt ? (
          <OnDay at={updatedAt} className="whitespace-nowrap" />
        ) : state === "underway" ? (
          word
        ) : null
      }
    >
      <p className={state === "todo" ? "text-fathom" : undefined}>
        {label}
        {state === "underway" ? null : <span className="sr-only"> ({word?.toLowerCase()})</span>}
      </p>
      {note ? <p className="type-small text-pretty wrap-anywhere text-fathom">{note}</p> : null}
    </Entry>
  );
}

/** Where they are between a first look and membership. It says where, and never how far is left. */
function Way({ account }: { account: Account }) {
  const now = STAGES.findIndex(({ id }) => id === account.viewer.stage);
  return (
    <section aria-labelledby="way" className="mt-20 lg:mt-28">
      <PartHeader id="way" title="Where you are">
        {stageInWords(account)}
      </PartHeader>
      {/* On a phone the longer names have the wider places, so that each keeps to one line. */}
      <ol className={cn(styles.way, "mt-8 grid grid-cols-[1fr_1.4fr_1.15fr_0.85fr] wrap-normal sm:grid-cols-4")}>
        {STAGES.map(({ id, label }, index) => (
          <li
            key={id}
            aria-current={index === now ? "step" : undefined}
            className={cn(
              "relative pt-14 pr-2 text-[0.8125rem] leading-snug sm:pr-3 sm:text-[0.9375rem]",
              index === now ? "font-semibold text-abyss" : "text-fathom",
            )}
          >
            {index === now ? (
              <span aria-hidden="true" className={styles.sun} />
            ) : (
              <span className="absolute top-[1.3125rem] left-0 flex rounded-full bg-white">
                <Light lit={index < now} />
              </span>
            )}
            {label}
          </li>
        ))}
      </ol>
    </section>
  );
}
