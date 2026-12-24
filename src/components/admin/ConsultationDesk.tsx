"use client";

import { useRouter } from "next/navigation";
import { type KeyboardEvent, startTransition, useEffect, useOptimistic, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useAction } from "@/components/portal/actions";
import { SegmentedChoice, StatusMessage, useNotice } from "@/components/portal/controls";
import { PageHeader } from "@/components/portal/primitives";
import { Button, ButtonLink } from "@/components/ui";
import { type Consultation, CONSULTATION_STATES } from "@/lib/account/model";
import { cn } from "@/lib/cn";
import { oneOf } from "@/lib/input";
import { removeConsultation, updateConsultation } from "@/server/actions/admin";
import { isOpen, setQuery, stepBack, useQuery, useStepped } from "./address";
import { Desk, goToList, goToOpen, isWide } from "./Desk";
import { useDrafts } from "./drafts";
import { type Decided, Request } from "./Request";
import { Unsaved } from "./rows";
import { countOf, membershipLabel, opening } from "./words";

/** listConsultations gives no more than this at once. */
const MOST = 1000;

type Filter = Consultation["state"] | "all";

const labelOf = (state: Consultation["state"]) =>
  CONSULTATION_STATES.find(({ id }) => id === state)?.label ?? state;

/** The list after one of them was saved, or deleted. */
function amended(requests: Consultation[], { id, saved }: { id: string; saved?: Decided }) {
  if (!saved) return requests.filter((request) => request.id !== id);
  return requests.map((request) => (request.id === id ? { ...request, ...saved } : request));
}

/**
 * Requests for a consultation, one beside the other. The team reads one, says
 * where it stands and what to remember, and goes on to the next.
 */
