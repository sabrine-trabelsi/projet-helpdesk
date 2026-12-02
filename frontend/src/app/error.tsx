"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw, Home } from "lucide-react";
import { Logo } from "@/components/Logo";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log minimal sans fuite de données sensibles
    console.error("Erreur d'application capturée:", error.message);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4 text-center">
      <div className="mb-6">
        <Logo taille="md" />
      </div>
      <div className="max-w-md space-y-4">
        <div className="flex justify-center text-red-600">
          <AlertCircle className="h-12 w-12" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Une erreur inattendue est survenue
        </h1>
        <p className="text-sm text-slate-600">
          Un dysfonctionnement temporaire s&apos;est produit. Vous pouvez retenter l&apos;opération
          ou revenir à l&apos;accueil.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button onClick={() => reset()} className="gap-2">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Réessayer
          </Button>
          <Button variant="outline" asChild className="gap-2">
            <Link href="/mes-tickets">
              <Home className="h-4 w-4" aria-hidden="true" />
              Accueil
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
