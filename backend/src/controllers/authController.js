/**
 * controllers/authController.js
 * Contrôleurs pour les routes d'authentification.
 * Routes : POST /api/auth/connexion, POST /api/auth/deconnexion, GET /api/auth/moi
 */

const authService = require("../services/authService");
const AppError = require("../utils/AppError");

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 jours
};

/**
 * POST /api/auth/connexion
 * Body : { email, motDePasse }
 */
async function seConnecter(req, res, next) {
  const { email, motDePasse } = req.body;
  const { utilisateur, sessionToken } = await authService.seConnecter(email, motDePasse);

  res.cookie("session", sessionToken, COOKIE_OPTIONS);

  res.status(200).json({
    succes: true,
    role: utilisateur.role,
    utilisateur,
  });
}

/**
 * POST /api/auth/deconnexion
 */
async function seDeconnecter(req, res) {
  res.cookie("session", "", { ...COOKIE_OPTIONS, maxAge: 0 });
  res.status(200).json({ succes: true });
}

/**
 * GET /api/auth/moi
 * Retourne les informations de l'utilisateur connecté.
 * Requiert le middleware `authentifier`.
 */
async function moi(req, res) {
  const { id } = req.session;
  if (typeof id !== "string" || !OBJECT_ID_REGEX.test(id)) {
    res.cookie("session", "", { ...COOKIE_OPTIONS, maxAge: 0 });
    throw AppError.nonAutorise("Session invalide. Veuillez vous reconnecter.");
  }
  const Utilisateur = require("../models/Utilisateur");
  const utilisateur = await Utilisateur.findById(id);

  if (!utilisateur) {
    res.cookie("session", "", { ...COOKIE_OPTIONS, maxAge: 0 });
    throw AppError.nonAutorise("Compte introuvable. Session invalidée.");
  }

  res.status(200).json({
    succes: true,
    utilisateur: utilisateur.toJSON(),
  });
}

module.exports = { seConnecter, seDeconnecter, moi };
