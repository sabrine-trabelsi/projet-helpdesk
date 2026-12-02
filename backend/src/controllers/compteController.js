/**
 * controllers/compteController.js
 * Contrôleurs pour la gestion des comptes utilisateurs.
 * Routes : /api/comptes (admin uniquement)
 */

const utilisateurService = require("../services/utilisateurService");

/**
 * GET /api/comptes
 * Liste tous les comptes de la plateforme.
 */
async function getComptes(req, res) {
  const comptes = await utilisateurService.getComptes();
  res.status(200).json(comptes);
}

/**
 * GET /api/comptes/:id
 */
async function getCompte(req, res) {
  const compte = await utilisateurService.getCompte(req.params.id);
  res.status(200).json(compte);
}

/**
 * POST /api/comptes
 * Body : { nom, email, role, droits? }
 * Crée un nouveau compte avec le mot de passe par défaut.
 */
async function creerCompte(req, res) {
  const compte = await utilisateurService.creerCompte(req.body);
  res.status(201).json(compte);
}

/**
 * PATCH /api/comptes/:id
 * Body : champs partiels (nom, email, role, actif, droits)
 */
async function modifierCompte(req, res) {
  const compte = await utilisateurService.modifierCompte(req.params.id, req.body);
  res.status(200).json(compte);
}

/**
 * PATCH /api/comptes/:id/reinitialiser-mdp
 * Body : { nouveauMotDePasse }
 * Réservé aux administrateurs.
 */
async function reinitialiserMotDePasse(req, res) {
  const { nouveauMotDePasse } = req.body;
  await utilisateurService.reinitialiserMotDePasse(req.params.id, nouveauMotDePasse);
  res.status(200).json({ succes: true, message: "Mot de passe réinitialisé avec succès." });
}

/**
 * DELETE /api/comptes/:id
 * Réservé aux administrateurs.
 */
async function supprimerCompte(req, res) {
  await utilisateurService.supprimerCompte(req.params.id, req.session);
  res.status(204).send();
}

module.exports = {
  getComptes,
  getCompte,
  creerCompte,
  modifierCompte,
  reinitialiserMotDePasse,
  supprimerCompte,
};
