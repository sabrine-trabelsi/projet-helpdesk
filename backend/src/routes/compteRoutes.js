/**
 * routes/compteRoutes.js
 * Routes pour la gestion des comptes (admin uniquement).
 *
 * Préfixe : /api/comptes
 */

const { Router } = require("express");
const Joi = require("joi");
const compteController = require("../controllers/compteController");
const { authentifier, autoriser } = require("../middlewares/auth");
const { valider } = require("../middlewares/validation");

const router = Router();

// Toutes les routes nécessitent une session et le rôle ADMINISTRATEUR
router.use(authentifier, autoriser("ADMINISTRATEUR"));

// ─── Schémas Joi ──────────────────────────────────────────────────────────────

const ROLES = ["UTILISATEUR", "TECHNICIEN", "ADMINISTRATEUR"];

const creerCompteSchema = Joi.object({
  nom: Joi.string().min(2).max(100).required().messages({
    "string.min": "Le nom doit comporter au moins 2 caractères.",
    "string.max": "Le nom ne peut pas dépasser 100 caractères.",
    "any.required": "Le nom est requis.",
  }),
  email: Joi.string().email().max(150).required().messages({
    "string.email": "Adresse e-mail invalide.",
    "string.max": "L'adresse e-mail ne peut pas dépasser 150 caractères.",
    "any.required": "L'adresse e-mail est requise.",
  }),
  role: Joi.string()
    .valid(...ROLES)
    .required()
    .messages({
      "any.only": `Le rôle doit être l'un des suivants : ${ROLES.join(", ")}.`,
      "any.required": "Le rôle est requis.",
    }),
  droits: Joi.array().items(Joi.string()).default([]),
});

const modifierCompteSchema = Joi.object({
  nom: Joi.string().min(2).max(100),
  email: Joi.string().email().max(150),
  role: Joi.string().valid(...ROLES),
  actif: Joi.boolean(),
  droits: Joi.array().items(Joi.string()),
}).min(1); // au moins un champ requis

const reinitialiserMdpSchema = Joi.object({
  nouveauMotDePasse: Joi.string().min(8).max(100).required().messages({
    "string.min": "Le nouveau mot de passe doit comporter au moins 8 caractères.",
    "any.required": "Le nouveau mot de passe est requis.",
  }),
});

// ─── Routes ───────────────────────────────────────────────────────────────────

router.get("/", compteController.getComptes);
router.post("/", valider(creerCompteSchema), compteController.creerCompte);

router.get("/:id", compteController.getCompte);
router.patch("/:id", valider(modifierCompteSchema), compteController.modifierCompte);
router.delete("/:id", compteController.supprimerCompte);

router.patch(
  "/:id/reinitialiser-mdp",
  valider(reinitialiserMdpSchema),
  compteController.reinitialiserMotDePasse
);

module.exports = router;
