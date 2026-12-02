/**
 * controllers/ticketController.js
 * Contrôleurs pour toutes les routes /api/tickets/*.
 * Délègue la logique métier à ticketService et pieceJointeService.
 */

const ticketService = require("../services/ticketService");
const pieceJointeService = require("../services/pieceJointeService");

/**
 * GET /api/tickets
 * - Admin : tous les tickets (filtrable par ?utilisateurId=…)
 * - Technicien : tickets OUVERTS + tickets qui lui sont assignés
 * - Utilisateur : ses propres tickets
 */
async function getTickets(req, res) {
  const tickets = await ticketService.getTickets(req.session, {
    utilisateurId: req.query.utilisateurId,
  });
  res.status(200).json(tickets);
}

/**
 * GET /api/tickets/:id
 */
async function getTicket(req, res) {
  const ticket = await ticketService.getTicket(req.params.id, req.session);
  res.status(200).json(ticket);
}

/**
 * POST /api/tickets
 * Body : { titre, description, categorie }
 */
async function creerTicket(req, res) {
  const ticket = await ticketService.creerTicket(req.body, req.session.id);
  res.status(201).json(ticket);
}

/**
 * PATCH /api/tickets/:id
 * Body : { titre?, description?, categorie? }
 */
async function modifierTicket(req, res) {
  const ticket = await ticketService.modifierTicket(req.params.id, req.body, req.session);
  res.status(200).json(ticket);
}

/**
 * DELETE /api/tickets/:id
 */
async function supprimerTicket(req, res) {
  await ticketService.supprimerTicket(req.params.id, req.session);
  res.status(204).send();
}

/**
 * POST /api/tickets/:id/prendre-en-charge
 * Réservé aux techniciens et administrateurs.
 */
async function prendreEnCharge(req, res) {
  const ticket = await ticketService.prendreEnChargeTicket(req.params.id, req.session);
  res.status(200).json(ticket);
}

/**
 * PATCH /api/tickets/:id/etat
 * Body : { nouvelEtat, commentaire }
 * Réservé aux techniciens et administrateurs.
 */
async function changerEtat(req, res) {
  const ticket = await ticketService.changerEtatTicket(req.params.id, req.body, req.session);
  res.status(200).json(ticket);
}

/**
 * GET /api/tickets/:id/historique
 */
async function getHistorique(req, res) {
  const historique = await ticketService.getHistoriqueTicket(req.params.id, req.session);
  res.status(200).json(historique);
}

// ─── Pièces jointes ───────────────────────────────────────────────────────────

/**
 * GET /api/tickets/:id/pieces-jointes
 */
async function getPiecesJointes(req, res) {
  const pieces = await pieceJointeService.getPiecesJointes(req.params.id, req.session);
  res.status(200).json(pieces);
}

/**
 * POST /api/tickets/:id/pieces-jointes
 * multipart/form-data, champ "fichier"
 */
async function ajouterPieceJointe(req, res) {
  if (!req.file) {
    return res.status(400).json({ succes: false, message: "Aucun fichier reçu." });
  }
  const piece = await pieceJointeService.ajouterPieceJointe(
    req.params.id,
    req.file,
    req.session
  );
  res.status(201).json(piece);
}

/**
 * GET /api/tickets/:id/pieces-jointes/:pieceId/url
 * Retourne l'URL de téléchargement de la pièce jointe.
 */
async function getUrlSignee(req, res) {
  const url = await pieceJointeService.getUrlSignee(
    req.params.id,
    req.params.pieceId,
    req.session
  );
  res.status(200).json({ url });
}

/**
 * DELETE /api/tickets/:id/pieces-jointes/:pieceId
 * Réservé aux administrateurs.
 */
async function supprimerPieceJointe(req, res) {
  await pieceJointeService.supprimerPieceJointe(
    req.params.id,
    req.params.pieceId,
    req.session
  );
  res.status(204).send();
}

// ─── Statistiques (admin) ─────────────────────────────────────────────────────

/**
 * GET /api/tickets/stats
 */
async function getStats(req, res) {
  const stats = await ticketService.getStats();
  res.status(200).json(stats);
}

/**
 * GET /api/tickets/stats-publiques
 */
async function getStatsPubliques(req, res) {
  const stats = await ticketService.getStatsPubliques();
  res.status(200).json(stats);
}

module.exports = {
  getTickets,
  getTicket,
  creerTicket,
  modifierTicket,
  supprimerTicket,
  prendreEnCharge,
  changerEtat,
  getHistorique,
  getPiecesJointes,
  ajouterPieceJointe,
  getUrlSignee,
  supprimerPieceJointe,
  getStats,
  getStatsPubliques,
};
