/**
 * Composant Logo — HelpDesk Cloud
 * SVG inline pour éviter toute dépendance externe.
 * Accent : violet #5B21B6 (hsl 263 70% 42%)
 */

import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  taille?: "sm" | "md" | "lg";
  variante?: "complet" | "icone";
}

const taillesIcone = { sm: 24, md: 32, lg: 40 };
const taillesTexte = { sm: "text-base", md: "text-xl", lg: "text-2xl" };

export function Logo({ className, taille = "md", variante = "complet" }: LogoProps) {
  const px = taillesIcone[taille];

  return (
    <div className={cn("flex items-center gap-2 font-semibold", className)}>
      {/* Icône SVG HelpDesk — accent violet */}
      <svg
        width={px}
        height={px}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        role="img"
      >
        {/* Fond circulaire violet */}
        <circle cx="20" cy="20" r="20" fill="hsl(263 70% 42%)" />
        {/* Ticket stylisé */}
        <rect x="10" y="13" width="20" height="14" rx="2.5" fill="white" fillOpacity="0.95" />
        <line x1="10" y1="19" x2="30" y2="19" stroke="hsl(263 70% 42%)" strokeWidth="1.5" />
        {/* Encoches ticket */}
        <circle cx="10" cy="22" r="2.5" fill="hsl(263 70% 42%)" />
        <circle cx="30" cy="22" r="2.5" fill="hsl(263 70% 42%)" />
        {/* Lignes de texte */}
        <rect
          x="13.5"
          y="21.5"
          width="8"
          height="1.5"
          rx="0.75"
          fill="hsl(263 70% 42%)"
          fillOpacity="0.6"
        />
        <rect
          x="13.5"
          y="24"
          width="5"
          height="1.5"
          rx="0.75"
          fill="hsl(263 70% 42%)"
          fillOpacity="0.4"
        />
        {/* Point d'exclamation statut */}
        <circle cx="27" cy="15.5" r="3.5" fill="hsl(0 72% 51%)" />
        <rect x="26.4" y="13.8" width="1.2" height="2.2" rx="0.4" fill="white" />
        <circle cx="27" cy="17" r="0.5" fill="white" />
      </svg>

      {variante === "complet" && (
        <span className={cn(taillesTexte[taille], "text-foreground tracking-tight")}>
          HelpDesk <span className="text-primary">Cloud</span>
        </span>
      )}
    </div>
  );
}
