import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { voices } from "@/content";
import type { MemberVoice } from "@/content/types";
import { listPublishedVoices } from "./core/voices";
import { database } from "./database";
import { describe } from "./delivery";

export const VOICES_TAG = "member-voices";

/**
 * Everything MemberVoices may show: quotes recorded by hand with written
 * consent (src/content/voices.ts), then those members submitted in their
 * portal and Cryspar published. Kept until one is published or withdrawn.
 */
export async function publicVoices(): Promise<MemberVoice[]> {
  "use cache";
  cacheLife("days");
  cacheTag(VOICES_TAG);
  try {
    const db = await database();
    const published = db ? await listPublishedVoices(db) : [];
    return [
      ...voices,
      ...published.map((voice) => ({
        quote: voice.quote,
        name: voice.displayName,
        context: voice.isMember ? "Cryspar member" : "Considering membership",
        relationship: "member" as const,
        connection: voice.connection,
        consentOn: voice.consentedAt.slice(0, 10),
      })),
    ];
  } catch (failure) {
    // A page must never fail because the database did.
    console.error(`Voices could not be read (${describe(failure)})`);
    cacheLife("minutes");
    return voices;
  }
}
