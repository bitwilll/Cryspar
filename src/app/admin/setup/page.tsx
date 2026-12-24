import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AccountLayout from "@/app/(account)/layout";
import { Setup } from "@/components/admin/Setup";
import { hasOwner } from "@/server/core/admin";
import { adminSetupCode } from "@/server/env";
import { requireMember, requireTeam } from "@/server/viewer";

export const metadata: Metadata = { title: "The first owner" };

/** Open while Cryspar has no owner, and then never again: the team goes on to its portal. */
export default async function SetupPage() {
  const { db, viewer } = await requireMember("/admin/setup");
  if (await hasOwner(db)) {
    await requireTeam("/admin");
    redirect("/admin");
  }
  return (
    <AccountLayout>
      <Setup name={viewer.name} codeIsSet={adminSetupCode() !== null} />
    </AccountLayout>
  );
}
