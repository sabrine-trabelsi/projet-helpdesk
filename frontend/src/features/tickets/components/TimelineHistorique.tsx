"use client";

import { useHistoriqueTicket } from "../hooks/useHistoriqueTicket";
import { BadgeEtat } from "@/components/BadgeEtat";
import { formatDate } from "@/lib/utils";
import { ArrowRight, MessageSquare, AlertCircle } from "lucide-react";
import type { EntityId } from "@/types";

interface TimelineHistoriqueProps {
  ticketId: EntityId;
}

export function TimelineHistorique({ ticketId }: TimelineHistoriqueProps) {
  const { data: historique, isLoading, isError, error } = useHistoriqueTicket(ticketId);

  if (isLoading) {
    return (
      <div role="status" aria-busy="true" className="space-y-4 py-4">
        {[1, 2].map((i) => (
          <div key={i} className="flex animate-pulse gap-4">
            <div className="h-6 w-6 shrink-0 rounded-full bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 rounded bg-slate-200" />
              <div className="h-4 w-48 rounded bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
      >
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Erreur lors du chargement de l&apos;historique :{" "}
          {error instanceof Error ? error.message : "Erreur inconnue"}
        </span>
      </div>
    );
  }

  if (!historique || historique.length === 0) {
    return (
      <p className="py-2 text-sm text-slate-500 italic">
        Aucun changement d&apos;état n&apos;a encore été enregistré pour ce ticket.
      </p>
    );
  }

  return (
    <ol className="border-border relative ml-2 space-y-6 border-l">
      {historique.map((etape) => (
        <li key={etape.id} className="group ml-5">
          {/* Puce d'étape */}
          <span
            className="border-primary/40 bg-primary/10 ring-card absolute -left-2.5 flex h-5 w-5 items-center justify-center rounded-full border ring-4"
            aria-hidden="true"
          >
            <span className="bg-primary h-2 w-2 rounded-full" />
          </span>

          <div className="space-y-1.5">
            {/* Transition d'état */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-foreground font-semibold">{etape.auteurNom}</span>
              <span className="text-muted-foreground">a modifié l&apos;état :</span>
              <div className="flex items-center gap-1">
                <BadgeEtat etat={etape.ancienEtat} />
                <ArrowRight className="text-muted-foreground h-3 w-3" aria-hidden="true" />
                <BadgeEtat etat={etape.nouvelEtat} />
              </div>
            </div>

            {/* Date */}
            <time
              dateTime={etape.dateAction}
              className="text-muted-foreground block text-[11px] font-normal tabular-nums"
            >
              Le {formatDate(etape.dateAction)}
            </time>

            {/* Commentaire optionnel */}
            {etape.commentaire && (
              <div className="border-border bg-muted/40 text-foreground mt-1 flex items-start gap-2 rounded-md border p-2.5 text-xs">
                <MessageSquare
                  className="text-muted-foreground mt-0.5 h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <p className="leading-relaxed whitespace-pre-line">{etape.commentaire}</p>
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
