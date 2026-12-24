import { Suspense } from "react";
import { AboutPasskeys } from "@/components/account/AboutPasskeys";
import { AccountsClosed } from "@/components/account/AccountsClosed";
import { GoOn } from "@/components/account/GoOn";
import { KeepNext } from "@/components/account/KeepNext";
import { Door, Lede, Title, Way, WayLink, Ways } from "@/components/account/parts";
import { SignInForm } from "@/components/account/SignInForm";
import { pageMetadata } from "@/lib/site";
import { accountsOpen } from "@/server/env";

export const metadata = pageMetadata({
  title: "Sign in",
  description: accountsOpen()
    ? "Sign in to your Cryspar portal with your face, your fingerprint or your device’s PIN."
    : "Accounts are not open yet. You can already walk through the whole member portal with a sample member.",
  path: "/sign-in",
});

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  if (!accountsOpen()) return <AccountsClosed />;
  return (
    <Door>
      <Suspense>
        <GoOn searchParams={searchParams} />
      </Suspense>
      <Title>Welcome back.</Title>
      <Lede>
        Your face, your fingerprint or this device’s PIN is all it takes. There is no password to
        remember.
      </Lede>
      <SignInForm />
      <AboutPasskeys />
      <Ways>
        <Way question="New to Cryspar?">
          <KeepNext href="/sign-up">Create your account</KeepNext>
        </Way>
        <Way question="Lost your passkey?">
          <WayLink href="/recover">Use your recovery code</WayLink>
        </Way>
      </Ways>
    </Door>
  );
}
