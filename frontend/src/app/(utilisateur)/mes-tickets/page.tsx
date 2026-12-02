import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { ListeTickets } from "@/features/tickets/components/ListeTickets";
import { Button } from "@/components/ui/button";
import { PlusCircle, ShieldAlert } from "lucide-react";
import type { EntityId } from "@/types";

export const metadata: Metadata = {
  title: "Mes tickets",
  description: "Consultez et suivez l'avancement de vos déclarations d'incidents.",
};

function getSession(cookie: string): { id: EntityId } {
  try {
    return JSON.parse(Buffer.from(cookie, "base64").toString()) as { id: EntityId };
  } catch {
    return { id: 1 };
  }
}

interface PageProps {
  searchParams: Promise<{ acces_refuse?: string }>;
}

export default async function MesTicketsPage({ searchParams }: PageProps) {
  const cookieStore = await cookies();
  const cookie = cookieStore.get("session")?.value ?? "";
  const session = getSession(cookie);
  const resolvedParams = await searchParams;
  const accesRefuse = resolvedParams.acces_refuse === "1";

  return (
    <div className="space-y-6">
      {accesRefuse && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <ShieldAlert className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <span>
            <strong>Accès restreint :</strong> vous n&apos;avez pas les autorisations nécessaires
            pour accéder à cette zone.
          </span>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Mes tickets d&apos;incidents
          </h1>
          <p className="text-sm text-slate-500">
            Suivi en temps réel de vos demandes d&apos;assistance informatique.
          </p>
        </div>
        <Button asChild className="shrink-0 gap-2">
          <Link href="/declarer">
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            <span>Déclarer un incident</span>
          </Link>
        </Button>
      </div>

      <ListeTickets utilisateurId={session.id} />
    </div>
  );
}
