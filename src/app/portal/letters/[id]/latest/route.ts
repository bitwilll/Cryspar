import { tagOf } from "@/components/portal/letters/words";
import { isId } from "@/lib/input";
import { readLetter } from "@/server/core/member";
import { database } from "@/server/database";
import { getViewer } from "@/server/viewer";

/**
 * The letter as it is saved now, for a window that has it open. It answers
 * 304 while that window shows the latest, and says so plainly when the session
 * has ended: a redirect would take the page, and words that are not saved yet.
 */
export async function GET(request: Request, { params }: RouteContext<"/portal/letters/[id]/latest">) {
  const viewer = await getViewer();
  const db = viewer?.sessionKind === "full" ? await database() : null;
  if (!viewer || !db) return answer(401);
  const { id } = await params;
  const letter = isId(id) ? await readLetter(db, viewer.id, id) : null;
  if (!letter) return answer(404);
  const { updatedAt, sealedAt } = letter;
  if (request.headers.get("If-None-Match") === tagOf(updatedAt, sealedAt !== null)) return answer(304);
  return Response.json(letter, { headers: { "Cache-Control": "no-store" } });
}

function answer(status: number) {
  return new Response(null, { status, headers: { "Cache-Control": "no-store" } });
}
