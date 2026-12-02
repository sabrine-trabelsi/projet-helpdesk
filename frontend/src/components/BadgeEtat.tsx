import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { EtatTicket } from "@/types";
import { Clock, Wrench, CheckCircle2, Archive } from "lucide-react";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors whitespace-nowrap",
  {
    variants: {
      etat: {
        OUVERT: "border-blue-200 bg-blue-50 text-blue-700",
        EN_COURS: "border-amber-200 bg-amber-50 text-amber-700",
        RESOLU: "border-green-200 bg-green-50 text-green-700",
        CLOS: "border-slate-200 bg-slate-100 text-slate-500",
      },
    },
  },
);

const ICONS: Record<EtatTicket, typeof Clock> = {
  OUVERT: Clock,
  EN_COURS: Wrench,
  RESOLU: CheckCircle2,
  CLOS: Archive,
};

const LIBELLES: Record<EtatTicket, string> = {
  OUVERT: "Ouvert",
  EN_COURS: "En cours",
  RESOLU: "Résolu",
  CLOS: "Clos",
};

interface BadgeEtatProps extends VariantProps<typeof badgeVariants> {
  etat: EtatTicket;
  className?: string;
  avecIcone?: boolean;
}

export function BadgeEtat({ etat, className, avecIcone = true }: BadgeEtatProps) {
  const Icone = ICONS[etat];
  const libelle = LIBELLES[etat];

  return (
    <span className={cn(badgeVariants({ etat }), className)} aria-label={`État : ${libelle}`}>
      {avecIcone && <Icone className="h-3 w-3" aria-hidden="true" />}
      {libelle}
    </span>
  );
}
