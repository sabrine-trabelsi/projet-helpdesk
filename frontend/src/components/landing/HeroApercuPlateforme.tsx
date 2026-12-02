"use client";

import { useEffect, useState } from "react";
import { Clock, Inbox, LayoutDashboard, Paperclip, Shield, UserCheck, Wrench } from "lucide-react";
import { BadgeEtat } from "@/components/BadgeEtat";
import { getStatsPubliques } from "@/features/tickets/api";
import type { EtatTicket } from "@/types";
import { cn } from "@/lib/utils";

interface ApercuTicket {
  code: string;
  titre: string;
  categorie: string;
  etat: EtatTicket;
  technicien: string;
  delai: string;
  historiqueResume: string;
}

const TICKETS_APERCU: ApercuTicket[] = [
  {
    code: "INC-204",
    titre: "Impossible d'accéder au VPN entreprise",
    categorie: "Réseau",
    etat: "OUVERT",
    technicien: "En attente d'attribution",
    delai: "Ouvert il y a 18 min",
    historiqueResume: "Ticket créé par Alexandre Martin · Priorité standard",
  },
  {
    code: "INC-198",
    titre: "Écran de veille bloqué après mise à jour",
    categorie: "Logiciel",
    etat: "EN_COURS",
    technicien: "Marie Dupont",
    delai: "Pris en charge · 1h 40m",
    historiqueResume: "OUVERT → EN_COURS · Diagnostic poste en cours",
  },
  {
    code: "INC-191",
    titre: "Imprimante réseau bureau 204 rétablie",
    categorie: "Matériel",
    etat: "RESOLU",
    technicien: "Lucas Bernard",
    delai: "Résolu en 3h 15m",
    historiqueResume: "EN_COURS → RESOLU · Câble réseau remplacé et testé",
  },
];

const STATS_PAR_DEFAUT: Record<EtatTicket, number> = {
  OUVERT: 2,
  EN_COURS: 1,
  RESOLU: 1,
  CLOS: 1,
};

