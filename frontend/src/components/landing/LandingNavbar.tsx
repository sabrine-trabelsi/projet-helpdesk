"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X, LayoutDashboard } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LIENS_NAV = [
  { href: "#fonctionnalites", label: "Fonctionnalités" },
  { href: "#workflow", label: "Workflow" },
  { href: "#espaces", label: "Espaces métiers" },
  { href: "#securite", label: "Sécurité" },
];

interface LandingNavbarProps {
  espaceHref: string | null;
}

export function LandingNavbar({ espaceHref }: LandingNavbarProps) {
  const [menuOuvert, setMenuOuvert] = useState(false);

  return (
    <header className="border-border/80 bg-card/90 sticky top-0 z-40 border-b backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            aria-label="Accueil HelpDesk Cloud"
            className="focus-visible:ring-ring rounded-md transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:outline-none"
          >
            <Logo taille="sm" />
          </Link>

          {/* Navigation desktop */}
          <nav aria-label="Navigation principale" className="hidden items-center gap-6 md:flex">
            {LIENS_NAV.map((lien) => (
              <a
                key={lien.href}
                href={lien.href}
                className="text-muted-foreground hover:text-foreground text-[13px] font-medium transition-colors"
              >
                {lien.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Actions desktop */}
        <div className="hidden items-center gap-2.5 md:flex">
          {espaceHref && (
            <Button asChild variant="outline" size="sm" className="h-9 gap-1.5 px-3.5 text-xs">
              <Link href={espaceHref}>
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                Mon espace
              </Link>
            </Button>
          )}
          <Button asChild size="sm" className="group h-9 gap-1.5 px-4 text-xs font-semibold">
            <Link href="/connexion">
              Se connecter
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </Button>
        </div>

        {/* Bouton menu mobile */}
        <button
          type="button"
          onClick={() => setMenuOuvert((v) => !v)}
          className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-md p-2 transition-colors md:hidden"
          aria-label={menuOuvert ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={menuOuvert}
        >
          {menuOuvert ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Menu mobile */}
      <div
        className={cn(
          "border-border bg-card overflow-hidden border-t transition-all duration-200 md:hidden",
          menuOuvert ? "max-h-96 opacity-100" : "max-h-0 border-t-0 opacity-0",
        )}
      >
        <nav aria-label="Navigation mobile" className="flex flex-col gap-1 px-4 py-4">
          {LIENS_NAV.map((lien) => (
            <a
              key={lien.href}
              href={lien.href}
              onClick={() => setMenuOuvert(false)}
              className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-md px-3 py-2 text-sm font-medium transition-colors"
            >
              {lien.label}
            </a>
          ))}
          <div className="border-border mt-2 flex flex-col gap-2 border-t pt-3">
            {espaceHref && (
              <Button asChild variant="outline" size="sm" className="w-full justify-center gap-1.5">
                <Link href={espaceHref} onClick={() => setMenuOuvert(false)}>
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Accéder à mon espace
                </Link>
              </Button>
            )}
            <Button asChild size="sm" className="w-full justify-center gap-1.5">
              <Link href="/connexion" onClick={() => setMenuOuvert(false)}>
                Se connecter
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}
