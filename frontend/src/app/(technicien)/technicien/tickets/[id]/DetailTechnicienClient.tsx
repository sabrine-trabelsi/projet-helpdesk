"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DetailTicket } from "@/features/tickets/components/DetailTicket";
import { useTicket } from "@/features/tickets/hooks/useTickets";
import { usePrendreEnCharge } from "@/features/tickets/hooks/usePrendreEnCharge";
import { useChangerEtat } from "@/features/tickets/hooks/useChangerEtat";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Wrench, CheckCircle, Archive } from "lucide-react";
import type { EntityId, EtatTicket, RoleUtilisateur } from "@/types";

const ETAT_LABELS: Partial<Record<EtatTicket, string>> = {
  EN_COURS: "Marquer En cours",
  RESOLU: "Marquer Résolu",
  CLOS: "Clore le ticket",
};

const ETAT_ICONS: Partial<Record<EtatTicket, React.ReactNode>> = {
  EN_COURS: <Wrench className="h-4 w-4" aria-hidden="true" />,
  RESOLU: <CheckCircle className="h-4 w-4" aria-hidden="true" />,
  CLOS: <Archive className="h-4 w-4" aria-hidden="true" />,
};

const TRANSITIONS: Record<EtatTicket, EtatTicket[]> = {
  OUVERT: ["EN_COURS"],
  EN_COURS: ["RESOLU"],
  RESOLU: ["CLOS"],
  CLOS: [],
};

function PanneauActions({
  ticketId,
  etatActuel,
  technicienId,
  technicienNom,
}: {
  ticketId: EntityId;
  etatActuel: EtatTicket;
  technicienId: EntityId;
  technicienNom: string;
}) {
  const router = useRouter();
  const prendreEnCharge = usePrendreEnCharge(technicienId, technicienNom);
  const changerEtat = useChangerEtat(ticketId, technicienNom);
  const [commentaire, setCommentaire] = useState("");
  const [erreur, setErreur] = useState("");

  const transitions = TRANSITIONS[etatActuel] ?? [];

  if (etatActuel === "OUVERT") {
    return (
      <div className="space-y-3">
        <p className="text-sm text-slate-600">Ce ticket est en attente de prise en charge.</p>
        <Button
          onClick={() => {
            prendreEnCharge.mutate(ticketId, {
              onSuccess: () => router.refresh(),
            });
          }}
          disabled={prendreEnCharge.isPending}
          className="gap-2"
        >
          {prendreEnCharge.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Wrench className="h-4 w-4" aria-hidden="true" />
          )}
          Prendre en charge
        </Button>
        {prendreEnCharge.isError && (
          <p role="alert" className="text-sm text-red-600">
            {prendreEnCharge.error instanceof Error
              ? prendreEnCharge.error.message
              : "Erreur lors de la prise en charge."}
          </p>
        )}
      </div>
    );
  }

  if (transitions.length === 0) {
    return (
      <p className="text-sm text-slate-500 italic">
        Ce ticket est clôturé et ne peut plus être modifié.
      </p>
    );
  }

  const handleChangerEtat = (nouvelEtat: EtatTicket) => {
    if (!commentaire.trim()) {
      setErreur("Un commentaire est requis pour changer l'état.");
      return;
    }
    setErreur("");
    changerEtat.mutate(
      { nouvelEtat, commentaire },
      {
        onSuccess: () => {
          setCommentaire("");
          router.refresh();
        },
      },
    );
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="commentaire-etat" className="font-semibold text-slate-700">
          Commentaire{" "}
          <span className="text-red-500" aria-hidden="true">
            *
          </span>
        </Label>
        <Textarea
          id="commentaire-etat"
          rows={3}
          placeholder="Décrivez l'action effectuée ou la raison du changement d'état..."
          value={commentaire}
          onChange={(e) => setCommentaire(e.target.value)}
          aria-invalid={!!erreur}
          aria-describedby={erreur ? "commentaire-etat-error" : undefined}
          className="resize-none"
          disabled={changerEtat.isPending}
        />
        {erreur && (
          <p id="commentaire-etat-error" role="alert" className="text-xs font-medium text-red-600">
            {erreur}
          </p>
        )}
        {changerEtat.isError && (
          <p role="alert" className="text-xs font-medium text-red-600">
            {changerEtat.error instanceof Error
              ? changerEtat.error.message
              : "Erreur lors du changement d'état."}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        {transitions.map((etat) => (
          <Button
            key={etat}
            onClick={() => handleChangerEtat(etat)}
            disabled={changerEtat.isPending}
            className="gap-2"
            variant={etat === "CLOS" ? "outline" : "default"}
          >
            {changerEtat.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              ETAT_ICONS[etat]
            )}
            {ETAT_LABELS[etat] ?? etat}
          </Button>
        ))}
      </div>
    </div>
  );
}

export function DetailTechnicienClient({
  ticketId,
  technicienId,
  technicienNom,
  role,
}: {
  ticketId: EntityId;
  technicienId: EntityId;
  technicienNom: string;
  role: RoleUtilisateur;
}) {
  const { data: ticket } = useTicket(ticketId);

  const actionsPanel = ticket ? (
    <PanneauActions
      ticketId={ticketId}
      etatActuel={ticket.etat}
      technicienId={technicienId}
      technicienNom={technicienNom}
    />
  ) : null;

  return (
    <DetailTicket
      id={ticketId}
      actionsPanel={actionsPanel}
      retourHref="/technicien/tickets"
      role={role}
    />
  );
}
