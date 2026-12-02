"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  Inbox,
  Wrench,
  CheckCircle2,
  Archive,
} from "lucide-react";

import { ConnexionSchema, type ConnexionValues } from "@/features/auth/schemas";
import { getStatsPubliques } from "@/features/tickets/api";
import { COMPTES_DEMO, DEMO_MODE } from "@/config/demo";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/* ── Données de statut (côté client via fetch inline) ───────────────────────
   On les passe depuis la page parente (Server Component wrapper) si besoin.
   Pour l'instant on les récupère via l'API mocks au montage.
   En mode demo, on pré-calcule depuis les mocks directement côté composant.
   ───────────────────────────────────────────────────────────────────────── */
const STATS_DEMO = { OUVERT: 2, EN_COURS: 1, RESOLU: 1, CLOS: 1 };

export default function ConnexionPage() {
  const router = useRouter();
  const [motDePasseVisible, setMotDePasseVisible] = useState(false);
  const [erreurGlobale, setErreurGlobale] = useState<string | null>(null);
  const [stats, setStats] = useState(STATS_DEMO);

  useEffect(() => {
    let actif = true;
    getStatsPubliques()
      .then((data) => {
        if (actif && data) setStats(data);
      })
      .catch(() => {
        // Garde les valeurs par défaut si l'API est momentanément indisponible
      });
    return () => {
      actif = false;
    };
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ConnexionValues>({
    resolver: zodResolver(ConnexionSchema),
    defaultValues: { email: "", motDePasse: "" },
  });

  const seConnecter = async (values: ConnexionValues) => {
    setErreurGlobale(null);
    try {
      const res = await fetch("/api/auth/connexion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(data.message ?? "Identifiants invalides. Veuillez réessayer.");
      }

      const data = (await res.json()) as { role?: string };
      const role = data.role;

      if (role === "UTILISATEUR") router.push("/mes-tickets");
      else if (role === "TECHNICIEN") router.push("/technicien/tableau-de-bord");
      else if (role === "ADMINISTRATEUR") router.push("/admin/tableau-de-bord");
      else router.push("/mes-tickets");

      router.refresh();
    } catch (err) {
      setErreurGlobale(err instanceof Error ? err.message : "Une erreur inattendue est survenue.");
    }
  };

  const connexionRapide = async (email: string, motDePasse: string) => {
    setValue("email", email);
    setValue("motDePasse", motDePasse);
    await seConnecter({ email, motDePasse });
  };

  const total = stats.OUVERT + stats.EN_COURS + stats.RESOLU + stats.CLOS;

  return (
    <>
      {/* ── Bandeau de statut live (élément mémorable de la page) ── */}
      <div
        className="border-border bg-card rounded-lg border px-4 py-3"
        aria-label="Résumé d'activité du support"
      >
        <p className="text-muted-foreground mb-2 text-xs font-medium">
          Activité du support — {total} ticket{total > 1 ? "s" : ""} en base
        </p>
        <div className="flex flex-wrap gap-3">
          <span className="flex items-center gap-1.5 text-xs tabular-nums">
            <Inbox className="h-3.5 w-3.5 text-[hsl(var(--state-ouvert))]" aria-hidden="true" />
            <span className="font-semibold text-[hsl(var(--state-ouvert))]">{stats.OUVERT}</span>
            <span className="text-muted-foreground">ouvert{stats.OUVERT > 1 ? "s" : ""}</span>
          </span>
          <span className="flex items-center gap-1.5 text-xs tabular-nums">
            <Wrench className="h-3.5 w-3.5 text-[hsl(var(--state-encours))]" aria-hidden="true" />
            <span className="font-semibold text-[hsl(var(--state-encours))]">{stats.EN_COURS}</span>
            <span className="text-muted-foreground">en cours</span>
          </span>
          <span className="flex items-center gap-1.5 text-xs tabular-nums">
            <CheckCircle2
              className="h-3.5 w-3.5 text-[hsl(var(--state-resolu))]"
              aria-hidden="true"
            />
            <span className="font-semibold text-[hsl(var(--state-resolu))]">{stats.RESOLU}</span>
            <span className="text-muted-foreground">résolu{stats.RESOLU > 1 ? "s" : ""}</span>
          </span>
          <span className="flex items-center gap-1.5 text-xs tabular-nums">
            <Archive className="text-muted-foreground h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-muted-foreground font-semibold">{stats.CLOS}</span>
            <span className="text-muted-foreground">clos</span>
          </span>
        </div>
      </div>

      {/* ── Carte de connexion ── */}
      <Card className="border-border w-full shadow-md">
        <CardHeader className="space-y-3 pb-4 text-center">
          <div className="flex justify-center pt-1">
            <Link
              href="/"
              aria-label="Retour à l'accueil HelpDesk Cloud"
              className="focus-visible:ring-ring rounded-md transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:outline-none"
            >
              <Logo taille="lg" />
            </Link>
          </div>
          <div className="space-y-1">
            <CardTitle className="text-xl font-semibold">Connexion</CardTitle>
            <CardDescription className="text-muted-foreground text-sm">
              Accédez à votre espace de gestion des incidents
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pt-0">
          {/* Erreur globale */}
          {erreurGlobale && (
            <div
              role="alert"
              aria-live="polite"
              className="border-destructive/30 bg-destructive/10 text-destructive flex items-start gap-2 rounded-md border px-3 py-3 text-sm"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{erreurGlobale}</span>
            </div>
          )}

          <form
            id="form-connexion"
            onSubmit={handleSubmit(seConnecter)}
            noValidate
            className="space-y-4"
          >
            {/* Champ e-mail */}
            <div className="space-y-1.5">
              <Label htmlFor="email">Adresse e-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="nom@exemple.fr"
                autoComplete="username"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                disabled={isSubmitting}
                {...register("email")}
              />
              {errors.email && (
                <p id="email-error" role="alert" className="text-destructive text-xs">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Champ mot de passe */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="motDePasse">Mot de passe</Label>
                <Link
                  href="/mot-de-passe-oublie"
                  className="text-primary focus-visible:ring-ring rounded text-xs hover:underline focus-visible:ring-2 focus-visible:outline-none"
                >
                  Mot de passe oublié ?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="motDePasse"
                  type={motDePasseVisible ? "text" : "password"}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  aria-invalid={!!errors.motDePasse}
                  aria-describedby={errors.motDePasse ? "motdepasse-error" : undefined}
                  disabled={isSubmitting}
                  className="pr-10"
                  {...register("motDePasse")}
                />
                <button
                  type="button"
                  onClick={() => setMotDePasseVisible((v) => !v)}
                  className="text-muted-foreground hover:text-foreground absolute inset-y-0 right-0 flex items-center pr-3 transition-colors"
                  aria-label={
                    motDePasseVisible ? "Masquer le mot de passe" : "Afficher le mot de passe"
                  }
                >
                  {motDePasseVisible ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.motDePasse && (
                <p id="motdepasse-error" role="alert" className="text-destructive text-xs">
                  {errors.motDePasse.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                  Connexion en cours…
                </>
              ) : (
                "Se connecter"
              )}
            </Button>
          </form>

          {/* Encart démo */}
          {DEMO_MODE && (
            <div className="border-border bg-muted/50 space-y-2 rounded-md border p-3">
              <p className="text-muted-foreground text-xs font-medium">Comptes de démonstration</p>
              <div className="grid gap-1.5">
                {COMPTES_DEMO.map((compte) => (
                  <button
                    key={compte.email}
                    type="button"
                    onClick={() => void connexionRapide(compte.email, compte.motDePasse)}
                    disabled={isSubmitting}
                    className="focus-visible:ring-ring border-border bg-card hover:bg-muted flex w-full items-center justify-between rounded border px-3 py-2 text-left text-xs transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:opacity-50"
                  >
                    <div>
                      <span className="text-foreground font-medium">{compte.nom}</span>
                      <span className="text-muted-foreground ml-1.5">{compte.email}</span>
                    </div>
                    <span className="bg-primary/10 text-primary rounded px-1.5 py-0.5 text-[10px] font-medium">
                      {compte.role.charAt(0) + compte.role.slice(1).toLowerCase()}
                    </span>
                  </button>
                ))}
              </div>
              <p className="text-muted-foreground text-[10px]">
                Mot de passe : <code className="bg-muted rounded px-1 font-mono">demo1234</code>
              </p>
            </div>
          )}
        </CardContent>

        <CardFooter className="border-border/40 flex flex-col gap-2 border-t pt-4 text-center">
          <Link
            href="/"
            className="text-primary focus-visible:ring-ring rounded text-xs font-medium hover:underline focus-visible:ring-2 focus-visible:outline-none"
          >
            &larr; Retour à la page d&apos;accueil
          </Link>
          <p className="text-muted-foreground text-xs">
            HelpDesk Cloud &mdash; Support informatique interne
          </p>
        </CardFooter>
      </Card>
    </>
  );
}
