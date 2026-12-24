/** What a passkey is, for whoever wants to know more than the line above the button says. */
export function AboutPasskeys() {
  return (
    <details className="mt-7">
      <summary className="type-body inline-flex min-h-11 list-none items-center gap-3 rounded-md text-abyss decoration-tide/50 underline-offset-4 hover:underline">
        <span className="disclosure-mark text-tide" aria-hidden="true" />
        What is a passkey?
      </summary>
      <div className="type-body max-w-[30rem] space-y-3 pt-1 pb-2 pl-[1.625rem] text-fathom">
        <p>
          A key that your phone or computer keeps for you. You open it the way you unlock the
          device, and there is no password for anyone to steal.
        </p>
        <p>
          Cryspar never receives your face, your fingerprint or your PIN. Many passkeys are kept in
          step across your own devices by Apple, Google or a password manager.
        </p>
      </div>
    </details>
  );
}

/** Shown in place of the button where passkeys cannot work. Says what will. */
export function NoPasskeysHere() {
  return (
    <div className="mt-9 rounded-xl bg-amber-wash px-5 py-4 text-amber-ink">
      <p className="type-body">
        This browser cannot use passkeys. Open this page in a current version of Safari, Chrome,
        Edge or Firefox, on a device that locks with a face, a fingerprint or a PIN.
      </p>
    </div>
  );
}
