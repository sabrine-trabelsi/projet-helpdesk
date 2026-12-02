import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background flex min-h-screen flex-col">
      {/* Lien d'évitement WCAG */}
      <a href="#main-content" className="skip-link">
        Aller au contenu principal
      </a>

      <header className="border-border/70 bg-card/80 border-b backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            aria-label="Accueil HelpDesk Cloud"
            className="focus-visible:ring-ring rounded-md transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:outline-none"
          >
            <Logo taille="sm" />
          </Link>
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs font-medium transition-colors sm:text-sm"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Retour à l&apos;accueil
          </Link>
        </div>
      </header>

      <main
        id="main-content"
        className="flex flex-1 flex-col items-center justify-center px-4 py-8"
      >
        <div className="w-full max-w-sm space-y-6">{children}</div>
      </main>

      <footer className="text-muted-foreground py-4 text-center text-xs">
        &copy; {new Date().getFullYear()} HelpDesk Cloud &mdash; Tous droits réservés
      </footer>
    </div>
  );
}
