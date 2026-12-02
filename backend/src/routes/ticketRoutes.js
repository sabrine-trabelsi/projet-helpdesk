/**
 * routes/ticketRoutes.js
 * Routes pour les tickets, l'historique et les pièces jointes.
 *
 * Préfixe : /api/tickets
 */

const { Router } = require("express");
const Joi = require("joi");
const ticketController = require("../controllers/ticketController");
const { authentifier, autoriser } = require("../middlewares/auth");
const { valider } = require("../middlewares/validation");
const upload = require("../middlewares/upload");

const router = Router();

// Route publique (compteurs agrégés pour l'écran de connexion, sans authentification)
router.get("/stats-publiques", ticketController.getStatsPubliques);

// Toutes les routes suivantes nécessitent une session
router.use(authentifier);

// ─── Schémas Joi ──────────────────────────────────────────────────────────────

const CATEGORIES = ["matériel", "logiciel", "réseau", "accès", "autre"];
const ETATS = ["OUVERT", "EN_COURS", "RESOLU", "CLOS"];

const creerTicketSchema = Joi.object({
  titre: Joi.string().min(5).max(150).required().messages({
    "string.min": "Le titre doit comporter au moins 5 caractères.",
    "string.max": "Le titre ne peut pas dépasser 150 caractères.",
    "any.required": "Le titre est requis.",
  }),
  description: Joi.string().min(20).max(2000).required().messages({
    "string.min": "La description doit comporter au moins 20 caractères.",
    "string.max": "La description ne peut pas dépasser 2 000 caractères.",
    "any.required": "La description est requise.",
  }),
  categorie: Joi.string()
    .valid(...CATEGORIES)
    .required()
    .messages({
      "any.only": `La catégorie doit être l'une des suivantes : ${CATEGORIES.join(", ")}.`,
      "any.required": "La catégorie est requise.",
    }),
});

const modifierTicketSchema = Joi.object({
  titre: Joi.string().min(5).max(150).messages({
    "string.min": "Le titre doit comporter au moins 5 caractères.",
    "string.max": "Le titre ne peut pas dépasser 150 caractères.",
  }),
  description: Joi.string().min(20).max(2000).messages({
    "string.min": "La description doit comporter au moins 20 caractères.",
    "string.max": "La description ne peut pas dépasser 2 000 caractères.",
  }),
  categorie: Joi.string()
    .valid(...CATEGORIES)
    .messages({
      "any.only": `La catégorie doit être l'une des suivantes : ${CATEGORIES.join(", ")}.`,
    }),
}).min(1);

const changerEtatSchema = Joi.object({
  nouvelEtat: Joi.string()
    .valid(...ETATS)
    .required()
    .messages({
      "any.only": `L'état doit être l'un des suivants : ${ETATS.join(", ")}.`,
      "any.required": "Le nouvel état est requis.",
    }),
  commentaire: Joi.string().min(1).max(1000).required().messages({
    "string.min": "Un commentaire est requis pour ce changement d'état.",
    "any.required": "Le commentaire est requis.",
  }),
});

// ─── Routes tickets ───────────────────────────────────────────────────────────

// IMPORTANT : /stats avant /:id pour éviter que "stats" soit interprété comme un ID
router.get("/stats", autoriser("TECHNICIEN", "ADMINISTRATEUR"), ticketController.getStats);

router.get("/", ticketController.getTickets);
router.post("/", autoriser("UTILISATEUR", "ADMINISTRATEUR"), valider(creerTicketSchema), ticketController.creerTicket);

router.get("/:id", ticketController.getTicket);
router.patch("/:id", autoriser("UTILISATEUR", "ADMINISTRATEUR"), valider(modifierTicketSchema), ticketController.modifierTicket);
router.delete("/:id", autoriser("UTILISATEUR", "ADMINISTRATEUR"), ticketController.supprimerTicket);

router.post(
  "/:id/prendre-en-charge",
  autoriser("TECHNICIEN", "ADMINISTRATEUR"),
  ticketController.prendreEnCharge
);

router.patch(
  "/:id/etat",
  autoriser("TECHNICIEN", "ADMINISTRATEUR"),
  valider(changerEtatSchema),
  ticketController.changerEtat
);

// ─── Routes historique ────────────────────────────────────────────────────────

router.get("/:id/historique", ticketController.getHistorique);

// ─── Routes pièces jointes ────────────────────────────────────────────────────

router.get("/:id/pieces-jointes", ticketController.getPiecesJointes);

router.post(
  "/:id/pieces-jointes",
  upload.single("fichier"),
  ticketController.ajouterPieceJointe
);

router.get("/:id/pieces-jointes/:pieceId/url", ticketController.getUrlSignee);

router.delete(
  "/:id/pieces-jointes/:pieceId",
  autoriser("ADMINISTRATEUR"),
  ticketController.supprimerPieceJointe
);

module.exports = router;
