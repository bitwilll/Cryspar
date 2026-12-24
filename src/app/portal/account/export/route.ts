import { exportAccount } from "@/server/core/member";
import { requireMember } from "@/server/viewer";

/** Everything kept about the person who is signed in, as a file for them to keep. */
export async function GET() {
  const { db, viewer } = await requireMember("/portal/account");
  const everything = await exportAccount(db, viewer.id);
  return new Response(JSON.stringify(everything, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="cryspar-${viewer.reference.toLowerCase()}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
