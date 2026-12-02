import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { store } from "@/mocks/store";
import { serverApiFetch } from "@/lib/apiClient";
import type { EntityId, StatsAdmin, TicketComplet } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BadgeEtat } from "@/components/BadgeEtat";
import {
  LayoutDashboard,
  Wrench,
  AlertTriangle,
  CheckCircle,
  Inbox,
  ChevronRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tableau de bord — Technicien",
};

const USE_MOCKS = process.env["NEXT_PUBLIC_USE_MOCKS"] === "true";

function getSession(cookie: string): { id: EntityId; nom: string } {
  try {
    return JSON.parse(Buffer.from(cookie, "base64").toString()) as { id: EntityId; nom: string };
  } catch {
    return { id: 2, nom: "Technicien" };
  }
}

export default async function TechnicienTableauDeBordPage() {
  const cookieStore = await cookies();
  const cookie = cookieStore.get("session")?.value ?? "";
  const session = getSession(cookie);

  let stats: StatsAdmin;
  let mesEnCours: TicketComplet[] = [];
  let ouverts: TicketComplet[] = [];
  let erreurChargement: string | null = null;

  if (USE_MOCKS) {
    stats = store.getStats();
    mesEnCours = store.getTicketsDuTechnicien(session.id).filter((t) => t.etat === "EN_COURS");
    ouverts = store.getTicketsOuverts();
  } else {
    try {
      const [statsRes, ticketsRes] = await Promise.all([
        serverApiFetch<StatsAdmin>("/api/tickets/stats", cookie),
        serverApiFetch<TicketComplet[]>("/api/tickets", cookie),
      ]);
      stats = statsRes;
      mesEnCours = ticketsRes.filter(
        (t) => t.etat === "EN_COURS" && String(t.technicienId) === String(session.id),
      );
      ouverts = ticketsRes.filter((t) => t.etat === "OUVERT");
    } catch (err) {
      erreurChargement =
        err instanceof Error ? err.message : "Impossible de charger le tableau de bord.";
      stats = {
        parEtat: { OUVERT: 0, EN_COURS: 0, RESOLU: 0, CLOS: 0 },
        parTechnicien: [],
        ouverts48h: 0,
      };
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-foreground text-xl font-semibold tracking-tight">Tableau de bord</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Bonjour, {session.nom}. Aperçu de votre activité et des incidents à traiter.
        </p>
      </div>

      {erreurChargement && (
        <div
          role="alert"
          className="border-destructive/30 bg-destructive/5 text-destructive flex items-center gap-3 rounded-lg border p-4 text-sm"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{erreurChargement}</span>
        </div>
      )}

      {/* Cartes de métriques */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-muted-foreground text-xs font-medium">
              Mes tickets en cours
            </CardTitle>
            <Wrench className="h-4 w-4 text-[hsl(var(--state-encours))]" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-foreground text-2xl font-bold tabular-nums">{mesEnCours.length}</p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-muted-foreground text-xs font-medium">
              Tickets ouverts non affectés
            </CardTitle>
            <Inbox className="h-4 w-4 text-[hsl(var(--state-ouvert))]" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-foreground text-2xl font-bold tabular-nums">
              {ouverts.filter((t) => t.technicienId === null).length}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-muted-foreground text-xs font-medium">
              Résolus (global)
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-[hsl(var(--state-resolu))]" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <p className="text-foreground text-2xl font-bold tabular-nums">
              {stats.parEtat.RESOLU}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Alerte tickets en attente critique (> 48h) */}
      {stats.ouverts48h > 0 && (
        <div
          role="alert"
          className="border-destructive/30 bg-destructive/5 text-foreground flex items-center gap-3 rounded-lg border p-4 text-xs"
        >
          <AlertTriangle className="text-destructive h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <strong>
              {stats.ouverts48h} ticket{stats.ouverts48h > 1 ? "s" : ""}
            </strong>{" "}
            ouvert{stats.ouverts48h > 1 ? "s" : ""} depuis plus de 48h sans assignation.
          </span>
          <Button asChild size="sm" variant="outline" className="ml-auto h-7 text-xs">
            <Link href="/technicien/tickets">Voir la file</Link>
          </Button>
        </div>
      )}

      {/* Mes tickets en cours */}
      {mesEnCours.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-foreground text-sm font-semibold">Mes tickets en cours</h2>
          <div className="border-border bg-card overflow-hidden rounded-lg border">
            <table className="table-dense w-full text-left" aria-label="Mes tickets en cours">
              <thead>
                <tr>
                  <th scope="col" className="w-16">
                    #
                  </th>
                  <th scope="col" className="w-28">
                    État
                  </th>
                  <th scope="col">Titre</th>
                  <th scope="col" className="w-20 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {mesEnCours.map((t) => (
                  <tr key={String(t.id)}>
                    <td
                      className="text-muted-foreground font-mono text-xs tabular-nums"
                      title={String(t.id)}
                    >
                      {String(t.id).length > 8 ? String(t.id).slice(-6) : t.id}
                    </td>
                    <td>
                      <BadgeEtat etat={t.etat} />
                    </td>
                    <td className="text-foreground font-medium">
                      <span className="line-clamp-1">{t.titre}</span>
                    </td>
                    <td className="text-right">
                      <Button
                        asChild
                        size="sm"
                        variant="ghost"
                        className="text-primary hover:text-primary h-7 gap-1 text-xs"
                      >
                        <Link href={`/technicien/tickets/${t.id}`}>
                          Ouvrir <ChevronRight className="h-3 w-3" />
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="pt-2">
        <Button asChild className="gap-2">
          <Link href="/technicien/tickets">
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            Accéder à la file complète des tickets
          </Link>
        </Button>
      </div>
    </div>
  );
}
