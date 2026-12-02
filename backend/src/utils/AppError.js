/**
 * utils/AppError.js
 * Classe d'erreur métier centralisée.
 * Toutes les erreurs métier héritent de cette classe pour
 * être distinguées des erreurs système inattendues.
 */

class AppError extends Error {
  /**
   * @param {string} message  - Message lisible par le client
   * @param {number} statusCode - Code HTTP (400, 401, 403, 404, 409, 422…)
   * @param {object} [details] - Détails supplémentaires (erreurs de validation…)
   */
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.isOperational = true; // erreur prévue, pas un bug
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }

  // ─── Factories ────────────────────────────────────────────────────────────
  static nonTrouve(message = "Ressource introuvable.") {
    return new AppError(message, 404);
  }

  static nonAutorise(message = "Authentification requise.") {
    return new AppError(message, 401);
  }

  static interdit(message = "Accès refusé.") {
    return new AppError(message, 403);
  }

  static conflit(message = "Conflit de données.") {
    return new AppError(message, 409);
  }

  static validation(message = "Données invalides.", details = null) {
    return new AppError(message, 422, details);
  }

  static mauvaise_requete(message = "Requête invalide.") {
    return new AppError(message, 400);
  }
}

module.exports = AppError;
