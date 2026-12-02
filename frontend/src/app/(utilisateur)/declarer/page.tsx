import type { Metadata } from "next";
import { cookies } from "next/headers";
import { FormulaireDeclaration } from "@/features/tickets/components/FormulaireDeclaration";
import type { EntityId } from "@/types";

export const metadata: Metadata = {
  title: "Déclarer un incident",
  description: "Signalez une panne ou un dysfonctionnement informatique à l'équipe support.",
};

function getSession(cookie: string): { id: EntityId } {
  try {
    return JSON.parse(Buffer.from(cookie, "base64").toString()) as { id: EntityId };
  } catch {
    return { id: 1 };
  }
}

export default async function DeclarerIncidentPage() {
  const cookieStore = await cookies();
  const cookie = cookieStore.get("session")?.value ?? "";
  const session = getSession(cookie);

  return (
    <div className="py-2">
      <FormulaireDeclaration utilisateurId={session.id} />
    </div>
  );
}
