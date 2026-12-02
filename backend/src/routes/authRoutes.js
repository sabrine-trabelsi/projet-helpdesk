/**
 * routes/authRoutes.js
 * Routes d'authentification : connexion, déconnexion, profil.
 */

const { Router } = require("express");
const Joi = require("joi");
const authController = require("../controllers/authController");
const { authentifier } = require("../middlewares/auth");
const { valider } = require("../middlewares/validation");

const router = Router();

// ─── Schémas Joi ──────────────────────────────────────────────────────────────

const connexionSchema = Joi.object({
  email: Joi.string().email().max(150).required().messages({
    "string.email": "Adresse e-mail invalide.",
    "any.required": "L'adresse e-mail est requise.",
  }),
  motDePasse: Joi.string().min(1).required().messages({
    "any.required": "Le mot de passe est requis.",
  }),
});

// ─── Routes ───────────────────────────────────────────────────────────────────

/**
 * POST /api/auth/connexion
 */
router.post("/connexion", valider(connexionSchema), authController.seConnecter);

/**
 * POST /api/auth/deconnexion
 */
router.post("/deconnexion", authController.seDeconnecter);

/**
 * GET /api/auth/moi
 * Retourne le profil de l'utilisateur connecté.
 */
router.get("/moi", authentifier, authController.moi);

module.exports = router;
