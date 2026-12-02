/**
 * middlewares/auth.js
 * Middleware d'authentification et d'autorisation.
 *
 * - `authentifier` : vérifie la présence et la validité du cookie de session.
 * - `autoriser(...roles)` : vérifie que l'utilisateur a l'un des rôles requis.
 */

const { decoderSession } = require("../services/authService");
const Utilisateur = require("../models/Utilisateur");
const AppError = require("../utils/AppError");

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

/**
 * Extrait et vérifie le cookie de session, puis vérifie en base
 * que le compte existe et est toujours actif.
 * Attache `req.session` = { id, role, nom }.
 */
async function authentifier(req, res, next) {
  const cookie = req.cookies?.session;
  if (!cookie) {
    return next(AppError.nonAutorise("Session expirée ou absente. Veuillez vous connecter."));
  }

  const payload = decoderSession(cookie);
  if (
    !payload ||
    typeof payload.id !== "string" ||
    !OBJECT_ID_REGEX.test(payload.id) ||
    !payload.role
  ) {
    return next(AppError.nonAutorise("Session invalide. Veuillez vous reconnecter."));
  }

  const utilisateur = await Utilisateur.findById(payload.id).select("_id role nom actif").lean();
  if (!utilisateur) {
    return next(AppError.nonAutorise("Compte introuvable. Session invalidée."));
  }
  if (!utilisateur.actif) {
    return next(AppError.interdit("Ce compte a été désactivé."));
  }

  req.session = {
    id: utilisateur._id.toString(),
    role: utilisateur.role,
    nom: utilisateur.nom,
  };
  next();
}

/**
 * Fabrique un middleware qui vérifie que l'utilisateur possède l'un des rôles.
 * @param {...string} roles - Rôles autorisés
 */
function autoriser(...roles) {
  return (req, res, next) => {
    if (!req.session) {
      return next(AppError.nonAutorise("Authentification requise."));
    }
    if (!roles.includes(req.session.role)) {
      return next(
        AppError.interdit(
          `Accès refusé. Rôle requis : ${roles.join(" ou ")}. Votre rôle : ${req.session.role}.`
        )
      );
    }
    next();
  };
}

module.exports = { authentifier, autoriser };
