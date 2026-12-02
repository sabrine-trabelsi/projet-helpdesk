/**
 * Couche d'accès aux données — tickets.
 * Selon NEXT_PUBLIC_USE_MOCKS, retourne le magasin en mémoire ou appelle l'API Express.
 * Aucun composant ne doit importer store ou fetch directement.
 */

import type {
  Ticket,
  TicketComplet,
  HistoriqueTicket,
  PieceJointe,
  EntityId,
  StatsAdmin,
  EtatTicket,
} from "@/types";
import { apiClient } from "@/lib/apiClient";
import { store } from "@/mocks/store";
import type { DeclarationTicketValues, ChangementEtatValues } from "./schemas";

const USE_MOCKS = process.env["NEXT_PUBLIC_USE_MOCKS"] === "true";

function latence(min = 300, max = 600): Promise<void> {
  const ms = min + Math.random() * (max - min);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ─── Tickets ─────────────────────────────────────────────────────────────────

export async function getTickets(utilisateurId: EntityId): Promise<TicketComplet[]> {
  if (USE_MOCKS) {
    await latence();
    return store.getTicketsByUtilisateur(utilisateurId);
  }
  return apiClient<TicketComplet[]>(`/api/tickets?utilisateurId=${utilisateurId}`);
}

export async function getAllTickets(): Promise<TicketComplet[]> {
  if (USE_MOCKS) {
    await latence();
    return store.getTickets();
  }
  return apiClient<TicketComplet[]>("/api/tickets");
}

export async function getTicket(id: EntityId): Promise<TicketComplet> {
  if (USE_MOCKS) {
    await latence(200, 400);
    const ticket = store.getTicket(id);
    if (!ticket) throw new Error(`Ticket #${id} introuvable.`);
    return ticket;
  }
  return apiClient<TicketComplet>(`/api/tickets/${id}`);
}

export async function createTicket(
  data: DeclarationTicketValues,
  utilisateurId: EntityId,
): Promise<Ticket> {
  if (USE_MOCKS) {
    await latence(400, 800);
    return store.createTicket({ ...data, utilisateurId });
  }
  return apiClient<Ticket>("/api/tickets", { method: "POST", body: data });
}

export async function updateTicket(
  ticketId: EntityId,
  data: Partial<DeclarationTicketValues>,
): Promise<TicketComplet> {
  if (USE_MOCKS) {
    await latence(200, 400);
    const ticket = store.getTicket(ticketId);
    if (!ticket) throw new Error("Ticket introuvable.");
    Object.assign(ticket, data, { dateMiseAJour: new Date().toISOString() });
    return ticket;
  }
  return apiClient<TicketComplet>(`/api/tickets/${ticketId}`, {
    method: "PATCH",
    body: data,
  });
}

export async function deleteTicket(ticketId: EntityId): Promise<void> {
  if (USE_MOCKS) {
    await latence(200, 400);
    return;
  }
  await apiClient<void>(`/api/tickets/${ticketId}`, { method: "DELETE" });
}

export async function prendreEnChargeTicket(
  ticketId: EntityId,
  technicienId: EntityId,
  technicienNom: string,
): Promise<Ticket> {
  if (USE_MOCKS) {
    await latence(300, 600);
    const ticket = store.prendreEnCharge(ticketId, technicienId, technicienNom);
    if (!ticket) throw new Error("Impossible de prendre en charge ce ticket.");
    return ticket;
  }
  return apiClient<Ticket>(`/api/tickets/${ticketId}/prendre-en-charge`, { method: "POST" });
}

export async function changerEtatTicket(
  ticketId: EntityId,
  data: ChangementEtatValues,
  auteurNom: string,
): Promise<Ticket> {
  if (USE_MOCKS) {
    await latence(300, 600);
    const ticket = store.changerEtat(
      ticketId,
      data.nouvelEtat as EtatTicket,
      data.commentaire,
      auteurNom,
    );
    if (!ticket) throw new Error("Transition d'état non autorisée.");
    return ticket;
  }
  return apiClient<Ticket>(`/api/tickets/${ticketId}/etat`, {
    method: "PATCH",
    body: data,
  });
}

// ─── Statistiques ────────────────────────────────────────────────────────────

export async function getStats(): Promise<StatsAdmin> {
  if (USE_MOCKS) {
    await latence(200, 300);
    return store.getStats();
  }
  return apiClient<StatsAdmin>("/api/tickets/stats");
}

export async function getStatsPubliques(): Promise<Record<EtatTicket, number>> {
  if (USE_MOCKS) {
    return store.getStats().parEtat;
  }
  return apiClient<Record<EtatTicket, number>>("/api/tickets/stats-publiques");
}

// ─── Historique ───────────────────────────────────────────────────────────────

export async function getHistoriqueTicket(ticketId: EntityId): Promise<HistoriqueTicket[]> {
  if (USE_MOCKS) {
    await latence(200, 400);
    return store.getHistorique(ticketId);
  }
  return apiClient<HistoriqueTicket[]>(`/api/tickets/${ticketId}/historique`);
}

// ─── Pièces jointes ──────────────────────────────────────────────────────────

export async function getPiecesJointes(ticketId: EntityId): Promise<PieceJointe[]> {
  if (USE_MOCKS) {
    await latence(200, 400);
    return store.getPiecesJointes(ticketId);
  }
  return apiClient<PieceJointe[]>(`/api/tickets/${ticketId}/pieces-jointes`);
}

export async function ajouterPieceJointeApi(
  ticketId: EntityId,
  fichier: File,
): Promise<PieceJointe> {
  if (USE_MOCKS) {
    await latence(100, 200);
    return store.ajouterPieceJointe(ticketId, {
      nomFichier: fichier.name,
      typeMime: fichier.type,
      taille: fichier.size,
    });
  }
  const formData = new FormData();
  formData.append("fichier", fichier);
  return apiClient<PieceJointe>(`/api/tickets/${ticketId}/pieces-jointes`, {
    method: "POST",
    body: formData,
  });
}

export async function getUrlSigneePieceJointe(
  ticketId: EntityId,
  pieceJointeId: EntityId,
): Promise<string> {
  if (USE_MOCKS) {
    await latence(100, 200);
    return `https://mock-s3.example.com/tickets/${ticketId}/pieces-jointes/${pieceJointeId}?X-Amz-Expires=300`;
  }
  const { url } = await apiClient<{ url: string }>(
    `/api/tickets/${ticketId}/pieces-jointes/${pieceJointeId}/url`,
  );
  return url;
}

export async function supprimerPieceJointeApi(
  ticketId: EntityId,
  pieceJointeId: EntityId,
): Promise<void> {
  if (USE_MOCKS) {
    await latence(100, 200);
    return;
  }
  await apiClient<void>(`/api/tickets/${ticketId}/pieces-jointes/${pieceJointeId}`, {
    method: "DELETE",
  });
}
