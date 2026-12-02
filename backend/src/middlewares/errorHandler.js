/**
 * middlewares/errorHandler.js
 * Gestionnaire d'erreurs centralisé (doit être le DERNIER middleware).
 *
 * Distingue :
 *  - AppError (erreurs métier prévisibles) → statut + message clients
 *  - Erreurs Mongoose (CastError, ValidationError, duplicate key)
 *  - Erreurs inattendues → 500 en production (détail en développement)
 */

const AppError = require("../utils/AppError");

function errorHandler(err, req, res, next) {
  // ─── Normaliser les erreurs Mongoose ───────────────────────────────────────

  // ObjectId invalide (ex: /api/tickets/abc123 incorrect)
  if (err.name === "CastError" && err.kind === "ObjectId") {
    err = AppError.nonTrouve(`Identifiant invalide : ${err.value}`);
  }

  // Violation d'unicité (email dupliqué, etc.)
  if (err.code === 11000) {
    const champ = Object.keys(err.keyValue || {})[0] || "champ";
    const valeur = err.keyValue?.[champ];
    err = AppError.conflit(`La valeur "${valeur}" du champ "${champ}" est déjà utilisée.`);
  }

  // Erreur de validation Mongoose
  if (err.name === "ValidationError") {
    const details = Object.values(err.errors).map((e) => ({
      champ: e.path,
      message: e.message,
    }));
    err = AppError.validation("Erreur de validation Mongoose.", details);
  }

  // Erreur Multer (upload de fichiers)
  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      err = new AppError("Le fichier dépasse la taille maximale autorisée (10 Mo).", 413);
    } else {
      err = AppError.mauvaise_requete(`Erreur d'upload : ${err.message}`);
    }
  }

  // ─── AppError (erreurs métier) ─────────────────────────────────────────────
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      succes: false,
      message: err.message,
      ...(err.details && { details: err.details }),
    });
  }

  // ─── Erreur inattendue (bug) ───────────────────────────────────────────────
  console.error("❌ ERREUR INATTENDUE :", err);

  if (process.env.NODE_ENV === "development") {
    return res.status(500).json({
      succes: false,
      message: err.message || "Erreur interne du serveur.",
      stack: err.stack,
    });
  }

  return res.status(500).json({
    succes: false,
    message: "Une erreur interne est survenue. Veuillez réessayer.",
  });
}

module.exports = errorHandler;
