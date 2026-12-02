/**
 * services/pieceJointeService.js
 * Logique métier pour les pièces jointes des tickets.
 * Stockage local dans /uploads (prêt pour migration S3).
 */

const path = require("path");
const fs = require("fs");
const PieceJointe = require("../models/PieceJointe");
const Ticket = require("../models/Ticket");
const AppError = require("../utils/AppError");

const UPLOADS_DIR = path.join(__dirname, "../../uploads");

// Créer le répertoire uploads s'il n'existe pas
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

/**
 * Récupère la liste des pièces jointes d'un ticket.
 * @param {string} ticketId
 * @param {{ id: string, role: string }} session
 * @returns {Promise<object[]>}
 */
async function getPiecesJointes(ticketId, session) {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw AppError.nonTrouve("Ticket introuvable.");

  // Contrôle d'accès
  if (
    session.role === "UTILISATEUR" &&
    ticket.utilisateur.toString() !== session.id
  ) {
    throw AppError.interdit("Accès refusé à ce ticket.");
  }

  const pieces = await PieceJointe.find({ ticket: ticketId }).sort({ dateDepot: -1 });
  return pieces.map((p) => p.toJSON());
}

const MAX_FICHIERS = 5;

/**
 * Enregistre une pièce jointe après upload.
 * @param {string} ticketId
 * @param {object} fichier - Objet fichier de multer
 * @param {{ id: string, role: string }} session
 * @returns {Promise<object>}
 */
async function ajouterPieceJointe(ticketId, fichier, session) {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) {
    if (fichier?.path && fs.existsSync(fichier.path)) fs.unlinkSync(fichier.path);
    throw AppError.nonTrouve("Ticket introuvable.");
  }

  if (
    session.role === "UTILISATEUR" &&
    ticket.utilisateur.toString() !== session.id
  ) {
    if (fichier?.path && fs.existsSync(fichier.path)) fs.unlinkSync(fichier.path);
    throw AppError.interdit("Vous ne pouvez pas ajouter de pièce jointe à ce ticket.");
  }

  if (ticket.etat === "CLOS") {
    if (fichier?.path && fs.existsSync(fichier.path)) fs.unlinkSync(fichier.path);
    throw AppError.mauvaise_requete(
      "Impossible d'ajouter une pièce jointe à un ticket clos."
    );
  }

  const nbExistant = await PieceJointe.countDocuments({ ticket: ticketId });
  if (nbExistant >= MAX_FICHIERS) {
    if (fichier?.path && fs.existsSync(fichier.path)) fs.unlinkSync(fichier.path);
    throw AppError.mauvaise_requete(`Maximum ${MAX_FICHIERS} pièces jointes par ticket.`);
  }

  const piece = new PieceJointe({
    ticket: ticketId,
    nomFichier: fichier.filename,
    nomOriginal: fichier.originalname,
    typeMime: fichier.mimetype,
    taille: fichier.size,
    cheminLocal: fichier.path,
    deposePar: session.id,
  });

  await piece.save();
  return piece.toJSON();
}

/**
 * Génère une URL locale signée (ou S3 en production) pour télécharger une pièce jointe.
 * @param {string} ticketId
 * @param {string} pieceJointeId
 * @param {{ id: string, role: string }} session
 * @returns {Promise<string>}
 */
async function getUrlSignee(ticketId, pieceJointeId, session) {
  const piece = await PieceJointe.findOne({ _id: pieceJointeId, ticket: ticketId });
  if (!piece) throw AppError.nonTrouve("Pièce jointe introuvable.");

  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw AppError.nonTrouve("Ticket introuvable.");
  if (
    session.role === "UTILISATEUR" &&
    ticket.utilisateur.toString() !== session.id
  ) {
    throw AppError.interdit("Accès refusé.");
  }

  // En développement : URL locale de téléchargement
  const baseUrl = process.env.BACKEND_URL ?? `http://localhost:${process.env.PORT ?? 5001}`;
  const url = `${baseUrl}/uploads/${piece.nomFichier}`;

  return url;
}

/**
 * Supprime une pièce jointe.
 * @param {string} ticketId
 * @param {string} pieceJointeId
 * @param {{ id: string, role: string }} session
 * @returns {Promise<void>}
 */
async function supprimerPieceJointe(ticketId, pieceJointeId, session) {
  const piece = await PieceJointe.findOne({ _id: pieceJointeId, ticket: ticketId });
  if (!piece) throw AppError.nonTrouve("Pièce jointe introuvable.");

  if (session.role !== "ADMINISTRATEUR") {
    throw AppError.interdit("Seul un administrateur peut supprimer une pièce jointe.");
  }

  // Supprimer le fichier physique
  if (piece.cheminLocal && fs.existsSync(piece.cheminLocal)) {
    fs.unlinkSync(piece.cheminLocal);
  }

  await piece.deleteOne();
}

module.exports = { getPiecesJointes, ajouterPieceJointe, getUrlSignee, supprimerPieceJointe };
