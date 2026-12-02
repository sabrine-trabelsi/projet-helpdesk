/**
 * services/ticketService.js
 * Logique métier pour la gestion des tickets d'incident.
 *
 * Règles métier clés :
 *  - Seul l'utilisateur déclarant peut créer un ticket.
 *  - Seul un technicien peut prendre en charge un ticket OUVERT.
 *  - Les transitions d'état suivent : OUVERT → EN_COURS → RESOLU → CLOS.
 *  - Chaque changement d'état génère une entrée dans l'historique.
 *  - L'administrateur peut voir tous les tickets.
 *  - Le technicien ne voit que les tickets qui lui sont assignés (+ les OUVERTS).
 *  - L'utilisateur ne voit que ses propres tickets.
 */

const fs = require("fs");
const Ticket = require("../models/Ticket");
const HistoriqueTicket = require("../models/HistoriqueTicket");
const PieceJointe = require("../models/PieceJointe");
const Utilisateur = require("../models/Utilisateur");
const AppError = require("../utils/AppError");

/**
 * Récupère la liste des tickets selon le rôle de l'appelant.
 * @param {{ id: string, role: string }} session
 * @param {{ utilisateurId?: string }} filtres - Filtres optionnels
 * @returns {Promise<object[]>}
 */
async function getTickets(session, filtres = {}) {
  let query = {};

  if (session.role === "UTILISATEUR") {
    // Un utilisateur ne voit que ses propres tickets
    query.utilisateur = session.id;
  } else if (session.role === "TECHNICIEN") {
    // Un technicien voit tous les tickets OUVERTS + les siens
    query.$or = [{ technicien: session.id }, { etat: "OUVERT" }];
  }
  // ADMINISTRATEUR : aucune restriction

  // Filtre supplémentaire par utilisateur (pour admin)
  if (filtres.utilisateurId && session.role === "ADMINISTRATEUR") {
    query.utilisateur = filtres.utilisateurId;
  }

  const tickets = await Ticket.find(query)
    .populate("utilisateur", "nom email")
    .populate("technicien", "nom email")
    .sort({ dateCreation: -1 });

  return tickets.map((t) => t.toJSON());
}

/**
 * Récupère un ticket par son ID, avec contrôle d'accès.
 * @param {string} id
 * @param {{ id: string, role: string }} session
 * @returns {Promise<object>}
 */
async function getTicket(id, session) {
  const ticket = await Ticket.findById(id)
    .populate("utilisateur", "nom email")
    .populate("technicien", "nom email");

  if (!ticket) throw AppError.nonTrouve(`Ticket #${id} introuvable.`);

  // Contrôle d'accès
  if (
    session.role === "UTILISATEUR" &&
    ticket.utilisateur._id.toString() !== session.id
  ) {
    throw AppError.interdit("Vous n'avez pas accès à ce ticket.");
  }

  return ticket.toJSON();
}

/**
 * Crée un nouveau ticket (état initial : OUVERT).
 * @param {{ titre: string, description: string, categorie: string }} data
 * @param {string} utilisateurId - ID de l'utilisateur déclarant
 * @returns {Promise<object>}
 */
async function creerTicket(data, utilisateurId) {
  const { titre, description, categorie } = data;

  const ticket = new Ticket({
    titre,
    description,
    categorie,
    utilisateur: utilisateurId,
    etat: "OUVERT",
  });

  await ticket.save();

  await ticket.populate("utilisateur", "nom email");
  return ticket.toJSON();
}

/**
 * Prend en charge un ticket OUVERT (passage à EN_COURS).
 * Réservé aux techniciens et administrateurs.
 * @param {string} ticketId
 * @param {{ id: string, nom: string, role: string }} session
 * @returns {Promise<object>}
 */
async function prendreEnChargeTicket(ticketId, session) {
  if (session.role === "UTILISATEUR") {
    throw AppError.interdit("Seul un technicien peut prendre en charge un ticket.");
  }

  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw AppError.nonTrouve("Ticket introuvable.");

  if (ticket.etat !== "OUVERT") {
    throw AppError.mauvaise_requete(
      `Ce ticket est déjà en état "${ticket.etat}". Seuls les tickets OUVERTS peuvent être pris en charge.`
    );
  }

  const ancienEtat = ticket.etat;
  ticket.etat = "EN_COURS";
  ticket.technicien = session.id;
  await ticket.save();

  // Enregistrement dans l'historique
  await HistoriqueTicket.create({
    ticket: ticket._id,
    ancienEtat,
    nouvelEtat: "EN_COURS",
    commentaire: "Ticket pris en charge.",
    auteur: session.id,
    auteurNom: session.nom,
    dateAction: new Date(),
  });

  await ticket.populate("utilisateur", "nom email");
  await ticket.populate("technicien", "nom email");
  return ticket.toJSON();
}

