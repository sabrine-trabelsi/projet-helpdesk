import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { AppShell, type NavItem } from "@/components/AppShell";

function getSession(cookie: string) {
  try {
    return JSON.parse(Buffer.from(cookie, "base64").toString()) as {
      nom: string;
      role: string;
    };
  } catch {
    return { nom: "Utilisateur", role: "UTILISATEUR" };
  }
}

const NAV: NavItem[] = [
  { href: "/mes-tickets", label: "Mes tickets", iconName: "ticket" },
  { href: "/declarer", label: "Déclarer un incident", iconName: "plus" },
];

export default async function UtilisateurLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const session = cookieStore.get("session")?.value ?? "";
  const utilisateur = getSession(session);

  return (
    <AppShell nav={NAV} utilisateurNom={utilisateur.nom} roleLabel="Utilisateur">
      {children}
    </AppShell>
  );
}
