import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountsClosed } from "@/components/account/AccountsClosed";
import { homeOf } from "@/components/account/home";
import { OwnPage } from "@/components/account/OwnPage";
import { Door } from "@/components/account/parts";
import { RecoverSteps } from "@/components/account/RecoverSteps";
import { Steady } from "@/components/account/Steady";
import { readOverview } from "@/server/core/member";
import { database } from "@/server/database";
import { accountsOpen } from "@/server/env";
import { getViewer } from "@/server/viewer";

export const metadata: Metadata = {
  title: "Recover your account",
  robots: { index: false, follow: false },
};

async function Recover() {
  const viewer = await getViewer();
  const db = viewer?.sessionKind === "full" ? await database() : null;
  const own = viewer && db ? (await readOverview(db, viewer.id)).own : [];
  return (
    <RecoverSteps
      session={viewer?.sessionKind ?? null}
      saved={own.some(({ id, done }) => id === "recovery" && done)}
      name={viewer?.name ?? ""}
      home={viewer ? homeOf(viewer) : "/portal"}
    />
  );
}

export default function RecoverPage() {
  if (!accountsOpen()) return <AccountsClosed />;
  return (
    <Door>
      <OwnPage />
      <Suspense fallback={<Steady />}>
        <Recover />
      </Suspense>
    </Door>
  );
}
