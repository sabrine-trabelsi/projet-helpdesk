import type { Metadata } from "next";
import { cookies } from "next/headers";
import { DetailTechnicienClient } from "./DetailTechnicienClient";
import type { EntityId, RoleUtilisateur } from "@/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Ticket #${id}`,
    description: `Traitement et suivi du ticket #${id}`,
  };
}

function getSession(cookie: string): { id: EntityId; nom: string; role: RoleUtilisateur } {
  try {
    return JSON.parse(Buffer.from(cookie, "base64").toString()) as {
      id: EntityId;
      nom: string;
      role: RoleUtilisateur;
    };
  } catch {
    return { id: 2, nom: "Technicien", role: "TECHNICIEN" };
  }
}

export default async function DetailTechnicienPage({ params }: PageProps) {
  const [{ id }, cookieStore] = await Promise.all([params, cookies()]);
  const cookie = cookieStore.get("session")?.value ?? "";
  const session = getSession(cookie);

  return (
    <DetailTechnicienClient
      ticketId={id}
      technicienId={session.id}
      technicienNom={session.nom}
      role={session.role}
    />
  );
}
