import type { Metadata } from "next";
import { cookies } from "next/headers";
import { DetailTicket } from "@/features/tickets/components/DetailTicket";
import type { RoleUtilisateur } from "@/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Ticket #${id}`,
    description: `Détail et historique du ticket #${id}`,
  };
}

function getRole(cookie: string): RoleUtilisateur {
  try {
    const parsed = JSON.parse(Buffer.from(cookie, "base64").toString()) as {
      role?: RoleUtilisateur;
    };
    return parsed.role ?? "UTILISATEUR";
  } catch {
    return "UTILISATEUR";
  }
}

export default async function DetailTicketPage({ params }: PageProps) {
  const [{ id }, cookieStore] = await Promise.all([params, cookies()]);
  const cookie = cookieStore.get("session")?.value ?? "";
  const role = getRole(cookie);

  return <DetailTicket id={id} role={role} />;
}
