import type { Metadata } from "next";
import { VoiceReview } from "@/components/admin/VoiceReview";
import { listVoicesForReview } from "@/server/core/voices";
import { requireTeam } from "@/server/viewer";

export const metadata: Metadata = { title: "Voices" };

export default async function VoicesPage() {
  const { db } = await requireTeam("/admin/voices");
  return <VoiceReview voices={await listVoicesForReview(db)} />;
}
