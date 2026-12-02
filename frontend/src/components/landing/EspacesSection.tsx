"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronRight, Shield, User, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type RoleId = "UTILISATEUR" | "TECHNICIEN" | "ADMINISTRATEUR";

interface EspaceConfig {
  id: RoleId;
  titre: string;
  sousTitre: string;
  description: string;
  icon: typeof User;
  badgeClasse: string;
  avantages: string[];
  route: string;
}

const ESPACES: EspaceConfig[] = [
  {
    id: "UTILISATEUR",
    titre: "Espace Utilisateur",
    sousTitre: "Déclaration & suivi en autonomie",
    description:
      "Signalez rapidement tout dysfonctionnement informatique et suivez l'avancement en temps réel jusqu'à la clôture.",
    icon: User,
    badgeClasse: "bg-blue-50 text-blue-700 border-blue-200",
    avantages: [
      "Formulaire guidé par catégorie (matériel, logiciel, réseau, accès)",
      "Dépôt de pièces jointes jusqu'à 10 Mo (PDF, images, Office)",
      "Modification ou suppression possible tant que le ticket reste ouvert",
      "Timeline complète des interventions et commentaires du support",
    ],
    route: "/mes-tickets",
  },
  {
    id: "TECHNICIEN",
    titre: "Espace Technicien",
    sousTitre: "Traitement & résolution priorisée",
    description:
      "Priorisez les incidents en attente, prenez en charge les tickets en un clic et documentez chaque étape de résolution.",
    icon: Wrench,
    badgeClasse: "bg-amber-50 text-amber-700 border-amber-200",
    avantages: [
      "File d'attente filtrée entre tickets ouverts et dossiers assignés",
      "Signalement visuel des incidents ouverts depuis plus de 48h",
      "Transitions d'état encadrées avec commentaire technique obligatoire",
      "Compteur dynamique des tickets en cours dans la barre latérale",
    ],
    route: "/technicien/tableau-de-bord",
  },
  {
    id: "ADMINISTRATEUR",
    titre: "Espace Administrateur",
    sousTitre: "Supervision globale & gouvernance",
    description:
      "Pilotez l'activité globale du support, équilibrez la charge des équipes et gérez les comptes en toute sécurité.",
    icon: Shield,
    badgeClasse: "bg-primary/10 text-primary border-primary/20",
    avantages: [
      "Tableau de bord consolidé : répartition par état et alertes SLA",
      "Suivi de la charge active et disponibilité par technicien",
      "Création, activation/désactivation et réinitialisation de comptes",
      "Attribution granulaire des permissions d'administration",
    ],
    route: "/admin/tableau-de-bord",
  },
];

export function EspacesSection() {
  const [roleActif, setRoleActif] = useState<RoleId>("UTILISATEUR");
  const espaceActif = ESPACES.find((e) => e.id === roleActif) ?? ESPACES[0]!;

  return (
    <section id="espaces" aria-labelledby="titre-espaces" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-primary text-xs font-semibold tracking-wider uppercase">
            Espaces métiers
          </p>
          <h2 id="titre-espaces" className="text-foreground mt-2.5">
            Un environnement dédié à chaque responsabilité
          </h2>
          <p className="text-muted-foreground mt-3 text-base">
            Chaque profil accède exclusivement aux écrans, actions et indicateurs pertinents pour
            son rôle.
          </p>
        </div>

        <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-12">
          {/* Sélecteur vertical (onglets) */}
          <div
            role="tablist"
            aria-label="Sélectionner un espace métier"
            className="flex flex-col gap-3 lg:col-span-5"
          >
            {ESPACES.map((espace) => {
              const Icon = espace.icon;
              const actif = espace.id === roleActif;
              return (
                <button
                  key={espace.id}
                  type="button"
                  role="tab"
                  aria-selected={actif}
                  onClick={() => setRoleActif(espace.id)}
                  className={cn(
                    "flex items-center justify-between gap-4 rounded-xl border p-4 text-left transition-all duration-200",
                    actif
                      ? "border-primary/40 bg-card ring-primary/10 shadow-sm ring-1"
                      : "border-border bg-card/60 hover:bg-card hover:border-border",
                  )}
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      className={cn(
                        "mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                        espace.badgeClasse,
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-foreground text-sm font-semibold">{espace.titre}</p>
                      <p className="text-muted-foreground mt-0.5 text-xs">{espace.sousTitre}</p>
                    </div>
                  </div>
                  <ChevronRight
                    className={cn(
                      "h-4 w-4 shrink-0 transition-transform",
                      actif ? "text-primary translate-x-0.5" : "text-muted-foreground/50",
                    )}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Panneau détaillé de l'espace actif */}
          <div
            role="tabpanel"
            className="border-border bg-card flex flex-col justify-between rounded-2xl border p-6 shadow-sm sm:p-8 lg:col-span-7"
          >
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                    espaceActif.badgeClasse,
                  )}
                >
                  <espaceActif.icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {espaceActif.sousTitre}
                </span>
                <span className="border-border bg-background text-muted-foreground rounded-md border px-2.5 py-1 font-mono text-[11px]">
                  {espaceActif.route}
                </span>
              </div>

              <div>
                <h3 className="text-foreground text-xl font-bold">{espaceActif.titre}</h3>
                <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                  {espaceActif.description}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {espaceActif.avantages.map((avantage) => (
                  <div
                    key={avantage}
                    className="border-border/80 bg-background/60 flex items-start gap-2.5 rounded-xl border p-3.5"
                  >
                    <CheckCircle2
                      className="text-primary mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-foreground text-xs leading-relaxed">{avantage}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-border mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-5">
              <p className="text-muted-foreground text-xs">
                Accès sécurisé par session et contrôle de rôle côté serveur.
              </p>
              <Button asChild size="sm" className="group gap-1.5">
                <Link href="/connexion">
                  Se connecter à cet espace
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