export function HeroApercuPlateforme() {
  const [stats, setStats] = useState<Record<EtatTicket, number>>(STATS_PAR_DEFAUT);
  const [selectionIndex, setSelectionIndex] = useState(1);

  useEffect(() => {
    let actif = true;
    getStatsPubliques()
      .then((data) => {
        if (actif && data) setStats(data);
      })
      .catch(() => {
        // Conserve les valeurs par défaut si l'API n'est pas joignable
      });
    return () => {
      actif = false;
    };
  }, []);

  const ticketActif = TICKETS_APERCU[selectionIndex] ?? TICKETS_APERCU[0]!;
  const total = stats.OUVERT + stats.EN_COURS + stats.RESOLU + stats.CLOS;

  const indicateurs = [
    {
      label: "Ouverts",
      valeur: stats.OUVERT,
      accent: "border-l-[hsl(var(--state-ouvert))]",
      classeTexte: "text-[hsl(var(--state-ouvert))]",
    },
    {
      label: "En cours",
      valeur: stats.EN_COURS,
      accent: "border-l-[hsl(var(--state-encours))]",
      classeTexte: "text-[hsl(var(--state-encours))]",
    },
    {
      label: "Résolus",
      valeur: stats.RESOLU,
      accent: "border-l-[hsl(var(--state-resolu))]",
      classeTexte: "text-[hsl(var(--state-resolu))]",
    },
    {
      label: "Clos",
      valeur: stats.CLOS,
      accent: "border-l-[hsl(var(--state-clos))]",
      classeTexte: "text-muted-foreground",
    },
  ];

  return (
    <div className="landing-animate-up landing-delay-2 relative mx-auto w-full max-w-[600px]">
      {/* Halo discret */}
      <div
        aria-hidden="true"
        className="from-primary/12 absolute -inset-6 -z-10 rounded-3xl bg-gradient-to-tr via-transparent to-[hsl(var(--state-ouvert))]/10 blur-2xl"
      />

      {/* Cadre console applicative fidèle à HelpDesk Cloud */}
      <div className="border-border bg-card landing-card-shadow overflow-hidden rounded-2xl border">
        {/* Barre supérieure console */}
        <div className="border-border bg-background/80 flex items-center justify-between border-b px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="bg-primary text-primary-foreground flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold">
              H
            </span>
            <span className="text-foreground text-xs font-semibold">Console de supervision</span>
            <span className="text-muted-foreground hidden font-mono text-[11px] sm:inline">
              /tickets
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-[11px] tabular-nums">
              {total} dossiers
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              Temps réel
            </span>
          </div>
        </div>

        {/* Corps multi-panneaux (mini sidebar + contenu) */}
        <div className="grid sm:grid-cols-12">
          {/* Mini barre latérale fidèle à AppShell */}
          <div
            aria-hidden="true"
            className="border-border bg-muted/25 hidden flex-col justify-between border-r p-3 sm:col-span-3 sm:flex"
          >
            <div className="space-y-1">
              <div className="bg-primary/10 text-primary flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[11px] font-semibold">
                <LayoutDashboard className="h-3.5 w-3.5 shrink-0" />
                <span>Supervision</span>
              </div>
              <div className="text-muted-foreground flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[11px] font-medium">
                <Inbox className="h-3.5 w-3.5 shrink-0" />
                <span>File active</span>
              </div>
              <div className="text-muted-foreground flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[11px] font-medium">
                <Wrench className="h-3.5 w-3.5 shrink-0" />
                <span>Techniciens</span>
              </div>
              <div className="text-muted-foreground flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[11px] font-medium">
                <Shield className="h-3.5 w-3.5 shrink-0" />
                <span>Comptes</span>
              </div>
            </div>

            <div className="border-border/80 bg-card rounded-lg border p-2.5">
              <p className="text-muted-foreground text-[10px] font-medium">Seuil SLA</p>
              <p className="text-foreground mt-0.5 text-xs font-semibold tabular-nums">
                &lt; 48h surveillé
              </p>
            </div>
          </div>

          {/* Zone principale console */}
          <div className="space-y-3.5 p-4 sm:col-span-9">
            {/* Cartes KPI alignées sur tableau-de-bord */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {indicateurs.map((item) => (
                <div
                  key={item.label}
                  className={cn(
                    "border-border bg-background/60 rounded-lg border border-l-[3px] px-2.5 py-2 transition-colors",
                    item.accent,
                  )}
                >
                  <p className="text-muted-foreground text-[10px] font-medium">{item.label}</p>
                  <p className={cn("mt-0.5 text-base font-bold tabular-nums", item.classeTexte)}>
                    {item.valeur}
                  </p>
                </div>
              ))}
            </div>

            {/* Table interactive des tickets */}
            <div className="border-border overflow-hidden rounded-xl border">
              <div className="border-border bg-muted/40 text-muted-foreground flex items-center justify-between border-b px-3 py-1.5 text-[11px] font-medium">
                <span>Incidents récents</span>
                <span>Sélection interactive</span>
              </div>
              <div className="divide-border divide-y">
                {TICKETS_APERCU.map((ticket, index) => {
                  const estSelectionne = index === selectionIndex;
                  return (
                    <button
                      key={ticket.code}
                      type="button"
                      onClick={() => setSelectionIndex(index)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2.5 px-3 py-2.5 text-left transition-colors",
                        estSelectionne ? "bg-primary/5" : "hover:bg-muted/35",
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground font-mono text-[10px] tabular-nums">
                            {ticket.code}
                          </span>
                          <span className="text-foreground truncate text-xs font-semibold">
                            {ticket.titre}
                          </span>
                        </div>
                        <p className="text-muted-foreground mt-0.5 text-[11px]">
                          {ticket.categorie} &middot; {ticket.delai}
                        </p>
                      </div>
                      <BadgeEtat etat={ticket.etat} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Panneau d'audit du ticket sélectionné */}
            <div className="border-border bg-muted/25 space-y-2 rounded-xl border p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-foreground inline-flex items-center gap-1.5 font-semibold">
                  <UserCheck className="text-primary h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {ticketActif.technicien}
                </span>
                <div className="text-muted-foreground flex items-center gap-3 text-[11px]">
                  <span className="inline-flex items-center gap-1">
                    <Paperclip className="h-3 w-3" aria-hidden="true" />
                    Pièces jointes
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    Historique
                  </span>
                </div>
              </div>
              <p className="text-muted-foreground border-border/70 border-t pt-1.5 text-[11px]">
                {ticketActif.historiqueResume}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
