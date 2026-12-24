"use client";

import type { Heir, LegacyDraft } from "@/lib/account/model";
import { usePortalActions } from "../actions";
import { useAskBeforeClosing } from "../saving/useAutosave";
import { useKept } from "../saving/useKept";
import { fits } from "./words";

/** Someone whose name is just being written anew still has the one that is saved. */
function withNames(heirs: Heir[], there: Heir[]): Heir[] {
  return heirs.map((heir) =>
    heir.name.trim() ? heir : { ...heir, name: there.find(({ id }) => id === heir.id)?.name ?? "" },
  );
}

/**
 * The draft, saved as it changes. The server refuses shares over a hundred, so
 * until they fit the ones that are saved stay. Everything else is saved all
 * the same: who is in it, what they are called and who they are.
 */
export function useDraft(saved: LegacyDraft, updatedAt: string | null) {
  const { saveLegacy } = usePortalActions();
  const { value: draft, there, change, ...rest } = useKept<LegacyDraft>(
    saved,
    updatedAt,
    saveLegacy,
    (next, there) => {
      const heirs = withNames(next.heirs, there.heirs);
      if (fits(heirs)) return { ...next, heirs };
      const shares = new Map(there.heirs.map(({ id, share }) => [id, share]));
      return { ...next, heirs: heirs.map((heir) => ({ ...heir, share: shares.get(heir.id) ?? 0 })) };
    },
  );
  const sharesWait = !fits(withNames(draft.heirs, there.heirs));
  useAskBeforeClosing(sharesWait);

  return {
    draft,
    change: (changes: Partial<LegacyDraft>) => change({ ...draft, ...changes }),
    sharesWait,
    ...rest,
  };
}
