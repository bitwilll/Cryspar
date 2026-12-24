import { Suspense } from "react";
import { AboutPasskeys } from "@/components/account/AboutPasskeys";
import { AccountsClosed } from "@/components/account/AccountsClosed";
import { GoOn } from "@/components/account/GoOn";
import { KeepNext } from "@/components/account/KeepNext";
import { Door, Way, Ways } from "@/components/account/parts";
import { SignUpForm } from "@/components/account/SignUpForm";
import { SignUpWords } from "@/components/account/SignUpWords";
import { pageMetadata } from "@/lib/site";
import { accountsOpen } from "@/server/env";

export const metadata = pageMetadata({
  title: "Begin your plan",
  description: accountsOpen()
    ? "Create your Cryspar account with a passkey and begin your plan: ten quiet questions, about four minutes. Free to open."
    : "Your plan can begin with a private conversation. Accounts are not open yet, and you do not need one to talk with us.",
  path: "/sign-up",
});

export default function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  if (!accountsOpen()) return <AccountsClosed beginning />;
  return (
    <Door>
      <Suspense>
        <GoOn searchParams={searchParams} />
      </Suspense>
      <SignUpWords />
      <SignUpForm />
      <AboutPasskeys />
      <Ways>
        <Way question="Already have an account?">
          <KeepNext href="/sign-in">Sign in</KeepNext>
        </Way>
      </Ways>
    </Door>
  );
}
