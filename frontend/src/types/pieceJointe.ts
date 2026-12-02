import type { EntityId } from "./utilisateur";

export interface PieceJointe {
  id: EntityId;
  nomFichier: string;
  typeMime: string;
  /** Taille en octets. */
  taille: number;
  /**
   * URL signée S3 fournie par le backend via GET /tickets/:ticketId/pieces-jointes/:id/url
   * Jamais stockée en dur ; toujours obtenue fraîche depuis l'API.
   */
  urlSignee?: string;
}
