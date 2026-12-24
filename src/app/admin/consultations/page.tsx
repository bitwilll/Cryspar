import type { Metadata } from "next";
import { ConsultationDesk } from "@/components/admin/ConsultationDesk";
import { queryOf } from "@/lib/account/routes";
import { listConsultations } from "@/server/core/admin";
import { requireTeam } from "@/server/viewer";

export const metadata: Metadata = { title: "Consultations" };

export default async function ConsultationsPage({ searchParams }: PageProps<"/admin/consultations">) {
  const arrived = queryOf(await searchParams);
  const { db } = await requireTeam(`/admin/consultations?${arrived}`);
  return <ConsultationDesk requests={await listConsultations(db)} arrived={arrived} />;
}
