import { connection } from "next/server";
import { Suspense } from "react";
import NotFound from "../not-found";

/** Tells Next.js that this page is made for each visit, as its title is: see the layout. */
async function EachVisit() {
  await connection();
  return null;
}

/** What a member finds at every address here: the same page as where there is none. */
export default function AdminNotFound() {
  return (
    <>
      <NotFound />
      <Suspense>
        <EachVisit />
      </Suspense>
    </>
  );
}
