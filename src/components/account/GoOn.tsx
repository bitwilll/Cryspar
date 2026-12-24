import { safeNext } from "@/lib/account/routes";
import { getViewer } from "@/server/viewer";
import { Onward } from "./Entrance";
import { homeOf } from "./home";

/**
 * Sends someone who is already signed in straight to where they were going.
 * Put it in a Suspense boundary of its own beside the form, so nobody waits
 * for it to see the page.
 */
export async function GoOn({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const viewer = await getViewer();
  if (viewer?.sessionKind !== "full") return null;
  return <Onward to={safeNext((await searchParams).next) ?? homeOf(viewer)} />;
}
