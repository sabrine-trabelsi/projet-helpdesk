import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Clock,
  FileCheck2,
  FolderKanban,
  History,
  Lock,
  Paperclip,
  ShieldCheck,
  Users,
  Wrench,
} from "lucide-react";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { HeroApercuPlateforme } from "@/components/landing/HeroApercuPlateforme";
import { EspacesSection } from "@/components/landing/EspacesSection";
import { BadgeEtat } from "@/components/BadgeEtat";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import type { EtatTicket } from "@/types";

export const metadata: Metadata = {
  title: "HelpDesk Cloud — Gestion structurée des incidents IT",
  description:
    "Centralisez vos tickets d'incidents informatiques, accélérez la prise en charge technicien et supervisez vos délais de résolution.",
};

function getEspaceHref(cookie: string | undefined): string | null {
  if (!cookie) return null;
  try {
    const decoded = JSON.parse(Buffer.from(cookie, "base64").toString()) as { role?: string };
    if (decoded.role === "ADMINISTRATEUR") return "/admin/tableau-de-bord";
    if (decoded.role === "TECHNICIEN") return "/technicien/tableau-de-bord";
    if (decoded.role === "UTILISATEUR") return "/mes-tickets";
    return null;
  } catch {
    return null;
  }
}

const POINTS_FORTS = [
  { valeur: "3 espaces", libelle: "Utilisateur, Technicien & Admin" },
  { valeur: "4 états", libelle: "Transitions validées côté serveur" },
  { valeur: "< 48h", libelle: "Détection des tickets critiques" },
  { valeur: "100 %", libelle: "Journal d'audit horodaté" },
];

const CAPACITES_SECONDAIRES = [
  {
    titre: "Déclaration catégorisée",
    description:
      "Orientation immédiate par typologie d'incident : matériel, logiciel, réseau, accès ou autre.",
    icon: FolderKanban,
  },
  {
    titre: "Pièces jointes encadrées",
    description: "Dépôt de captures d'écran, PDF et journaux techniques jusqu'à 10 Mo par fichier.",
    icon: Paperclip,
  },
  {
    titre: "Prise en charge en 1 clic",
    description: "Affectation instantanée des tickets ouverts depuis la file d'attente technicien.",
    icon: Wrench,
  },
  {
    titre: "Gouvernance des comptes",
    description:
      "Création, suspension, réinitialisation de mots de passe et droits administrateurs.",
    icon: Users,
  },
];

const ETAPES_WORKFLOW: Array<{
  numero: string;
  etat: EtatTicket;
  acteur: string;
  regle: string;
  description: string;
}> = [
  {
    numero: "01",
    etat: "OUVERT",
    acteur: "Déclarant",
    regle: "Création & pièces jointes",
    description: "L'incident est enregistré avec titre, description détaillée et catégorie.",
  },
  {
    numero: "02",
    etat: "EN_COURS",
    acteur: "Technicien",
    regle: "Attribution directe",
    description: "Un technicien prend le dossier en charge et démarre le diagnostic.",
  },
  {
    numero: "03",
    etat: "RESOLU",
    acteur: "Technicien",
    regle: "Commentaire obligatoire",
    description: "La résolution technique est documentée et enregistrée dans la timeline.",
  },
  {
    numero: "04",
    etat: "CLOS",
    acteur: "Clôture",
    regle: "Archivage immuable",
    description: "Le dossier est clôturé définitivement avec tout son historique d'audit.",
  },
];

const GARANTIES_SECURITE = [
  {
    titre: "Contrôle d'accès par rôle (RBAC)",
    description:
      "Proxy Next.js et vérification serveur systématique sur chaque route API selon le rôle authentifié.",
    icon: ShieldCheck,
  },
  {
    titre: "Sessions HttpOnly & hachage bcrypt",
    description:
      "Cookies de session protégés et chiffrement des mots de passe avec validation Joi/Zod.",
    icon: Lock,
  },
  {
    titre: "Intégrité stricte du workflow",
    description:
      "Transitions d'état verrouillées côté backend afin d'assurer la fiabilité des indicateurs.",
    icon: FileCheck2,
  },
];

