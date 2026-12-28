"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useEffectEvent,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";
import { Glass } from "@/components/art/glass/Glass";
import type { SeaPoint } from "@/components/art/sea/LiveSea";
import { SeaScene } from "@/components/art/sea/SeaScene";
import { Logo } from "@/components/Logo";
import { useOnHide } from "@/components/portal/controls";
import { MotionToggle } from "@/components/site/MotionToggle";
import { Button, Container } from "@/components/ui";
import { loadAndTell } from "@/lib/account/load";
import type { Beginning, Letter, Person, PlanAnswers, Result } from "@/lib/account/model";
import { calledBy } from "@/lib/account/names";
import { withConfirmation } from "@/lib/account/passkey";
import { cn } from "@/lib/cn";
import { useStill } from "@/lib/motion";
import { confirmRecoverySaved, createRecoveryCode } from "@/server/actions/auth";
import { finishOnboarding, readBeginning } from "@/server/actions/member";
import { lights } from "../lights";
import { PlanCard } from "../PlanCard";
import { Begun } from "./Begun";
import { type Arrangement, type Flow, FlowContext, type Trouble } from "./Question";
import { QUESTIONS } from "./questions";
import { isTyped, type LetterDraft, type PersonDraft, QUIET, useAnswers, useLetter, usePerson } from "./saving";
import { after, before, type ScreenId, screenOf, stepOf, STEPS } from "./screens";
import styles from "./welcome.module.css";

/** Where the sun comes up: between the question and the plan, clear of both. */
const SUN_X = 0.555;
/** The sun when nobody has said anything yet, and when everything is said. */
const NIGHT = { lift: -0.18, warmth: 0.12 };
const MORNING = { lift: 0.9, warmth: 0.75 };
const between = (from: number, to: number, at: number) => from + (to - from) * at;
/** On the last scene: when the first light sends its ring, and how long after it the next one does, in ms. */
const RINGS = { first: 1400, apart: 800 };
/** For how long after a question has appeared a press was meant for the one before it, in ms. The second is for a slow double click. */
const HASTY = 350;
const HASTY_DOUBLE = 900;

type Touch = { times: number; at?: SeaPoint; among: number };

const addressOf = (screen: ScreenId) => `/welcome?at=${screen}`;
const screenInAddress = () => screenOf(new URLSearchParams(window.location.search).get("at"));

const never = () => () => {};
/** The day of a moment, by the reader's own clock: "December 24, 2026". */
const dayOf = (moment: string) =>
  new Date(moment).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

/**
 * Onboarding: a plan, begun in ten short steps, while the sun comes up.
 *
 * The whole window is one scene. Each question stands on the sky; each answer
 * is a light on the water, and each step taken lifts the sun. The sun follows
 * the way they have come and never sinks again, whatever they skip or go back
 * to change.
 *
 * Which question is showing is part of the address, so the browser's Back goes
 * to the one before. What is saved comes in once, from the server; from then
 * on this component holds it, and the server hears of every change. Someone
 * who comes back to the page after going on elsewhere gets it afresh.
 */
