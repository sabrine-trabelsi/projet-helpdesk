/**
 * services/authService.js
 * Logique métier pour l'authentification.
 *
 * Stratégie de session :
 *   - Cookie httpOnly "session" contenant un payload JSON encodé en base64.
 *   - Compatible avec le middleware Next.js du frontend qui décode ce cookie
 *     pour extraire le rôle et rediriger vers le bon espace.
 *   - En production, remplacer par un JWT signé (HMAC-SHA256).
 */

const Utilisateur = require("../models/Utilisateur");
const AppError = require("../utils/AppError");

/**
 * Encode le payload de session en base64 (compatible frontend).
 * @param {{ id: string, role: string, nom: string }} payload
 * @returns {string}
 */
function encodeSession(payload) {
  return Buffer.from(JSON.stringify(payload)).toString("base64");
}

/**
 * Authentifie un utilisateur par email + mot de passe.
 * @param {string} email
 * @param {string} motDePasse
 * @returns {Promise<{ utilisateur: object, sessionToken: string }>}
 */
async function seConnecter(email, motDePasse) {
  if (!email || !motDePasse) {
    throw AppError.mauvaise_requete("L'email et le mot de passe sont requis.");
  }

  // On sélectionne explicitement motDePasse (champ hidden par défaut)
  const utilisateur = await Utilisateur.findOne({ email: email.toLowerCase() }).select(
    "+motDePasse"
  );

  if (!utilisateur) {
    // Message générique pour ne pas révéler si l'email existe
    throw AppError.nonAutorise("Identifiants invalides. Vérifiez votre e-mail et votre mot de passe.");
  }

  if (!utilisateur.actif) {
    throw AppError.interdit("Ce compte est désactivé. Contactez votre administrateur.");
  }

  const mdpValide = await utilisateur.verifierMotDePasse(motDePasse);
  if (!mdpValide) {
    throw AppError.nonAutorise("Identifiants invalides. Vérifiez votre e-mail et votre mot de passe.");
  }

  // Mise à jour de la date de dernière connexion
  utilisateur.derniereConnexion = new Date();
  await utilisateur.save({ validateBeforeSave: false });

  const sessionToken = encodeSession({
    id: utilisateur._id.toString(),
    role: utilisateur.role,
    nom: utilisateur.nom,
  });

  return {
    utilisateur: {
      id: utilisateur._id.toString(),
      nom: utilisateur.nom,
      email: utilisateur.email,
      role: utilisateur.role,
    },
    sessionToken,
  };
}

/**
 * Décode le cookie de session et retourne le payload.
 * @param {string} cookie
 * @returns {{ id: string, role: string, nom: string } | null}
 */
function decoderSession(cookie) {
  if (!cookie) return null;
  try {
    return JSON.parse(Buffer.from(cookie, "base64").toString());
  } catch {
    return null;
  }
}

module.exports = { seConnecter, decoderSession, encodeSession };
