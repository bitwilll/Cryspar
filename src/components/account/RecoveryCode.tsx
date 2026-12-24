"use client";

import { type ReactNode, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useNotice, StatusMessage } from "@/components/portal/controls";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { FormProblem } from "./parts";
import styles from "./RecoveryCode.module.css";

const never = () => () => {};

/** What someone needs to know when they find this page again in ten years. */
function pageOf(code: string, name: string): string[] {
  const place = `${window.location.host}/recover`;
  return [
    `Cryspar recovery code for ${name}`,
    code,
    `If every device that holds your passkey is lost, open ${place} and enter this code. It lets you add a new passkey to your account.`,
    "It works once. When you have used it, or made a new one, this page is worth nothing and can be thrown away.",
    "Keep it with your important papers. Whoever holds it can open your account, and Cryspar will never ask you for it.",
  ];
}

/**
 * A recovery code, shown this once, with three ways to keep it. The words
 * around it and the button that says it is saved belong to the page.
 */
export function RecoveryCode({ code, name, className }: { code: string; name: string; className?: string }) {
  const { notice, announce, clear } = useNotice();
  const [refused, setRefused] = useState(false);
  const inBrowser = useSyncExternalStore(never, () => true, () => false);

  async function copy() {
    setRefused(false);
    try {
      await navigator.clipboard.writeText(code);
      announce("Copied");
    } catch {
      clear();
      setRefused(true);
    }
  }

  function download() {
    const file = URL.createObjectURL(
      new Blob([`${pageOf(code, name).join("\n\n")}\n`], { type: "text/plain" }),
    );
    const link = document.createElement("a");
    link.href = file;
    link.download = "cryspar-recovery-code.txt";
    link.click();
    // Not at once: some browsers ask first whether to save, and read the file after that.
    window.setTimeout(() => URL.revokeObjectURL(file), 60_000);
    announce("Look for it in your downloads");
  }

  return (
    <div className={cn("@container", className)}>
      <p className="sr-only" id="recovery-code-label">
        Your recovery code
      </p>
      <p
        role="group"
        aria-labelledby="recovery-code-label"
        className={cn(
          "flex flex-wrap gap-x-[0.5em] gap-y-1 rounded-xl bg-white px-4.5 py-5 text-abyss shadow-lift ring-1 ring-abyss/8 @md:px-7 @md:py-6",
          // As large as lets it stand on one line, to be read and copied by hand without losing the place.
          "tabular text-[clamp(1rem,4.9cqi,1.625rem)] leading-[1.5] font-medium tracking-[0.04em]",
        )}
      >
        {code.split("-").map((group, index) => (
          <span key={index}>
            {group}
            {index < 4 ? <span className="sr-only">-</span> : null}
          </span>
        ))}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Keep onClick={copy}>Copy</Keep>
        <Keep onClick={download}>Download</Keep>
        <Keep onClick={() => window.print()}>Print</Keep>
        <StatusMessage notice={notice} className="ml-2" />
      </div>
      <FormProblem>
        {refused ? "Your browser did not allow copying. Select the code and copy it by hand." : null}
      </FormProblem>
      {inBrowser
        ? createPortal(
            <div className={styles.sheet} aria-hidden="true">
              {pageOf(code, name).map((line, index) => (
                <p
                  key={index}
                  style={{
                    margin: "0 0 7mm",
                    maxWidth: "150mm",
                    font: index === 1 ? "600 20pt/1.4 ui-monospace, monospace" : "12pt/1.5 Georgia, serif",
                  }}
                >
                  {line}
                </p>
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

function Keep({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <Button variant="quiet" size="sm" className="min-h-11" onClick={onClick}>
      {children}
    </Button>
  );
}
