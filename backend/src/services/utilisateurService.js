/**
 * services/utilisateurService.js
 * Logique métier pour la gestion des comptes utilisateurs.
 * Utilisé par l'administrateur via /api/comptes.
 */

const Utilisateur = require("../models/Utilisateur");
const Ticket = require("../models/Ticket");
const AppError = require("../utils/AppError");

/**
 * Récupère la liste de tous les comptes.
 * Pour les techniciens, calcule également nombreTicketsEnCours.
 * @returns {Promise<object[]>}
 */
async function getComptes() {
  const utilisateurs = await Utilisateur.find().sort({ dateCreation: -1 });

  // Calculer les tickets en cours par technicien
  const technicienIds = utilisateurs
    .filter((u) => u.role === "TECHNICIEN")
    .map((u) => u._id);

  const counts = await Ticket.aggregate([
    { $match: { technicien: { $in: technicienIds }, etat: "EN_COURS" } },
    { $group: { _id: "$technicien", count: { $sum: 1 } } },
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [c._id.toString(), c.count]));

  return utilisateurs.map((u) => {
    const obj = u.toJSON();
    if (u.role === "TECHNICIEN") {
      obj.nombreTicketsEnCours = countMap[u._id.toString()] ?? 0;
    }
    return obj;
  });
}

/**
 * Récupère un compte par son ID.
 * @param {string} id
 * @returns {Promise<object>}
 */
async function getCompte(id) {
  const utilisateur = await Utilisateur.findById(id);
  if (!utilisateur) throw AppError.nonTrouve("Compte introuvable.");
  return utilisateur.toJSON();
}

/**
 * Crée un nouveau compte utilisateur.
 * Le mot de passe initial est celui défini dans DEFAULT_PASSWORD.
 * @param {{ nom: string, email: string, role: string, droits?: string[] }} data
 * @returns {Promise<object>}
 */
async function creerCompte(data) {
  const { nom, email, role, droits = [] } = data;

  // Vérification de l'unicité de l'email
  const existant = await Utilisateur.findOne({ email: email.toLowerCase() });
  if (existant) {
    throw AppError.conflit(`Un compte avec l'adresse e-mail "${email}" existe déjà.`);
  }

  const motDePasse = process.env.DEFAULT_PASSWORD || "ChangeMe2024!";

  const utilisateur = new Utilisateur({
    nom,
    email,
    motDePasse,
    role,
    droits: role === "ADMINISTRATEUR" ? droits : [],
    actif: true,
  });

  await utilisateur.save();
  return utilisateur.toJSON();
}

/**
 * Met à jour un compte existant (PATCH partiel).
 * @param {string} id
 * @param {object} data - Champs à modifier
 * @returns {Promise<object>}
 */
async function modifierCompte(id, data) {
  const champAutorisés = ["nom", "email", "role", "actif", "droits"];
  const mise_a_jour = {};

  for (const champ of champAutorisés) {
    if (data[champ] !== undefined) mise_a_jour[champ] = data[champ];
  }

  if (data.email) {
    const existant = await Utilisateur.findOne({
      email: data.email.toLowerCase(),
      _id: { $ne: id },
    });
    if (existant) {
      throw AppError.conflit(`L'adresse e-mail "${data.email}" est déjà utilisée.`);
    }
  }

  const utilisateur = await Utilisateur.findByIdAndUpdate(
    id,
    { $set: mise_a_jour },
    { new: true, runValidators: true }
  );

  if (!utilisateur) throw AppError.nonTrouve("Compte introuvable.");
  return utilisateur.toJSON();
}

/**
 * Réinitialise le mot de passe d'un compte (admin uniquement).
 * @param {string} id
 * @param {string} nouveauMotDePasse
 * @returns {Promise<void>}
 */
async function reinitialiserMotDePasse(id, nouveauMotDePasse) {
  const utilisateur = await Utilisateur.findById(id);
  if (!utilisateur) throw AppError.nonTrouve("Compte introuvable.");

  utilisateur.motDePasse = nouveauMotDePasse;
  await utilisateur.save();
}

/**
 * Supprime un compte utilisateur (administrateur uniquement).
 * Empêche un administrateur de supprimer son propre compte.
 * Désassigne les tickets non clos si le compte supprimé était technicien.
 * @param {string} id
 * @param {{ id: string }} session
 * @returns {Promise<void>}
 */
async function supprimerCompte(id, session) {
  if (session && id === session.id) {
    throw AppError.mauvaise_requete("Vous ne pouvez pas supprimer votre propre compte.");
  }

  const utilisateur = await Utilisateur.findById(id);
  if (!utilisateur) throw AppError.nonTrouve("Compte introuvable.");

  // Si c'est un technicien, libérer les tickets non clôturés qui lui étaient assignés
  if (utilisateur.role === "TECHNICIEN") {
    await Ticket.updateMany(
      { technicien: id, etat: { $in: ["EN_COURS", "RESOLU"] } },
      { $set: { technicien: null } }
    );
  }

  await utilisateur.deleteOne();
}

module.exports = {
  getComptes,
  getCompte,
  creerCompte,
  modifierCompte,
  reinitialiserMotDePasse,
  supprimerCompte,
};