/**
 * Change l'état d'un ticket selon les transitions autorisées.
 * @param {string} ticketId
 * @param {{ nouvelEtat: string, commentaire: string }} data
 * @param {{ id: string, nom: string, role: string }} session
 * @returns {Promise<object>}
 */
async function changerEtatTicket(ticketId, data, session) {
  const { nouvelEtat, commentaire } = data;

  if (session.role === "UTILISATEUR") {
    throw AppError.interdit("Seul un technicien peut modifier l'état d'un ticket.");
  }

  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw AppError.nonTrouve("Ticket introuvable.");

  if (
    session.role === "TECHNICIEN" &&
    ticket.technicien &&
    ticket.technicien.toString() !== session.id
  ) {
    throw AppError.interdit("Vous ne pouvez modifier que les tickets qui vous sont assignés.");
  }

  const transitionsAutorisees = Ticket.TRANSITIONS_AUTORISEES[ticket.etat] || [];
  if (!transitionsAutorisees.includes(nouvelEtat)) {
    throw AppError.mauvaise_requete(
      `Transition d'état non autorisée : "${ticket.etat}" → "${nouvelEtat}". ` +
        `Transitions possibles : ${transitionsAutorisees.join(", ") || "aucune"}.`
    );
  }

  const ancienEtat = ticket.etat;
  ticket.etat = nouvelEtat;
  await ticket.save();

  // Enregistrement dans l'historique
  await HistoriqueTicket.create({
    ticket: ticket._id,
    ancienEtat,
    nouvelEtat,
    commentaire: commentaire || null,
    auteur: session.id,
    auteurNom: session.nom,
    dateAction: new Date(),
  });

  await ticket.populate("utilisateur", "nom email");
  await ticket.populate("technicien", "nom email");
  return ticket.toJSON();
}

/**
 * Récupère l'historique complet d'un ticket (chronologique).
 * @param {string} ticketId
 * @param {{ id: string, role: string }} session
 * @returns {Promise<object[]>}
 */
async function getHistoriqueTicket(ticketId, session) {
  // Vérification d'accès au ticket
  await getTicket(ticketId, session);

  const historique = await HistoriqueTicket.find({ ticket: ticketId }).sort({ dateAction: 1 });
  return historique.map((h) => h.toJSON());
}

/**
 * Statistiques pour le tableau de bord administrateur.
 * @returns {Promise<object>}
 */
async function getStats() {
  const [parEtat, techniciens] = await Promise.all([
    // Comptage par état
    Ticket.aggregate([{ $group: { _id: "$etat", count: { $sum: 1 } } }]),
    // Liste des techniciens avec leurs tickets
    Utilisateur.find({ role: "TECHNICIEN" }, "_id nom email"),
  ]);

  const parEtatMap = { OUVERT: 0, EN_COURS: 0, RESOLU: 0, CLOS: 0 };
  for (const { _id, count } of parEtat) {
    parEtatMap[_id] = count;
  }

  // Tickets en cours par technicien
  const parTechnicienRaw = await Ticket.aggregate([
    { $match: { technicien: { $in: techniciens.map((t) => t._id) } } },
    {
      $group: {
        _id: "$technicien",
        enCours: { $sum: { $cond: [{ $eq: ["$etat", "EN_COURS"] }, 1, 0] } },
        total: { $sum: 1 },
      },
    },
  ]);

  const countMapTech = Object.fromEntries(
    parTechnicienRaw.map((r) => [r._id.toString(), r])
  );

  const parTechnicien = techniciens.map((t) => ({
    technicien: { id: t._id.toString(), nom: t.nom, email: t.email, role: "TECHNICIEN" },
    enCours: countMapTech[t._id.toString()]?.enCours ?? 0,
    total: countMapTech[t._id.toString()]?.total ?? 0,
  }));

  // Tickets ouverts depuis plus de 48h
  const limite48h = new Date(Date.now() - 48 * 60 * 60 * 1000);
  const ouverts48h = await Ticket.countDocuments({
    etat: "OUVERT",
    dateCreation: { $lt: limite48h },
  });

  return { parEtat: parEtatMap, parTechnicien, ouverts48h };
}