export function Welcome({
  fullName,
  joinedAt,
  answers: savedAnswers,
  person: savedPerson,
  letter: savedLetter,
  codeKept: savedCode,
  behind: savedBehind,
  start,
  tiers,
  terms,
}: {
  fullName: string;
  /** When they opened their account, which is when the plan began. */
  joinedAt: string;
  answers: PlanAnswers;
  /** Whoever is to be called first, if anyone is named. */
  person: Person | null;
  /** The letter they began and have not closed, with its words. */
  letter: Letter | null;
  codeKept: boolean;
  /** How many of the steps are behind them. */
  behind: number;
  start: ScreenId;
  tiers: readonly Arrangement[];
  terms: string;
}) {
  const [at, setAt] = useState(start);
  const [behind, setBehind] = useState(Math.max(savedBehind, stepOf(start) - 1));
  const {
    answers,
    change,
    keep,
    isBehind: isBehindWords,
    pending: pendingWords,
    saving: savingWords,
  } = useAnswers(savedAnswers, calledBy(fullName));
  const {
    letter,
    write,
    keep: keepLetter,
    kept: keptLetter,
    isBehind: isBehindLetter,
    pending: pendingLetter,
    saving: savingLetter,
  } = useLetter(savedLetter);
  const {
    person,
    named,
    describe,
    keep: keepPerson,
    drop: dropPerson,
    isBehind: isBehindPerson,
    pending: pendingPerson,
  } = usePerson(savedPerson);
  const [code, setCode] = useState<string | null>(null);
  const [codeKept, setCodeKept] = useState(savedCode);
  const [busy, setBusy] = useState(false);
  /** Whether they have asked for the portal, from the press until it is there. */
  const [leaving, setLeaving] = useState(false);
  /** Ends the loading of the portal while it is on its way. */
  const endLoading = useRef<() => void>(undefined);
  const [trouble, setTrouble] = useState<Trouble | null>(null);
  const [still] = useStill();
  /** What touched the water last: where, if it was a hand, and how many lights lay there then. */
  const [touched, touch] = useReducer(
    (last: Touch, next: Omit<Touch, "times">): Touch => ({ ...next, times: last.times + 1 }),
    { times: 0, among: 0 },
  );
  // The server does not know the reader's clock, so the day arrives with the browser.
  const since = useSyncExternalStore(never, () => dayOf(joinedAt), () => "");
  /** When it appeared, or the page was left with it, as events tell the time. */
  const shownAt = useRef(0);
  /** Whether this page has been on screen before, and whether it is asking what is saved now. */
  const seen = useRef(false);
  const looking = useRef(false);
  const scenery = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const planDialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  useOnHide(async () => {
    stay();
    setTrouble(null);
    setBusy(false);
    shownAt.current = performance.now();
    await Promise.all([keep(), keepLetter(), keepPerson("page")]);
    // Back shows a page as it was. The one they went to may not know of all this yet.
    router.refresh();
  });

  const step = stepOf(at);
  const begun = at === "begun";
  const hasLetter = letter.to !== null;

  /* ── Moving between questions ── */

  /** Whoever goes on here does not want the portal any more, and it would take them away again. */
  function stay() {
    endLoading.current?.();
    endLoading.current = undefined;
    setLeaving(false);
  }

  /** Shows a question and takes the reader to it. */
  function show(next: ScreenId) {
    const foot = () => scenery.current?.getBoundingClientRect().bottom ?? 0;
    const was = foot();
    flushSync(() => {
      stay();
      setAt(next);
      setBehind((now) => Math.max(now, stepOf(next) - 1));
      setTrouble(null);
      setBusy(false);
    });
    shownAt.current = performance.now();
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
    // A longer question makes a longer page, and the sea lies at its foot. It glides to its new place.
    scenery.current?.getAnimations().forEach((glide) => glide.cancel());
    const moved = foot() - was;
    if (moved && !still && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      scenery.current?.animate(
        [{ transform: `translateY(${-moved}px)` }, { transform: "none" }],
        { duration: 1100, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)" },
      );
    }
  }

  function go(next: ScreenId) {
    window.history.pushState({ from: at }, "", addressOf(next));
    show(next);
  }

  function back() {
    const previous = before(at, hasLetter);
    if (!previous) return;
    stay();
    if (window.history.state?.from === previous) window.history.back();
    else go(previous);
  }

  /** The second half of a double click on Continue would answer the next question, or pass it. */
  function onPress(event: MouseEvent) {
    const since = event.timeStamp - shownAt.current;
    // A press from the keyboard has no count. It goes to the heading, which knows whether Enter goes on from there.
    if (event.detail === 0 || since > (event.detail > 1 ? HASTY_DOUBLE : HASTY)) return;
    event.preventDefault();
    event.stopPropagation();
  }

  const onReturn = useEffectEvent(() => {
    const asked = screenInAddress();
    if (asked) show(asked);
  });
  const onLeave = useEffectEvent(() => {
    if (document.visibilityState !== "hidden") return;
    void keep();
    void keepLetter();
    void keepPerson("window");
  });
  // Closing the window over something that is not saved: the browser asks first, and meanwhile what can be is sent.
  // Not an Effect Event: Next.js may load the next page afresh in the middle of a render, where React refuses those.
  const onClose = useRef<(event: BeforeUnloadEvent) => void>(undefined);
  useEffect(() => {
    onClose.current = (event) => {
      if (!pendingWords() && !pendingLetter() && !pendingPerson()) return;
      void keep();
      void keepLetter();
      void keepPerson("window");
      event.preventDefault();
    };
  });
  // From the first moment the address names the question that is showing, for a reload and for the way back.
  const onArrival = useEffectEvent(() => {
    if (screenInAddress() !== at) window.history.replaceState({}, "", addressOf(at));
  });
  /** Whether nothing that counts would be lost if the page were loaded again. A code is shown only once. */
  const atRest = () =>
    !begun && !busy && !leaving && !code && !pendingWords() && !pendingLetter() && !pendingPerson();
  const onNews = useEffectEvent((latest: Beginning) => {
    const behind =
      isBehindWords(latest.answers) ||
      isBehindPerson(latest.person) ||
      isBehindLetter(latest.letter) ||
      latest.codeKept !== codeKept;
    // Not a reload, after which some browsers put back what stood in the fields.
    if (behind && atRest()) window.location.replace(window.location.href);
  });
  // Whoever comes back to this page may have gone on in the portal or in another window. What stands here
  // is old then, and must not be saved over what is newer.
  const onComeBack = useEffectEvent(async () => {
    if (looking.current || document.visibilityState !== "visible" || !atRest()) return;
    looking.current = true;
    const latest = await withConfirmation(readBeginning);
    looking.current = false;
    if (latest.ok) onNews(latest.data);
  });
  useEffect(() => {
    onArrival();
    if (seen.current) onComeBack();
    seen.current = true;
    const cameBack = () => onComeBack();
    const returned = () => onReturn();
    const left = () => onLeave();
    const closing = (event: BeforeUnloadEvent) => onClose.current?.(event);
    // Before the router hears of it. It may ask for the page again, and stay() would cut that off.
    window.addEventListener("popstate", returned, true);
    window.addEventListener("beforeunload", closing);
    window.addEventListener("focus", cameBack);
    document.addEventListener("visibilitychange", left);
    document.addEventListener("visibilitychange", cameBack);
    return () => {
      window.removeEventListener("popstate", returned, true);
      window.removeEventListener("beforeunload", closing);
      window.removeEventListener("focus", cameBack);
      document.removeEventListener("visibilitychange", left);
      document.removeEventListener("visibilitychange", cameBack);
    };
  }, []);

  /* ── Saving ── */

  function object(next: Trouble) {
    flushSync(() => {
      stay();
      setTrouble(next);
      setBusy(false);
    });
    if (next.field) document.querySelector<HTMLElement>(`#main [name="${next.field}"]`)?.focus();
  }

  /**
   * Runs what has to arrive first. False when it did not, with the reason on
   * the page, and when they have gone on in the meantime: to another question,
   * or to another page, which keeps this one hidden. The address says so.
   * Whoever has come back since may be writing here again: they read the
   * reason too, but nothing they pressed before moves the page under them.
   */
  async function arrives(save: () => Promise<Result<unknown>>): Promise<boolean> {
    const asked = shownAt.current;
    setTrouble(null);
    setBusy(true);
    const result = await save();
    if (screenInAddress() !== at) return false;
    const stayed = shownAt.current === asked;
    if (result.ok) return stayed;
    const reason = { error: result.error, field: result.field, signedOut: result.code === "signed-out" };
    if (!stayed) {
      setTrouble(reason);
      return false;
    }
    // Only the person has fields that can be refused, and they may have finished from a question after it.
    if (result.field && at !== "person") go("person");
    object(reason);
    return false;
  }

  async function onward(save?: () => Promise<Result<unknown>>) {
    // Whoever came back from the last scene to save the code returns there.
    const next = at === "key" && behind === STEPS ? "begun" : after(at, hasLetter);
    if (busy || !next) return;
    stay();
    const arrived = await arrives(async () => {
      const own = save ? await save() : null;
      if (own && !own.ok) return own;
      const plan = await keep(Math.min(stepOf(next), STEPS) - 1);
      return plan.ok && next === "begun" ? withConfirmation(finishOnboarding) : plan;
    });
    if (arrived) go(next);
  }

  async function confirmCode(shown: string): Promise<Result<unknown>> {
    const result = await withConfirmation(() => confirmRecoverySaved(shown, QUIET));
    if (result.ok) setCodeKept(true);
    return result;
  }

  async function showCode() {
    if (busy) return;
    stay();
    const arrived = await arrives(async () => {
      const result = await withConfirmation(createRecoveryCode);
      // The code from before opens nothing from now on, even if they have gone to another question.
      if (result.ok) {
        setCode(result.data.code);
        setCodeKept(false);
      }
      return result;
    });
    if (!arrived) return;
    flushSync(() => setBusy(false));
    shownAt.current = performance.now();
    heading.current?.focus({ preventScroll: true });
  }

  async function finishLater() {
    if (busy) return;
    stay();
    // The answers hold still from here on. While the portal is on its way Safari sends nothing any more,
    // and what was written then would be lost.
    setLeaving(true);
    const arrived = await arrives(async () => {
      // All of them now: whatever they write elsewhere, while the first is on its way, was not there at the press.
      const results = await Promise.all([keep(), keepLetter(), keepPerson()]);
      return results.find((result) => !result.ok) ?? { ok: true, data: null };
    });
    if (!arrived) return;
    // The ways on are open again: whoever does not wait for the portal goes on here.
    setBusy(false);
    endLoading.current = loadAndTell("/portal", () => flushSync(() => setLeaving(false)));
  }

  /* ── What is in place, and the scene that shows it ── */

  const placed = [
    behind > 0,
    answers.forWhom !== null,
    answers.reasons.length > 0,
    answers.ownWords.trim() !== "",
    answers.travel !== null,
    named !== "",
    keptLetter !== "",
    answers.interest !== null,
    codeKept,
    answers.pace !== null,
  ].filter(Boolean).length;
  const lit = useMemo(() => lights(placed), [placed]);
  const way = Math.min(behind / STEPS, 1);

  // At the end every light sends its own ring, one after another.
  useEffect(() => {
    if (!begun) return;
    const rings = lit.map((at, index) =>
      window.setTimeout(() => touch({ at, among: lit.length }), RINGS.first + index * RINGS.apart),
    );
    return () => rings.forEach((ring) => window.clearTimeout(ring));
  }, [begun, lit]);

  /** A hand on the water sends a ring from where it touches. */
  function onHand({ target, clientX, clientY }: PointerEvent) {
    const water = scenery.current?.querySelector(".live-sea")?.getBoundingClientRect();
    if (!water || (target as Element).closest("a, button, article, dialog")) return;
    const at = { x: (clientX - water.left) / water.width, depth: (clientY - water.top) / water.height };
    if (at.depth > 0.04 && at.depth < 0.9) touch({ at, among: placed });
  }

  const card = { answers, person: named, letter: keptLetter, since };
  /** Whatever was wrong is answered by the next thing they choose or write. */
  const heard =
    <Changes,>(take: (changes: Changes) => void) =>
    (changes: Changes) => {
      setTrouble(null);
      take(changes);
    };
  const flow: Flow = {
    answers,
    change: heard((changes: Partial<PlanAnswers>) => {
      change(changes);
      if (!isTyped(changes)) touch({ among: placed });
    }),
    person,
    named,
    describe: heard((changes: Partial<PersonDraft>) => {
      // While the page waits to go on, this question holds still: what is chosen then would be left behind.
      if (!busy) describe(changes);
    }),
    letter,
    write: heard((changes: Partial<LetterDraft>) => {
      write(changes);
      if (changes.to) touch({ among: placed });
    }),
    saving: { words: savingWords, letter: savingLetter },
    code,
    codeKept,
    showCode,
    fullName,
    tiers,
    terms,
    onward,
    keepPerson,
    dropPerson,
    keepLetter,
    confirmCode,
    object,
    back: before(at, hasLetter) ? back : null,
    finishLater,
    busy,
    leaving,
    trouble,
    heading,
  };
  const Asked = begun ? null : QUESTIONS[at];

  return (
    <div
      className={cn(styles.scene, "relative overflow-clip lg:grid lg:grid-cols-1")}
      onPointerDown={onHand}
    >
      {/* One window, or as much more as the question needs, with the sea at its foot. At the end, on small screens, the sea comes first. */}
      <div
        className={cn(
          "relative flex min-h-svh flex-col pb-[calc(var(--water)+2rem)] lg:col-start-1 lg:row-start-1 lg:self-start",
          begun && "max-lg:min-h-0 max-lg:pb-12",
        )}
      >
        {/* On very wide windows it begins outside, which keeps the sun beside the plan and not behind it. */}
        <div
          ref={scenery}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 right-0 left-0 xl:left-[min(0px,calc(14rem-12.4vw))]",
            begun && "max-lg:bottom-auto max-lg:h-(--morning)",
          )}
        >
          {/* The scene reaches past the foot, so that the water runs out of the window and does not end in it. */}
          <SeaScene
            className="absolute inset-x-0 top-0 bottom-[calc(var(--water)*-0.22)] [--sea-h:calc(var(--water)*1.22)]"
            sunX={SUN_X}
            sunLift={between(NIGHT.lift, MORNING.lift, way)}
            warmth={between(NIGHT.warmth, MORNING.warmth, way)}
            lights={lit}
            // A new number for every touch, and for every light that comes or goes. The ring starts at the hand, or else at the newest light.
            pulse={touched.times * (STEPS + 1) + placed}
            pulseAt={touched.among === placed ? touched.at : undefined}
            birds={begun}
          />
          {/* More of the same sky, for while the scene glides. It reaches a little into the scene, so no edge shows. */}
          <div className="absolute inset-x-0 -top-[100lvh] h-[calc(100lvh+4rem)] bg-[linear-gradient(to_bottom,var(--color-zenith)_100lvh,transparent)]" />
          {/* The blue hour, which gives way as the sun comes up. */}
          <div
            className="absolute inset-x-0 -top-[100lvh] bottom-0 bg-[linear-gradient(to_bottom,rgb(27_106_148/0.18)_100lvh,transparent_calc(50lvh+50%))] transition-opacity duration-[3.4s] ease-calm motion-reduce:transition-none"
            style={{ opacity: 1 - way }}
          />
          {at === "letter" || at === "page" ? <LetterOnTheWater /> : null}
        </div>

        <Container className="relative flex-1">
          <header className="flex min-h-[4.5rem] flex-wrap items-center justify-between gap-x-4">
            <Link href="/" aria-label="Cryspar home" className="inline-flex min-h-11 items-center rounded-md">
              {/* On the smallest screens the mark stands alone, to leave room for the count. */}
              <Logo className={cn(!begun && "max-[22.5rem]:[&>span]:hidden")} />
            </Link>
            {begun ? null : (
              <div className="flex flex-wrap items-center gap-x-5 sm:gap-x-7">
                <p className="type-small tabular whitespace-nowrap text-abyss">
                  {step} of {STEPS}
                </p>
                <Button
                  variant="quiet"
                  size="sm"
                  className="min-h-11 lg:hidden"
                  onClick={() => planDialog.current?.showModal()}
                >
                  Your plan
                </Button>
                <button
                  type="button"
                  className="link type-small hidden min-h-11 items-center text-abyss sm:inline-flex"
                  onClick={finishLater}
                >
                  Finish later
                </button>
              </div>
            )}
          </header>

          <main
            id="main"
            onClickCapture={onPress}
            className={cn(
              "lg:mr-[24.5rem] xl:mr-[28rem]",
              begun
                ? "pt-[calc(var(--lead)+var(--morning)-4.5rem)] lg:pt-[calc(var(--lead)+clamp(0rem,10svh-4rem,2rem))]"
                : "pt-(--lead)",
            )}
          >
            <p role="status" className="sr-only">
              {begun ? "All ten steps are behind you." : `Step ${step} of ${STEPS}`}
            </p>
            <FlowContext value={flow}>
              {Asked ? (
                <Asked key={at} />
              ) : (
                <Begun
                  pace={answers.pace}
                  lights={placed}
                  codeKept={codeKept}
                  toCode={() => go("key")}
                  heading={heading}
                />
              )}
            </FlowContext>
          </main>
        </Container>
      </div>
      {/* The plan stands beside the words, before the scene, and may grow without moving the sea. Small screens have no room for it there: it comes at the end, after the words. */}
      <Container
        className={cn(
          "relative pb-22 lg:pointer-events-none lg:col-start-1 lg:row-start-1 lg:pt-[calc(4.5rem+var(--lead))] min-[86rem]:pb-10",
          !begun && "max-lg:hidden",
        )}
      >
        <aside
          aria-label="Your plan so far"
          className="lg:pointer-events-auto lg:ml-auto lg:w-84 xl:w-98"
        >
          <PlanCard {...card} brief={!begun} />
        </aside>
      </Container>
      <MotionToggle />

      <dialog
        ref={planDialog}
        aria-label="Your plan so far"
        className="mx-auto mt-auto mb-0 max-h-[88svh] w-full max-w-[34rem] overflow-y-auto overscroll-contain rounded-t-2xl bg-mist p-5 pb-8 backdrop:bg-abyss/35 starting:open:translate-y-6 starting:open:opacity-0 open:transition open:duration-300 open:ease-calm motion-reduce:open:transition-none"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="flex justify-end">
          <Button
            variant="quiet"
            size="sm"
            className="min-h-11"
            onClick={() => planDialog.current?.close()}
          >
            Close
          </Button>
        </div>
        <PlanCard {...card} className="mt-4" />
      </dialog>
    </div>
  );
}

/** The glass letter, afloat in the light, while a first letter is being thought of. */
function LetterOnTheWater() {
  return (
    <div
      className={cn(
        styles.waterline,
        "absolute top-[calc(100%-var(--water)*0.94)] w-[min(11rem,calc(var(--water)*0.95))] -translate-x-1/2 transition-opacity duration-700 ease-calm motion-reduce:transition-none starting:opacity-0",
      )}
      style={{ left: `${SUN_X * 100}%` }}
    >
      <Glass name="letter" sizes="11rem" className={styles.afloat} />
    </div>
  );
}