export default async function HomePage() {
  const cookieStore = await cookies();
  const espaceHref = getEspaceHref(cookieStore.get("session")?.value);

  return (
    <div className="landing-page bg-background text-foreground flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">
        Aller au contenu principal
      </a>

      <LandingNavbar espaceHref={espaceHref} />

      <main id="main-content" className="flex-1">
        {/* ── Section Hero ── */}
        <section className="landing-hero-glow border-border/80 relative overflow-hidden border-b">
          <div
            aria-hidden="true"
            className="landing-grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_78%)] opacity-70"
          />

          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
            {/* Colonne éditoriale */}
            <div className="space-y-6 lg:col-span-6">
              <div className="landing-animate-up border-border bg-card/90 text-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                Plateforme de gestion des incidents IT
              </div>

              <h1 className="landing-animate-up landing-delay-1 text-foreground">
                Pilotez vos incidents IT avec{" "}
                <span className="text-primary">rigueur et visibilité</span>
              </h1>

              <p className="landing-animate-up landing-delay-2 text-muted-foreground max-w-xl text-base leading-relaxed sm:text-[17px]">
                HelpDesk Cloud structure la déclaration des pannes, accélère l&apos;intervention de
                vos techniciens et fournit à vos administrateurs un suivi fiable des délais SLA.
              </p>

              <div className="landing-animate-up landing-delay-3 flex flex-wrap items-center gap-3 pt-1">
                <Button asChild size="lg" className="group h-11 gap-2 px-6 shadow-sm">
                  <Link href="/connexion">
                    Se connecter
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </Button>

                {espaceHref ? (
                  <Button asChild variant="outline" size="lg" className="bg-card h-11 px-5">
                    <Link href={espaceHref}>Accéder à mon espace</Link>
                  </Button>
                ) : (
                  <Button asChild variant="outline" size="lg" className="bg-card h-11 px-5">
                    <a href="#fonctionnalites">Explorer l&apos;architecture</a>
                  </Button>
                )}
              </div>

              <div className="landing-animate-up landing-delay-3 border-border/70 text-muted-foreground flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-5 text-xs font-medium">
                <span>Cloisonnement 3 rôles</span>
                <span aria-hidden="true" className="text-border">
                  &bull;
                </span>
                <span>Suivi SLA &gt; 48h</span>
                <span aria-hidden="true" className="text-border">
                  &bull;
                </span>
                <span>Historique horodaté complet</span>
              </div>
            </div>

            {/* Colonne console applicative */}
            <div className="lg:col-span-6">
              <HeroApercuPlateforme />
            </div>
          </div>
        </section>

        {/* ── Bandeau indicateurs clés ── */}
        <section
          aria-label="Indicateurs clés de la plateforme"
          className="border-border bg-card border-b"
        >
          <div className="divide-border mx-auto grid max-w-6xl grid-cols-2 divide-y sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {POINTS_FORTS.map((point) => (
              <div key={point.valeur} className="px-6 py-7 text-center sm:text-left">
                <p className="text-foreground text-2xl font-bold tracking-tight tabular-nums sm:text-[28px]">
                  {point.valeur}
                </p>
                <p className="text-muted-foreground mt-1 text-xs font-medium sm:text-[13px]">
                  {point.libelle}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Section Fonctionnalités (Bento Grid) ── */}
        <section
          id="fonctionnalites"
          aria-labelledby="titre-fonctionnalites"
          className="py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                Fonctionnalités
              </p>
              <h2 id="titre-fonctionnalites" className="text-foreground mt-2.5">
                Une chaîne de support complète, sans friction
              </h2>
              <p className="text-muted-foreground mt-3 text-base">
                Chaque module est pensé pour réduire le délai entre le signalement d&apos;un
                incident et sa résolution documentée.
              </p>
            </div>

            {/* Grille Bento asymétrique */}
            <div className="mt-10 grid gap-5 lg:grid-cols-12">
              {/* Carte vedette 1 : Supervision & SLA */}
              <div className="border-border bg-card flex flex-col justify-between rounded-2xl border p-6 shadow-xs transition-shadow hover:shadow-md lg:col-span-7">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span className="bg-primary/10 text-primary flex h-9 w-9 items-center justify-center rounded-lg">
                      <BarChart3 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h3 className="text-foreground text-base font-semibold">
                      Supervision des délais SLA &amp; charge équipe
                    </h3>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Détectez automatiquement les incidents ouverts depuis plus de 48 heures et
                    suivez la répartition par état ainsi que la charge active de chaque technicien.
                  </p>
                </div>

                {/* Aperçu graphique fidèle à admin/tableau-de-bord */}
                <div className="border-border bg-background/70 mt-6 space-y-4 rounded-xl border p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-foreground font-semibold">Répartition du parc actif</span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      Alerte &gt; 48h active
                    </span>
                  </div>

                  <div className="bg-muted flex h-2.5 w-full overflow-hidden rounded-full">
                    <div className="w-[34%] bg-[hsl(var(--state-ouvert))]" title="Ouverts" />
                    <div className="w-[24%] bg-[hsl(var(--state-encours))]" title="En cours" />
                    <div className="w-[26%] bg-[hsl(var(--state-resolu))]" title="Résolus" />
                    <div className="w-[16%] bg-[hsl(var(--state-clos))]" title="Clos" />
                  </div>

                  <div className="text-muted-foreground grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
                    <span className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[hsl(var(--state-ouvert))]" />
                      Ouverts (34 %)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[hsl(var(--state-encours))]" />
                      En cours (24 %)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[hsl(var(--state-resolu))]" />
                      Résolus (26 %)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[hsl(var(--state-clos))]" />
                      Clos (16 %)
                    </span>
                  </div>
                </div>
              </div>

              {/* Carte vedette 2 : Historique horodaté */}
              <div className="border-border bg-card flex flex-col justify-between rounded-2xl border p-6 shadow-xs transition-shadow hover:shadow-md lg:col-span-5">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span className="bg-primary/10 text-primary flex h-9 w-9 items-center justify-center rounded-lg">
                      <History className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h3 className="text-foreground text-base font-semibold">
                      Historique horodaté immuable
                    </h3>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Chaque changement d&apos;état enregistre l&apos;horodatage, l&apos;auteur et le
                    commentaire d&apos;intervention associé.
                  </p>
                </div>

                {/* Mini timeline visuelle */}
                <ol className="border-border mt-6 ml-2 space-y-4 border-l pl-4 text-xs">
                  <li className="relative">
                    <span
                      aria-hidden="true"
                      className="border-primary bg-card absolute top-1 -left-[21px] h-2.5 w-2.5 rounded-full border-2"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-foreground font-semibold">Marie Dupont</span>
                      <span className="text-muted-foreground font-mono text-[10px]">10:00</span>
                    </div>
                    <p className="text-muted-foreground mt-0.5 text-[11px]">
                      OUVERT &rarr; EN_COURS · Diagnostic initial lancé
                    </p>
                  </li>
                  <li className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute top-1 -left-[21px] h-2.5 w-2.5 rounded-full border-2 border-emerald-600 bg-emerald-600"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-foreground font-semibold">Marie Dupont</span>
                      <span className="text-muted-foreground font-mono text-[10px]">16:45</span>
                    </div>
                    <p className="text-muted-foreground mt-0.5 text-[11px]">
                      EN_COURS &rarr; RESOLU · Câble réseau remplacé
                    </p>
                  </li>
                </ol>
              </div>

              {/* 4 cartes capacités secondaires */}
              {CAPACITES_SECONDAIRES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.titre}
                    className="border-border bg-card hover:border-primary/35 rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm lg:col-span-3"
                  >
                    <div className="bg-primary/10 text-primary mb-3.5 flex h-9 w-9 items-center justify-center rounded-lg">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h3 className="text-foreground text-sm font-semibold">{item.titre}</h3>
                    <p className="text-muted-foreground mt-1.5 text-xs leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Section Workflow (Pipeline connecté) ── */}
        <section
          id="workflow"
          aria-labelledby="titre-workflow"
          className="border-border bg-card border-y py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                Cycle de vie normalisé
              </p>
              <h2 id="titre-workflow" className="text-foreground mt-2.5">
                Un workflow strict en 4 transitions maîtrisées
              </h2>
              <p className="text-muted-foreground mt-3 text-base">
                Aucune étape ne peut être contournée : chaque transition est vérifiée côté API et
                consignée dans le journal du ticket.
              </p>
            </div>

            <div className="relative mt-14">
              {/* Ligne de connexion horizontale sur desktop */}
              <div
                aria-hidden="true"
                className="bg-border absolute top-5 right-12 left-12 hidden h-px lg:block"
              />

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {ETAPES_WORKFLOW.map((etape) => (
                  <div key={etape.numero} className="relative flex flex-col">
                    <div className="mb-4 flex items-center justify-between lg:justify-start lg:gap-3">
                      <span className="border-primary/30 bg-card text-primary relative z-10 flex h-10 w-10 items-center justify-center rounded-full border font-mono text-xs font-bold tabular-nums shadow-2xs">
                        {etape.numero}
                      </span>
                      <BadgeEtat etat={etape.etat} />
                    </div>

                    <div className="border-border bg-background/60 flex-1 rounded-xl border p-5">
                      <p className="text-primary text-[11px] font-semibold uppercase">
                        {etape.acteur}
                      </p>
                      <h3 className="text-foreground mt-1 text-sm font-semibold">{etape.regle}</h3>
                      <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
                        {etape.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Section Espaces métiers (split interactif sans duplication) ── */}
        <EspacesSection />

        {/* ── Section Sécurité & CTA entreprise ── */}
        <section
          id="securite"
          aria-labelledby="titre-securite"
          className="border-border bg-card border-t py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl space-y-16 px-4 sm:px-6 lg:px-8">
            <div className="grid items-start gap-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="text-primary text-xs font-semibold tracking-wider uppercase">
                  Sécurité &amp; Fiabilité
                </p>
                <h2 id="titre-securite" className="text-foreground mt-2.5">
                  Conçu pour la fiabilité opérationnelle
                </h2>
                <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
                  Séparation stricte des responsabilités, contrôle de session serveur et validation
                  systématique des données entrantes.
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-3 lg:col-span-8">
                {GARANTIES_SECURITE.map((garantie) => {
                  const Icon = garantie.icon;
                  return (
                    <div
                      key={garantie.titre}
                      className="border-border bg-background/50 rounded-xl border p-5"
                    >
                      <span className="border-primary/20 bg-primary/10 text-primary mb-3.5 flex h-9 w-9 items-center justify-center rounded-lg border">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h3 className="text-foreground text-sm font-semibold">{garantie.titre}</h3>
                      <p className="text-muted-foreground mt-1.5 text-xs leading-relaxed">
                        {garantie.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bannière CTA finale sobre et contrastée */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-8 text-white shadow-xl sm:p-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-28 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-[hsl(263_70%_50%/0.25)] blur-3xl"
              />
              <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                <div className="max-w-xl space-y-2.5">
                  <p className="text-xs font-semibold tracking-wider text-violet-300 uppercase">
                    Accès à la plateforme
                  </p>
                  <h2 className="text-white">
                    Accédez dès maintenant à votre espace HelpDesk Cloud
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                    Connectez-vous pour déclarer un incident, traiter la file technicien ou
                    superviser l&apos;activité du support informatique.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    asChild
                    size="lg"
                    className="group h-11 gap-2 bg-white px-6 font-semibold text-slate-950 hover:bg-slate-100"
                  >
                    <Link href="/connexion">
                      Se connecter
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </Button>
                  {espaceHref && (
                    <Button
                      asChild
                      size="lg"
                      variant="outline"
                      className="h-11 border-slate-700 bg-slate-900 px-5 text-white hover:bg-slate-800 hover:text-white"
                    >
                      <Link href={espaceHref}>Mon espace</Link>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer structuré ── */}
      <footer className="border-border bg-background border-t">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-3 lg:col-span-5">
            <Logo taille="sm" />
            <p className="text-muted-foreground max-w-xs text-xs leading-relaxed">
              Plateforme interne de gestion des tickets d&apos;incidents informatiques, conçue pour
              un support réactif, traçable et maîtrisé.
            </p>
          </div>

          <div className="space-y-2.5 lg:col-span-2">
            <p className="text-foreground text-xs font-semibold">Plateforme</p>
            <ul className="text-muted-foreground space-y-2 text-xs">
              <li>
                <a href="#fonctionnalites" className="hover:text-foreground transition-colors">
                  Fonctionnalités
                </a>
              </li>
              <li>
                <a href="#workflow" className="hover:text-foreground transition-colors">
                  Workflow
                </a>
              </li>
              <li>
                <a href="#securite" className="hover:text-foreground transition-colors">
                  Sécurité
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 lg:col-span-3">
            <p className="text-foreground text-xs font-semibold">Espaces métiers</p>
            <ul className="text-muted-foreground space-y-2 text-xs">
              <li>
                <a href="#espaces" className="hover:text-foreground transition-colors">
                  Espace Utilisateur
                </a>
              </li>
              <li>
                <a href="#espaces" className="hover:text-foreground transition-colors">
                  Espace Technicien
                </a>
              </li>
              <li>
                <a href="#espaces" className="hover:text-foreground transition-colors">
                  Espace Administrateur
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 lg:col-span-2">
            <p className="text-foreground text-xs font-semibold">Accès</p>
            <ul className="text-muted-foreground space-y-2 text-xs">
              <li>
                <Link href="/connexion" className="text-primary font-semibold hover:underline">
                  Se connecter
                </Link>
              </li>
              <li>
                <Link
                  href="/mot-de-passe-oublie"
                  className="hover:text-foreground transition-colors"
                >
                  Mot de passe oublié
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-border/70 text-muted-foreground border-t">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs sm:flex-row sm:px-6 lg:px-8">
            <span>
              &copy; {new Date().getFullYear()} HelpDesk Cloud &mdash; Tous droits réservés
            </span>
            <span>Support informatique interne</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
