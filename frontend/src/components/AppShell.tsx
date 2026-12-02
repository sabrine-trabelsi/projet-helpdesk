/**
 * AppShell — Layout avec sidebar fixe (desktop) / menu hamburger (mobile).
 * Utilisé par les trois espaces : utilisateur, technicien, administrateur.
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Ticket, PlusCircle, LayoutDashboard, Wrench, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/Logo";
import { BoutonDeconnexion } from "@/components/BoutonDeconnexion";

export type IconKey = "ticket" | "plus" | "dashboard" | "wrench" | "users";

const ICON_MAP: Record<
  IconKey,
  React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>
> = {
  ticket: Ticket,
  plus: PlusCircle,
  dashboard: LayoutDashboard,
  wrench: Wrench,
  users: Users,
};

export interface NavItem {
  href: string;
  label: string;
  iconName: IconKey;
  badge?: string | number;
}

interface AppShellProps {
  children: React.ReactNode;
  nav: NavItem[];
  utilisateurNom: string;
  roleLabel: string;
}

export function AppShell({ children, nav, utilisateurNom, roleLabel }: AppShellProps) {
  const pathname = usePathname();
  const [menuOuvert, setMenuOuvert] = useState(false);

  return (
    <div className="app-shell">
      {/* Lien d'évitement WCAG */}
      <a href="#main-content" className="skip-link">
        Aller au contenu principal
      </a>

      {/* ── Sidebar desktop ── */}
      <aside className="app-sidebar hidden md:flex" aria-label="Navigation principale">
        {/* Logo */}
        <div className="border-border flex h-14 shrink-0 items-center border-b px-4">
          <Link href={nav[0]?.href ?? "/"} aria-label="Accueil HelpDesk Cloud">
            <Logo taille="sm" />
          </Link>
        </div>

        {/* Liens nav */}
        <nav className="flex flex-1 flex-col gap-0.5 px-2 py-3">
          {nav.map((item) => {
            const actif = pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = ICON_MAP[item.iconName];
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  actif
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
                aria-current={actif ? "page" : undefined}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="flex-1">{item.label}</span>
                {item.badge !== undefined && item.badge !== 0 && (
                  <span className="bg-primary/15 text-primary ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bas sidebar : utilisateur + déconnexion */}
        <div className="border-border shrink-0 border-t px-3 py-3">
          <div className="mb-2 flex items-center gap-2 px-1">
            <div className="bg-primary/15 text-primary flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
              {utilisateurNom.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-foreground truncate text-xs font-semibold">{utilisateurNom}</p>
              <p className="text-muted-foreground text-[10px]">{roleLabel}</p>
            </div>
          </div>
          <BoutonDeconnexion variante="sidebar" />
        </div>
      </aside>

      {/* ── Header mobile ── */}
      <div className="md:hidden">
        <header className="border-border bg-card fixed top-0 right-0 left-0 z-40 flex h-14 items-center justify-between border-b px-4">
          <Link href={nav[0]?.href ?? "/"} aria-label="Accueil HelpDesk Cloud">
            <Logo taille="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOuvert((v) => !v)}
            className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-md p-1.5"
            aria-label={menuOuvert ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOuvert}
          >
            {menuOuvert ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {/* Overlay menu mobile */}
        {menuOuvert && (
          <div
            className="fixed inset-0 z-30 bg-black/40"
            aria-hidden="true"
            onClick={() => setMenuOuvert(false)}
          />
        )}

        {/* Panneau menu mobile */}
        <nav
          className={cn(
            "border-border bg-card fixed top-14 bottom-0 left-0 z-40 w-64 border-r transition-transform md:hidden",
            menuOuvert ? "translate-x-0" : "-translate-x-full",
          )}
          aria-label="Navigation mobile"
        >
          <div className="flex flex-col gap-0.5 px-2 py-3">
            {nav.map((item) => {
              const actif = pathname === item.href || pathname.startsWith(item.href + "/");
              const Icon = ICON_MAP[item.iconName];
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOuvert(false)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                    actif
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                  aria-current={actif ? "page" : undefined}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="border-border border-t px-3 py-3">
            <div className="text-muted-foreground mb-2 px-1 text-xs">
              {utilisateurNom} · {roleLabel}
            </div>
            <BoutonDeconnexion variante="sidebar" />
          </div>
        </nav>
      </div>

      {/* ── Contenu principal ── */}
      <div className="app-main flex flex-col">
        <main id="main-content" className="mt-14 flex-1 px-6 py-6 md:mt-0 md:px-8 md:py-7">
          {children}
        </main>
      </div>
    </div>
  );
}
