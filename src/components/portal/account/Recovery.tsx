"use client";

import { useOptimistic, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { RecoveryCode } from "@/components/account/RecoveryCode";
import { ProblemMessage, useAction, usePortalActions } from "../actions";
import { ActionButton, ConfirmButton, moveFocus, StatusMessage, useNotice, useOnHide } from "../controls";
import { Light } from "../Light";

/**
 * The recovery code: whether there is one that was saved, and a new one when
 * it is wanted. The code is on screen once, right after it is made, and gone
 * as soon as the person leaves the page.
 */
export function Recovery({ saved: confirmed, name }: { saved: boolean; name: string }) {
  const [code, setCode] = useState<string | null>(null);
  // True as soon as they say so; the page that knows it too arrives a moment later.
  const [saved, setSaved] = useOptimistic(confirmed);
  const { createRecoveryCode, confirmRecoverySaved } = usePortalActions();
  const { notice, announce, clear } = useNotice();
  const place = useRef<HTMLDivElement>(null);

  const make = useAction(createRecoveryCode, (made) => {
    flushSync(() => setCode(made.code));
    moveFocus(place.current);
  });
  const making = make.pending && !notice;
  const keep = useAction(
    (shown: string) => {
      setSaved(true);
      return confirmRecoverySaved(shown);
    },
    () => {
      flushSync(() => {
        setCode(null);
        announce("Saved");
      });
      moveFocus(place.current);
    },
  );
  useOnHide(() => setCode(null));

  function begin() {
    clear();
    make.run();
  }

  return (
    <div ref={place} tabIndex={-1} className="max-w-[38rem] outline-none">
      {code ? (
        <>
          <p className="type-body">
            This is your new code, shown this once. Print it or copy it by hand, and keep it with your
            important papers.
          </p>
          <RecoveryCode code={code} name={name} className="mt-5" />
          <ActionButton className="mt-6" busy={keep.pending} busyLabel="Saving" onClick={() => keep.run(code)}>
            I have saved it
          </ActionButton>
          <ProblemMessage problem={keep.problem} className="mt-3" />
        </>
      ) : (
        <>
          <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4">
            <Light lit={saved} className="mt-[0.4rem]" />
            <p className="type-body">
              {saved
                ? "You have saved your code. It is not kept here, so nobody can look it up, and neither can you."
                : "No code is saved yet. It is the only way back in if every passkey is lost."}
            </p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
            {saved ? (
              <ConfirmButton
                size="md"
                label="Make a new code"
                question="Make a new code? The one you have stops working at once."
                confirmLabel="Make a new code"
                keepLabel="Keep the one I have"
                busy={making}
                busyLabel="Making your code"
                onConfirm={begin}
              />
            ) : (
              <ActionButton variant="quiet" busy={making} busyLabel="Making your code" onClick={begin}>
                Show me a new code
              </ActionButton>
            )}
            <StatusMessage notice={notice} />
          </div>
          <ProblemMessage problem={make.problem} className="mt-3" />
        </>
      )}
    </div>
  );
}
