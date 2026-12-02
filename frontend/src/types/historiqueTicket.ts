import type { EtatTicket } from "./ticket";
import type { EntityId } from "./utilisateur";

export interface HistoriqueTicket {
  id: EntityId;
  ticketId: EntityId;
  dateAction: string; // ISO 8601
  ancienEtat: EtatTicket;
  nouvelEtat: EtatTicket;
  /** Commentaire libre laissé par le technicien lors du changement d'état. */
  commentaire: string | null;
  /** Auteur de l'action (nom affiché). */
  auteurNom: string;
}
