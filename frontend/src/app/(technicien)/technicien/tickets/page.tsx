"use client";

import Link from "next/link";
import { useAllTickets } from "@/features/tickets/hooks/useTickets";
import { BadgeEtat } from "@/components/BadgeEtat";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw, Inbox, ChevronRight, Clock } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { EntityId, TicketComplet } from "@/types";

/** Calcule l'âge en jours depuis la dateCreation */
function ageEnJours(dateCreation: string): number {
  return Math.floor((Date.now() - new Date(dateCreation).getTime()) / (1000 * 60 * 60 * 24));
}

function AgeCell({ dateCreation }: { dateCreation: string }) {
  const jours = ageEnJours(dateCreation);
  const critique = jours >= 2; // ≥ 48h
  return (
    <span
      className={`flex items-center gap-1 tabular-nums ${critique ? "age-critique" : "text-muted-foreground"}`}
      title={`Créé le ${formatDate(dateCreation)}`}
    >
      {critique && <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />}
      {jours === 0 ? "Aujourd'hui" : `${jours} j`}
    </span>
  );
}

function TableTickets({
  rows,
  href,
  labelAction,
}: {
  rows: TicketComplet[];
  href: (id: EntityId) => string;
  labelAction: string;
}) {
  return (
    <div className="border-border bg-card overflow-hidden rounded-lg border">
      <div className="overflow-x-auto">
        <table className="table-dense w-full text-left" aria-label="Tickets">
          <thead>
            <tr>
              <th scope="col" className="w-10">
                #
              </th>
              <th scope="col" className="w-28">
                État
              </th>
              <th scope="col">Titre</th>
              <th scope="col" className="hidden sm:table-cell">
                Catégorie
              </th>
              <th scope="col" className="w-20 text-right">
                Âge
              </th>
              <th scope="col" className="w-24 text-right">
                {labelAction}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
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
                <td className="text-muted-foreground hidden capitalize sm:table-cell">
                  {t.categorie}
                </td>
                <td className="text-right">
                  <AgeCell dateCreation={t.dateCreation} />
                </td>
                <td className="text-right">
                  <Button asChild size="sm" variant="outline" className="h-7 text-xs">
                    <Link href={href(t.id)}>Prendre en charge</Link>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function FileDeTechnicienPage() {
  const { data: tickets, isLoading, isError, error, refetch } = useAllTickets();

  if (isLoading) {
    return (
      <div role="status" aria-busy="true" className="animate-pulse space-y-4">
        <div className="bg-muted h-7 w-48 rounded" />
        <div className="border-border bg-card overflow-hidden rounded-lg border">
          <div className="border-border bg-muted/40 h-9 border-b" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="border-border flex gap-4 border-b px-4 py-3 last:border-0">
              <div className="bg-muted h-4 w-6 rounded" />
              <div className="bg-muted h-5 w-24 rounded-full" />
              <div className="bg-muted h-4 flex-1 rounded" />
              <div className="bg-muted h-4 w-16 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="border-destructive/30 bg-destructive/5 space-y-3 rounded-lg border p-6 text-center"
      >
        <AlertCircle className="text-destructive mx-auto h-8 w-8" aria-hidden="true" />
        <p className="text-muted-foreground text-sm">
          {error instanceof Error ? error.message : "Erreur lors du chargement des tickets."}
        </p>
        <Button variant="outline" onClick={() => void refetch()} className="gap-2">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Réessayer
        </Button>
      </div>
    );
  }

  const ouverts = (tickets ?? []).filter((t) => t.etat === "OUVERT");
  const enCours = (tickets ?? []).filter((t) => t.etat === "EN_COURS");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-foreground text-xl font-semibold tracking-tight">File de tickets</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Tickets ouverts non affectés en priorité, puis vos tickets en cours.
        </p>
      </div>

      {/* Tickets ouverts non affectés */}
      <section aria-labelledby="ouverts-titre">
        <h2
          id="ouverts-titre"
          className="text-foreground mb-3 flex items-center gap-2 text-sm font-semibold"
        >
          <Inbox className="h-4 w-4 text-[hsl(var(--state-ouvert))]" aria-hidden="true" />
          Tickets ouverts non affectés
          <span className="ml-1 rounded-full bg-[hsl(var(--state-ouvert-bg))] px-2 py-0.5 text-[10px] font-semibold text-[hsl(var(--state-ouvert))] tabular-nums">
            {ouverts.length}
          </span>
        </h2>
        {ouverts.length === 0 ? (
          <p className="border-border bg-card text-muted-foreground rounded-lg border p-6 text-center text-sm">
            Aucun ticket ouvert en attente.
          </p>
        ) : (
          <TableTickets
            rows={ouverts}
            href={(id) => `/technicien/tickets/${id}`}
            labelAction="Action"
          />
        )}
      </section>

      {/* Tickets en cours */}
      <section aria-labelledby="encours-titre">
        <h2
          id="encours-titre"
          className="text-foreground mb-3 flex items-center gap-2 text-sm font-semibold"
        >
          <BadgeEtat etat="EN_COURS" />
          <span className="ml-1 rounded-full bg-[hsl(var(--state-encours-bg))] px-2 py-0.5 text-[10px] font-semibold text-[hsl(var(--state-encours))] tabular-nums">
            {enCours.length}
          </span>
        </h2>
        {enCours.length === 0 ? (
          <p className="border-border bg-card text-muted-foreground rounded-lg border p-6 text-center text-sm">
            Aucun ticket en cours de traitement.
          </p>
        ) : (
          <div className="border-border bg-card overflow-hidden rounded-lg border">
            <div className="overflow-x-auto">
              <table className="table-dense w-full text-left" aria-label="Tickets en cours">
                <thead>
                  <tr>
                    <th scope="col" className="w-10">
                      #
                    </th>
                    <th scope="col" className="w-28">
                      État
                    </th>
                    <th scope="col">Titre</th>
                    <th scope="col" className="hidden sm:table-cell">
                      Catégorie
                    </th>
                    <th scope="col" className="w-20 text-right">
                      Âge
                    </th>
                    <th scope="col" className="w-16 text-right">
                      Détail
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {enCours.map((t) => (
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
                      <td className="text-muted-foreground hidden capitalize sm:table-cell">
                        {t.categorie}
                      </td>
                      <td className="text-right">
                        <AgeCell dateCreation={t.dateCreation} />
                      </td>
                      <td className="text-right">
                        <Link
                          href={`/technicien/tickets/${t.id}`}
                          className="text-primary inline-flex items-center gap-0.5 text-xs hover:underline"
                          aria-label={`Voir le ticket #${t.id}`}
                        >
                          Voir <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
