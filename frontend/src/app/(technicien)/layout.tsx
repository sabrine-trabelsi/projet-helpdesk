import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { AppShell, type NavItem } from "@/components/AppShell";
import { store } from "@/mocks/store";
import { serverApiFetch } from "@/lib/apiClient";
import type { EntityId, TicketComplet } from "@/types";

const USE_MOCKS = process.env["NEXT_PUBLIC_USE_MOCKS"] === "true";

function getSession(cookie: string) {
  try {
    return JSON.parse(Buffer.from(cookie, "base64").toString()) as {
      nom: string;
      role: string;
      id: EntityId;
    };
  } catch {
    return { nom: "Technicien", role: "TECHNICIEN", id: 2 };
  }
}

export default async function TechnicienLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const session = cookieStore.get("session")?.value ?? "";
  const utilisateur = getSession(session);

  let ticketsEnCours = 0;

  if (USE_MOCKS) {
    ticketsEnCours = store
      .getTicketsDuTechnicien(utilisateur.id)
      .filter((t) => t.etat === "EN_COURS").length;
  } else if (session) {
    try {
      const tickets = await serverApiFetch<TicketComplet[]>("/api/tickets", session);
      ticketsEnCours = tickets.filter(
        (t) => t.etat === "EN_COURS" && String(t.technicienId) === String(utilisateur.id),
      ).length;
    } catch {
      ticketsEnCours = 0;
    }
  }

  const nav: NavItem[] = [
    { href: "/technicien/tableau-de-bord", label: "Tableau de bord", iconName: "dashboard" },
    {
      href: "/technicien/tickets",
      label: "File de tickets",
      iconName: "wrench",
      badge: ticketsEnCours > 0 ? ticketsEnCours : undefined,
    },
  ];

  return (
    <AppShell
      nav={nav}
      utilisateurNom={utilisateur.nom}
      roleLabel={utilisateur.role === "ADMINISTRATEUR" ? "Administrateur" : "Technicien"}
    >
      {children}
    </AppShell>
  );
}
