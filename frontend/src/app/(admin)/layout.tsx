import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { AppShell, type NavItem } from "@/components/AppShell";

function getSession(cookie: string) {
  try {
    return JSON.parse(Buffer.from(cookie, "base64").toString()) as { nom: string };
  } catch {
    return { nom: "Administrateur" };
  }
}

const NAV: NavItem[] = [
  { href: "/admin/tableau-de-bord", label: "Supervision", iconName: "dashboard" },
  { href: "/admin/comptes", label: "Comptes", iconName: "users" },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const session = cookieStore.get("session")?.value ?? "";
  const utilisateur = getSession(session);

  return (
    <AppShell nav={NAV} utilisateurNom={utilisateur.nom} roleLabel="Administrateur">
      {children}
    </AppShell>
  );
}