/**
 * Met à jour les informations d'un ticket (titre, description, catégorie).
 * - Un utilisateur ne peut modifier que ses propres tickets à l'état OUVERT.
 * - Un administrateur peut modifier tout ticket non clôturé.
 * @param {string} ticketId
 * @param {{ titre?: string, description?: string, categorie?: string }} data
 * @param {{ id: string, role: string }} session
 * @returns {Promise<object>}
 */
async function modifierTicket(ticketId, data, session) {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw AppError.nonTrouve("Ticket introuvable.");

  if (session.role === "UTILISATEUR") {
    if (ticket.utilisateur.toString() !== session.id) {
      throw AppError.interdit("Vous ne pouvez modifier que vos propres tickets.");
    }
    if (ticket.etat !== "OUVERT") {
      throw AppError.mauvaise_requete(
        "Un ticket déjà pris en charge ou résolu ne peut plus être modifié."
      );
    }
  } else if (session.role === "TECHNICIEN") {
    throw AppError.interdit("Un technicien ne peut modifier que l'état d'un ticket.");
  } else if (ticket.etat === "CLOS") {
    throw AppError.mauvaise_requete("Impossible de modifier un ticket clôturé.");
  }

  const champsAutorises = ["titre", "description", "categorie"];
  for (const champ of champsAutorises) {
    if (data[champ] !== undefined) {
      ticket[champ] = data[champ];
    }
  }

  await ticket.save();
  await ticket.populate("utilisateur", "nom email");
  await ticket.populate("technicien", "nom email");
  return ticket.toJSON();
}

/**
 * Supprime un ticket ainsi que son historique et ses pièces jointes.
 * - Un utilisateur ne peut supprimer que ses propres tickets à l'état OUVERT.
 * - Un administrateur peut supprimer tout ticket.
 * @param {string} ticketId
 * @param {{ id: string, role: string }} session
 * @returns {Promise<void>}
 */
async function supprimerTicket(ticketId, session) {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw AppError.nonTrouve("Ticket introuvable.");

  if (session.role === "UTILISATEUR") {
    if (ticket.utilisateur.toString() !== session.id) {
      throw AppError.interdit("Vous ne pouvez supprimer que vos propres tickets.");
    }
    if (ticket.etat !== "OUVERT") {
      throw AppError.mauvaise_requete(
        "Seul un ticket ouvert et non pris en charge peut être supprimé."
      );
    }
  } else if (session.role !== "ADMINISTRATEUR") {
    throw AppError.interdit("Vous n'avez pas l'autorisation de supprimer ce ticket.");
  }

  // Supprimer les fichiers physiques des pièces jointes associées
  const pieces = await PieceJointe.find({ ticket: ticketId });
  for (const piece of pieces) {
    if (piece.cheminLocal && fs.existsSync(piece.cheminLocal)) {
      fs.unlinkSync(piece.cheminLocal);
    }
  }

  await Promise.all([
    HistoriqueTicket.deleteMany({ ticket: ticketId }),
    PieceJointe.deleteMany({ ticket: ticketId }),
    ticket.deleteOne(),
  ]);
}

/**
 * Statistiques publiques agrégées (compteurs par état uniquement, sans données personnelles).
 * Utilisé sur la page de connexion.
 * @returns {Promise<{ OUVERT: number, EN_COURS: number, RESOLU: number, CLOS: number }>}
 */
async function getStatsPubliques() {
  const parEtat = await Ticket.aggregate([{ $group: { _id: "$etat", count: { $sum: 1 } } }]);
  const result = { OUVERT: 0, EN_COURS: 0, RESOLU: 0, CLOS: 0 };
  for (const { _id, count } of parEtat) {
    result[_id] = count;
  }
  return result;
}

module.exports = {
  getTickets,
  getTicket,
  creerTicket,
  modifierTicket,
  supprimerTicket,
  prendreEnChargeTicket,
  changerEtatTicket,
  getHistoriqueTicket,
  getStats,
  getStatsPubliques,
};
