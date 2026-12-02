import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { store } from "@/mocks/store";
import { serverApiFetch } from "@/lib/apiClient";
import type { StatsAdmin } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Users, CheckCircle2, Clock, Archive, Inbox } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tableau de bord — Administration",
};

const USE_MOCKS = process.env["NEXT_PUBLIC_USE_MOCKS"] === "true";

export default async function TableauDeBordAdminPage() {
  let stats: StatsAdmin;
  let erreurChargement: string | null = null;

  if (USE_MOCKS) {
    stats = store.getStats();
  } else {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get("session")?.value ?? "";
    try {
      stats = await serverApiFetch<StatsAdmin>("/api/tickets/stats", sessionCookie);
    } catch (err) {
      erreurChargement =
        err instanceof Error ? err.message : "Impossible de charger les statistiques.";
      stats = {
        parEtat: { OUVERT: 0, EN_COURS: 0, RESOLU: 0, CLOS: 0 },
        parTechnicien: [],
        ouverts48h: 0,
      };
    }
  }
  const totalTickets =
    stats.parEtat.OUVERT + stats.parEtat.EN_COURS + stats.parEtat.RESOLU + stats.parEtat.CLOS;

  // Calcul des pourcentages pour la barre de répartition
  const pctOuvert = totalTickets ? Math.round((stats.parEtat.OUVERT / totalTickets) * 100) : 0;
  const pctEnCours = totalTickets ? Math.round((stats.parEtat.EN_COURS / totalTickets) * 100) : 0;
  const pctResolu = totalTickets ? Math.round((stats.parEtat.RESOLU / totalTickets) * 100) : 0;
  const pctClos = totalTickets ? Math.max(0, 100 - pctOuvert - pctEnCours - pctResolu) : 0;

  return (
    <div className="space-y-8">
      {/* En-tête */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Supervision du parc d&apos;incidents
          </h1>
          <p className="text-sm text-slate-500">
            Vue consolidée des activités de support, charges et indicateurs de performance.
          </p>
        </div>
        <Button asChild variant="outline" className="shrink-0 gap-2">
          <Link href="/admin/comptes">
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Gérer les comptes utilisateurs</span>
          </Link>
        </Button>
      </div>

      {/* Erreur backend éventuelle */}
      {erreurChargement && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <span>{erreurChargement}</span>
        </div>
      )}

      {/* Alerte SLA (> 48h) */}
      {stats.ouverts48h > 0 && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                Alerte SLA : {stats.ouverts48h} ticket(s) sans réponse
              </p>
              <p className="text-xs text-red-700">
                Des incidents sont ouverts depuis plus de 48 heures sans avoir été pris en charge
                par un technicien.
              </p>
            </div>
          </div>
          <Button asChild size="sm" variant="destructive" className="shrink-0">
            <Link href="/technicien/tickets">Examiner</Link>
          </Button>
        </div>
      )}

      {/* Cartes de compteurs par état */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border border-l-4 border-l-[hsl(var(--state-ouvert))]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-muted-foreground text-xs font-medium">Ouverts</CardTitle>
            <Inbox className="h-4 w-4 text-[hsl(var(--state-ouvert))]" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-foreground text-2xl font-bold tabular-nums">
              {stats.parEtat.OUVERT}
            </div>
            <p className="text-muted-foreground mt-1 text-xs">En attente de diagnostic</p>
          </CardContent>
        </Card>

        <Card className="border-border border-l-4 border-l-[hsl(var(--state-encours))]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-muted-foreground text-xs font-medium">En cours</CardTitle>
            <Clock className="h-4 w-4 text-[hsl(var(--state-encours))]" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-foreground text-2xl font-bold tabular-nums">
              {stats.parEtat.EN_COURS}
            </div>
            <p className="text-muted-foreground mt-1 text-xs">En cours de traitement</p>
          </CardContent>
        </Card>

        <Card className="border-border border-l-4 border-l-[hsl(var(--state-resolu))]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-muted-foreground text-xs font-medium">Résolus</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-[hsl(var(--state-resolu))]" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-foreground text-2xl font-bold tabular-nums">
              {stats.parEtat.RESOLU}
            </div>
            <p className="text-muted-foreground mt-1 text-xs">En attente de validation</p>
          </CardContent>
        </Card>

        <Card className="border-border border-l-4 border-l-[hsl(var(--state-clos))]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-muted-foreground text-xs font-medium">Clôturés</CardTitle>
            <Archive className="text-muted-foreground h-4 w-4" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <div className="text-foreground text-2xl font-bold tabular-nums">
              {stats.parEtat.CLOS}
            </div>
            <p className="text-muted-foreground mt-1 text-xs">Archivés définitivement</p>
          </CardContent>
        </Card>
      </div>

      {/* Barre de répartition proportionnelle */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-foreground text-sm font-semibold">
            Répartition globale ({totalTickets} tickets)
          </CardTitle>
          <CardDescription>
            Distribution des incidents par état dans le cycle de vie.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="bg-muted flex h-2.5 w-full overflow-hidden rounded-full">
            {pctOuvert > 0 && (
              <div
                style={{ width: `${pctOuvert}%` }}
                className="bg-[hsl(var(--state-ouvert))] transition-all"
                title={`Ouverts: ${pctOuvert}%`}
              />
            )}
            {pctEnCours > 0 && (
              <div
                style={{ width: `${pctEnCours}%` }}
                className="bg-[hsl(var(--state-encours))] transition-all"
                title={`En cours: ${pctEnCours}%`}
              />
            )}
            {pctResolu > 0 && (
              <div
                style={{ width: `${pctResolu}%` }}
                className="bg-[hsl(var(--state-resolu))] transition-all"
                title={`Résolus: ${pctResolu}%`}
              />
            )}
            {pctClos > 0 && (
              <div
                style={{ width: `${pctClos}%` }}
                className="bg-[hsl(var(--state-clos))] transition-all"
                title={`Clos: ${pctClos}%`}
              />
            )}
          </div>
          <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-4 pt-1 text-xs">
            <span className="flex items-center gap-1.5 tabular-nums">
              <span className="h-2 w-2 rounded-full bg-[hsl(var(--state-ouvert))]" />
              Ouverts : {pctOuvert}% ({stats.parEtat.OUVERT})
            </span>
            <span className="flex items-center gap-1.5 tabular-nums">
              <span className="h-2 w-2 rounded-full bg-[hsl(var(--state-encours))]" />
              En cours : {pctEnCours}% ({stats.parEtat.EN_COURS})
            </span>
            <span className="flex items-center gap-1.5 tabular-nums">
              <span className="h-2 w-2 rounded-full bg-[hsl(var(--state-resolu))]" />
              Résolus : {pctResolu}% ({stats.parEtat.RESOLU})
            </span>
            <span className="flex items-center gap-1.5 tabular-nums">
              <span className="h-2 w-2 rounded-full bg-[hsl(var(--state-clos))]" />
              Clos : {pctClos}% ({stats.parEtat.CLOS})
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Charge par technicien */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-foreground text-sm font-semibold">
            Charge par technicien
          </CardTitle>
          <CardDescription>
            Nombre d&apos;incidents actuellement assignés et en cours de traitement.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="table-dense w-full text-left">
              <thead>
                <tr>
                  <th scope="col">Technicien</th>
                  <th scope="col">Email</th>
                  <th scope="col" className="text-center">
                    En cours
                  </th>
                  <th scope="col" className="text-center">
                    Total assignés
                  </th>
                  <th scope="col" className="text-right">
                    Statut charge
                  </th>
                </tr>
              </thead>
              <tbody>
                {stats.parTechnicien.map((item) => (
                  <tr key={item.technicien.id}>
                    <td className="text-foreground font-medium">{item.technicien.nom}</td>
                    <td className="text-muted-foreground">{item.technicien.email}</td>
                    <td className="text-center tabular-nums">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                          item.enCours > 2
                            ? "bg-destructive/10 text-destructive"
                            : item.enCours > 0
                              ? "bg-[hsl(var(--state-encours-bg))] text-[hsl(var(--state-encours))]"
                              : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {item.enCours}
                      </span>
                    </td>
                    <td className="text-foreground text-center tabular-nums">{item.total}</td>
                    <td className="text-right">
                      {item.enCours >= 3 ? (
                        <span className="text-destructive text-xs font-medium">Surchargé</span>
                      ) : item.enCours > 0 ? (
                        <span className="text-xs font-medium text-[hsl(var(--state-encours))]">
                          Actif
                        </span>
                      ) : (
                        <span className="text-muted-foreground text-xs font-medium">
                          Disponible
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
