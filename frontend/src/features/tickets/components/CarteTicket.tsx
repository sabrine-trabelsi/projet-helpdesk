import Link from "next/link";
import type { TicketComplet } from "@/types";
import { BadgeEtat } from "@/components/BadgeEtat";
import { formatDate } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, Calendar, Tag } from "lucide-react";

const CATEGORIE_LABELS: Record<string, string> = {
  matériel: "Matériel",
  logiciel: "Logiciel",
  réseau: "Réseau",
  accès: "Accès",
  autre: "Autre",
};

interface CarteTicketProps {
  ticket: TicketComplet;
  href?: string;
}

export function CarteTicket({ ticket, href }: CarteTicketProps) {
  const lien = href ?? `/mes-tickets/${ticket.id}`;
  return (
    <Card className="transition-all focus-within:ring-2 focus-within:ring-blue-600 hover:border-blue-300 hover:shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-medium text-slate-500">#{ticket.id}</span>
            <BadgeEtat etat={ticket.etat} />
            <Badge variant="outline" className="gap-1 border-slate-200 text-xs text-slate-600">
              <Tag className="h-3 w-3" aria-hidden="true" />
              {CATEGORIE_LABELS[ticket.categorie] ?? ticket.categorie}
            </Badge>
          </div>
          <CardTitle className="line-clamp-1 text-base leading-tight font-semibold text-slate-900">
            <Link href={lien} className="hover:underline focus:outline-none">
              {ticket.titre}
            </Link>
          </CardTitle>
        </div>
        <Link
          href={lien}
          className="p-1 text-slate-400 hover:text-blue-600"
          aria-label={`Voir le détail du ticket #${ticket.id}`}
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </CardHeader>
      <CardContent>
        <p className="mb-3 line-clamp-2 text-sm text-slate-600">{ticket.description}</p>
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Créé le {formatDate(ticket.dateCreation)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
