import type { EntityId } from "./utilisateur";

export type EtatTicket = "OUVERT" | "EN_COURS" | "RESOLU" | "CLOS";

export type CategorieTicket = "matériel" | "logiciel" | "réseau" | "accès" | "autre";

export interface Ticket {
  id: EntityId;
  titre: string;
  description: string;
  etat: EtatTicket;
  dateCreation: string; // ISO 8601
  dateMiseAJour: string; // ISO 8601
  /** Identifiant de l'utilisateur déclarant. */
  utilisateurId: EntityId;
  utilisateurNom?: string;
  /** Identifiant du technicien assigné, null si non assigné. */
  technicienId: EntityId | null;
  technicienNom?: string | null;
}

export interface TicketComplet extends Ticket {
  categorie: CategorieTicket;
}
