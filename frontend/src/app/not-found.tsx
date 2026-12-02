import Link from "next/link";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4 text-center">
      <div className="mb-6">
        <Logo taille="md" />
      </div>
      <div className="max-w-md space-y-4">
        <span className="font-mono text-5xl font-extrabold text-blue-600">404</span>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Page introuvable</h1>
        <p className="text-sm text-slate-600">
          La page que vous recherchez n&apos;existe pas ou a été déplacée vers une autre adresse.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button asChild className="gap-2">
            <Link href="/mes-tickets">
              <Home className="h-4 w-4" aria-hidden="true" />
              Accueil
            </Link>
          </Button>
          <Button variant="outline" asChild className="gap-2">
            <Link href="/connexion">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Connexion
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