export function ConsultationDesk({
  requests: listed,
  arrived,
}: {
  requests: Consultation[];
  /** The query this page was asked for with. */
  arrived: string;
}) {
  const router = useRouter();
  const query = useQuery("/admin/consultations", arrived);
  const filter: Filter = oneOf(query.get("state"), [...CONSULTATION_STATES, "all"]) ?? "new";
  // What was just done shows at once. The list with it follows from the server.
  const [requests, amend] = useOptimistic(listed, amended);
  const drafts = useDrafts<Decided>("admin-requests");
  // The last change that was sent, until it has been done.
  const [sent, setSent] = useState<{ id: string; what: "save" | "remove" } | null>(null);
  const filterRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const steppedRef = useStepped();
  // That the open one was saved is said beside its button; where the last one went, above the list.
  const saved = useNotice();
  const passed = useNotice();

  const chosen = requests.find(({ id }) => id === query.get("open"));
  // The open one keeps its place, also when it has just been moved on to another state.
  // Whoever waits is answered in turn. Of the others, the latest matter most.
  const shown = requests
    .filter((request) => filter === "all" || request.state === filter || request === chosen)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) * (filter === "new" ? 1 : -1));
  const open = chosen ?? shown[0];
  const at = shown.findIndex((request) => request === open);
  const next = shown[at + 1] ?? shown[at - 1];

  const decided: Decided | undefined = open && drafts.read(open.id, { state: open.state, note: open.note });
  const changed = open !== undefined && drafts.isChanged(open.id, open);

  // Saving refreshes the page. The router takes a query it has not asked the server for
  // as a new page and scrolls to its top, so it learns the address while someone writes.
  const address = query.toString();
  useEffect(() => {
    if (changed && address !== arrived) router.replace(`?${address}`, { scroll: false });
  }, [changed, address, arrived, router]);

  function clear() {
    saved.clear();
    passed.clear();
  }

  function show(id: string, enter: boolean) {
    clear();
    const step = enter && !isWide() && !chosen;
    if (step) steppedRef.current = true;
    flushSync(() => setQuery({ open: id }, step));
    if (enter) goToOpen(paneRef.current);
  }

  /** On to the next one, or to the choice of lists when that was the last. */
  function goOn() {
    flushSync(() => setQuery({ open: next?.id ?? null }));
    if (next) goToOpen(paneRef.current);
    else filterRef.current?.querySelector<HTMLElement>("input:checked")?.focus();
  }

  function toList() {
    if (!open) return;
    const back = () => {
      flushSync(() => {});
      goToList(listRef.current, open.id);
    };
    if (isWide()) return back();
    if (steppedRef.current) {
      steppedRef.current = false;
      return stepBack(back);
    }
    setQuery({ open: null });
    back();
  }

  function done(id: string, change?: Decided) {
    setSent(null);
    drafts.forget(id);
    startTransition(() => amend({ id, saved: change }));
  }

  // Whoever has opened another one in the meantime stays with it, and hears whose was saved.
  function saveIsDone(andGoOn: boolean) {
    if (!open || !decided) return;
    const stays = isOpen(open.id) && !andGoOn;
    if (isOpen(open.id) && andGoOn) goOn();
    done(open.id, decided);
    if (stays) saved.announce("Saved");
    else passed.announce(`Saved. ${open.name} is under “${labelOf(decided.state)}”`);
  }

  const save = useAction(updateConsultation, () => saveIsDone(false));
  const saveAndGoOn = useAction(updateConsultation, () => saveIsDone(true));
  const remove = useAction(removeConsultation, () => {
    if (!open) return;
    if (isOpen(open.id)) goOn();
    done(open.id);
    passed.announce(`The request from ${open.name} is deleted`);
  });
  const underway = save.pending || saveAndGoOn.pending || remove.pending ? sent : null;
  const here = open !== undefined && sent?.id === open.id;
  const problem = here ? (save.problem ?? saveAndGoOn.problem) : null;

  /** Before a change to the open one. It is the chosen one from here on, so it stays open when it leaves this list. */
  function hold(id: string, what: "save" | "remove") {
    save.clear();
    saveAndGoOn.clear();
    remove.clear();
    clear();
    setSent({ id, what });
    setQuery({ open: id });
  }

  function submit(andGoOn: boolean) {
    if (!open || underway) return;
    if (changed) {
      hold(open.id, "save");
      (andGoOn && next ? saveAndGoOn : save).run(open.id, drafts.toSend(open.id, open, problem));
    } else if (andGoOn && next) {
      clear();
      goOn();
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    submit(true);
  }

  const count = (state: Consultation["state"]) =>
    requests.filter((request) => request.state === state).length;

  return (
    <>
      <div className={chosen && "max-xl:sr-only"}>
        <PageHeader title="Consultations">
          {requests.length > 0
            ? `${opening(countOf(count("new"), "request waits", "requests wait"))} for an answer.`
            : "Nobody has asked for a consultation yet."}
        </PageHeader>
      </div>

      {requests.length === 0 ? (
        <div className="max-w-[34rem]">
          <p className="type-body text-fathom">
            A request appears here as soon as someone sends one, from the website or from their
            portal.
          </p>
          <ButtonLink href="/consultation" variant="quiet" className="mt-5">
            See the page they write from
          </ButtonLink>
        </div>
      ) : (
        <>
          <div
            ref={filterRef}
            className={cn("flex flex-wrap items-center gap-x-6 gap-y-1 xl:mb-6", !chosen && "max-xl:mb-3")}
          >
            <SegmentedChoice<Filter>
              legend="Show requests that are"
              options={[
                ...CONSULTATION_STATES.map(({ id, label }) => ({ value: id, label, count: count(id) })),
                { value: "all" as const, label: "All", count: requests.length },
              ]}
              value={filter}
              onChange={(state) => {
                clear();
                setQuery({ state: state === "new" ? null : state, open: null });
              }}
              className={chosen && "max-xl:hidden"}
            />
            <StatusMessage notice={passed.notice} className="min-w-0 flex-1 basis-64 empty:min-h-0" />
          </div>

          {open && decided ? (
            <div onKeyDown={onKeyDown}>
              <Desk
                label="Requests"
                back="All requests"
                groups={[
                  {
                    entries: shown.map((request) => ({
                      id: request.id,
                      name: request.name,
                      at: request.createdAt,
                      line: [
                        request.state === filter ? "" : labelOf(request.state),
                        membershipLabel(request.interest),
                        request.country,
                      ]
                        .filter(Boolean)
                        .join(", "),
                      mark: drafts.isChanged(request.id, request) ? <Unsaved /> : null,
                    })),
                  },
                ]}
                open={open.id}
                chosen={chosen !== undefined}
                onOpen={show}
                onBack={toList}
                listRef={listRef}
                paneRef={paneRef}
              >
                <Request
                  key={open.id}
                  request={open}
                  decided={decided}
                  changed={changed}
                  onChange={(change) => {
                    clear();
                    // Whoever writes in the one that is shown has chosen it.
                    if (!chosen) setQuery({ open: open.id });
                    drafts.change(open.id, open, change);
                  }}
                  hasNext={next !== undefined}
                  onSubmit={submit}
                  onRemove={() => {
                    if (underway) return;
                    hold(open.id, "remove");
                    remove.run(open.id);
                  }}
                  busy={underway !== null}
                  saving={here && underway?.what === "save"}
                  notice={saved.notice}
                  problem={problem}
                  removing={here && underway?.what === "remove"}
                  removeProblem={here ? remove.problem : null}
                />
              </Desk>
            </div>
          ) : (
            <div className="max-w-[34rem] pt-5 xl:pt-3">
              <h2 className="type-h3">
                {filter === "new"
                  ? "Every request has been answered."
                  : `No request is under “${labelOf(filter as Consultation["state"])}”.`}
              </h2>
              <p className="type-body mt-2 text-fathom">
                {filter === "new"
                  ? "The next one appears here as soon as it is sent."
                  : "You move a request here when you open it."}
              </p>
              <Button
                variant="quiet"
                className="mt-5"
                onClick={() => {
                  flushSync(() => setQuery({ state: "all", open: null }));
                  goToList(listRef.current);
                }}
              >
                Show every request
              </Button>
            </div>
          )}
          {requests.length >= MOST ? (
            <p className="type-small mt-10 text-fathom">
              These are {MOST.toLocaleString("en-US")} requests: the new ones, and the latest of the
              rest.
            </p>
          ) : null}
        </>
      )}
    </>
  );
}
