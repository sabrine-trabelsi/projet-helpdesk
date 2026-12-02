"use client";

import { useState } from "react";
import Link from "next/link";
import { useTickets } from "../hooks/useTickets";
import { BadgeEtat } from "@/components/BadgeEtat";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  PlusCircle,
  Search,
  RefreshCw,
  AlertCircle,
  ArrowUpDown,
  ChevronRight,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { EtatTicket, EntityId } from "@/types";

type Filtre = EtatTicket | "TOUS";
type Tri = "recent" | "ancien";

interface ListeTicketsProps {
  utilisateurId: EntityId;
}

const FILTRES: { id: Filtre; label: string }[] = [
  { id: "TOUS", label: "Tous" },
  { id: "OUVERT", label: "Ouverts" },
  { id: "EN_COURS", label: "En cours" },
  { id: "RESOLU", label: "Résolus" },
  { id: "CLOS", label: "Clos" },
];

export function ListeTickets({ utilisateurId }: ListeTicketsProps) {
  const { data: tickets, isLoading, isError, error, refetch } = useTickets(utilisateurId);
  const [filtreEtat, setFiltreEtat] = useState<Filtre>("TOUS");
  const [recherche, setRecherche] = useState("");
  const [tri, setTri] = useState<Tri>("recent");

  // 1. Chargement — squelette réaliste aligné sur la table
  if (isLoading) {
    return (
      <div role="status" aria-busy="true" aria-label="Chargement de vos tickets">
        <div className="animate-pulse space-y-2">
          <div className="bg-muted h-9 w-full rounded" />
          <div className="border-border bg-card overflow-hidden rounded-lg border">
            <div className="border-border bg-muted/40 h-9 border-b" />
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="border-border flex items-center gap-4 border-b px-4 py-3 last:border-0"
              >
                <div className="bg-muted h-4 w-6 rounded tabular-nums" />
                <div className="bg-muted h-5 w-24 rounded-full" />
                <div className="bg-muted h-4 flex-1 rounded" />
                <div className="bg-muted h-4 w-20 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 2. Erreur
  if (isError) {
    return (
      <div
        role="alert"
        className="border-destructive/30 bg-destructive/5 space-y-3 rounded-lg border p-6 text-center"
      >
        <div className="text-destructive flex justify-center">
          <AlertCircle className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="text-foreground text-base font-semibold">
          Impossible de charger vos tickets
        </h2>
        <p className="text-muted-foreground mx-auto max-w-md text-sm">
          {error instanceof Error ? error.message : "Une erreur réseau inattendue s'est produite."}
        </p>
        <Button variant="outline" onClick={() => void refetch()} className="gap-2">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Réessayer
        </Button>
      </div>
    );
  }

  // 3. Vide total
  if (!tickets || tickets.length === 0) {
    return (
      <EmptyState
        titre="Aucun incident déclaré"
        description="Vous n'avez actuellement aucun ticket d'incident en cours ou archivé."
        action={
          <Button asChild className="gap-2">
            <Link href="/declarer">
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Déclarer un premier incident
            </Link>
          </Button>
        }
      />
    );
  }

  // Filtrage + recherche + tri
  let ticketsFiltres =
    filtreEtat === "TOUS" ? tickets : tickets.filter((t) => t.etat === filtreEtat);
  if (recherche.trim()) {
    const q = recherche.toLowerCase();
    ticketsFiltres = ticketsFiltres.filter((t) => t.titre.toLowerCase().includes(q));
  }
  ticketsFiltres = [...ticketsFiltres].sort((a, b) => {
    const aDate = new Date(a.dateCreation).getTime();
    const bDate = new Date(b.dateCreation).getTime();
    return tri === "recent" ? bDate - aDate : aDate - bDate;
  });

  const compte = (etat: Filtre) =>
    etat === "TOUS" ? tickets.length : tickets.filter((t) => t.etat === etat).length;

  return (
    <div className="space-y-4">
      {/* Barre recherche + tri */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            type="search"
            placeholder="Rechercher un ticket..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            className="pl-9"
            aria-label="Rechercher parmi vos tickets"
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setTri((t) => (t === "recent" ? "ancien" : "recent"))}
          className="gap-2 text-sm"
          aria-label={`Trier par date : actuellement ${tri === "recent" ? "plus récent" : "plus ancien"}`}
        >
          <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
          {tri === "recent" ? "Plus récent" : "Plus ancien"}
        </Button>
      </div>

      {/* Filtres par état */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="toolbar"
        aria-label="Filtrer les tickets par état"
      >
        {FILTRES.map((f) => (
          <button
            key={f.id}
            onClick={() => setFiltreEtat(f.id)}
            aria-pressed={filtreEtat === f.id}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              filtreEtat === f.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}
          >
            {`${f.label} (${compte(f.id)})`}
          </button>
        ))}
      </div>

      {/* Table de tickets */}
      {ticketsFiltres.length === 0 ? (
        <div className="border-border bg-card text-muted-foreground rounded-lg border p-8 text-center text-sm">
          Aucun ticket ne correspond à votre recherche ou au filtre sélectionné.
        </div>
      ) : (
        <div className="border-border bg-card overflow-hidden rounded-lg border">
          <div className="overflow-x-auto">
            <table className="table-dense w-full text-left" aria-label="Liste de vos tickets">
              <thead>
                <tr>
                  <th scope="col" className="w-12">
                    #
                  </th>
                  <th scope="col" className="w-28">
                    État
                  </th>
                  <th scope="col">Titre</th>
                  <th scope="col" className="hidden sm:table-cell">
                    Catégorie
                  </th>
                  <th scope="col" className="hidden text-right md:table-cell">
                    Créé le
                  </th>
                  <th scope="col" className="w-10">
                    <span className="sr-only">Voir</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {ticketsFiltres.map((ticket) => (
                  <tr key={ticket.id}>
                    <td
                      className="text-muted-foreground font-mono text-xs tabular-nums"
                      title={String(ticket.id)}
                    >
                      {String(ticket.id).length > 8 ? String(ticket.id).slice(-6) : ticket.id}
                    </td>
                    <td>
                      <BadgeEtat etat={ticket.etat} />
                    </td>
                    <td className="text-foreground font-medium">
                      <Link
                        href={`/mes-tickets/${ticket.id}`}
                        className="hover:text-primary line-clamp-1 hover:underline focus:outline-none"
                      >
                        {ticket.titre}
                      </Link>
                    </td>
                    <td className="text-muted-foreground hidden capitalize sm:table-cell">
                      {ticket.categorie}
                    </td>
                    <td className="text-muted-foreground hidden text-right tabular-nums md:table-cell">
                      {formatDate(ticket.dateCreation)}
                    </td>
                    <td>
                      <Link
                        href={`/mes-tickets/${ticket.id}`}
                        className="text-muted-foreground hover:text-primary flex items-center justify-center"
                        aria-label={`Voir le ticket #${ticket.id}`}
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
