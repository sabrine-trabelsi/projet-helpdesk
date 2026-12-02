/**
 * middlewares/validation.js
 * Middleware de validation des corps de requêtes avec Joi.
 * Retourne une AppError 422 avec le détail des champs invalides.
 */

const AppError = require("../utils/AppError");

/**
 * Fabrique un middleware Joi.
 * @param {import("joi").ObjectSchema} schema
 * @param {"body"|"query"|"params"} [source="body"]
 */
function valider(schema, source = "body") {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,     // recueillir toutes les erreurs
      stripUnknown: true,    // ignorer les champs non déclarés
      convert: true,         // convertir les types si possible
    });

    if (error) {
      const details = error.details.map((d) => ({
        champ: d.path.join("."),
        message: d.message.replace(/"/g, ""),
      }));
      return next(AppError.validation("Données invalides.", details));
    }

    req[source] = value; // remplace par la valeur validée/nettoyée
    next();
  };
}

module.exports = { valider };
