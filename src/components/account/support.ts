"use client";

import { browserSupportsWebAuthn } from "@simplewebauthn/browser";
import { useSyncExternalStore } from "react";

const never = () => () => {};

/** Whether this browser can use passkeys. Taken as yes until the browser itself can be asked. */
export function usePasskeysWork(): boolean {
  return useSyncExternalStore(never, browserSupportsWebAuthn, () => true);
}
