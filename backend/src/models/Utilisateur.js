/**
 * models/Utilisateur.js
 * Schéma Mongoose pour les utilisateurs de la plateforme.
 *
 * Rôles possibles :
 *   - UTILISATEUR  : déclare et suit ses propres tickets
 *   - TECHNICIEN   : prend en charge et résout les tickets
 *   - ADMINISTRATEUR : gère les comptes et supervise la plateforme
 */

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UtilisateurSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, "Le nom est requis."],
      trim: true,
      minlength: [2, "Le nom doit comporter au moins 2 caractères."],
      maxlength: [100, "Le nom ne peut pas dépasser 100 caractères."],
    },
    email: {
      type: String,
      required: [true, "L'adresse e-mail est requise."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "L'adresse e-mail est invalide."],
      maxlength: [150, "L'adresse e-mail ne peut pas dépasser 150 caractères."],
    },
    motDePasse: {
      type: String,
      required: [true, "Le mot de passe est requis."],
      minlength: [8, "Le mot de passe doit comporter au moins 8 caractères."],
      select: false, // jamais retourné dans les requêtes par défaut
    },
    role: {
      type: String,
      enum: {
        values: ["UTILISATEUR", "TECHNICIEN", "ADMINISTRATEUR"],
        message: "Rôle invalide : {VALUE}.",
      },
      default: "UTILISATEUR",
    },
    actif: {
      type: Boolean,
      default: true,
    },
    // Droits spécifiques pour les administrateurs
    droits: {
      type: [String],
      default: [],
    },
    // Date de la dernière connexion
    derniereConnexion: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: "dateCreation", updatedAt: "dateMiseAJour" },
    toJSON: {
      transform(doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.motDePasse; // sécurité : ne jamais sérialiser le mot de passe
        return ret;
      },
    },
  }
);

// ─── Index ─────────────────────────────────────────────────────────────────────
// Note : l'index unique sur email est déjà créé par `unique: true` sur le champ.
UtilisateurSchema.index({ role: 1 });

// ─── Middleware pre-save : hachage du mot de passe ──────────────────────────
UtilisateurSchema.pre("save", async function () {
  if (!this.isModified("motDePasse")) return;
  const sel = await bcrypt.genSalt(12);
  this.motDePasse = await bcrypt.hash(this.motDePasse, sel);
});

// ─── Méthode d'instance : vérification du mot de passe ──────────────────────
UtilisateurSchema.methods.verifierMotDePasse = async function (mdpClair) {
  return bcrypt.compare(mdpClair, this.motDePasse);
};

// ─── Attribut virtuel : nombre de tickets en cours (pour les techniciens) ────
// Calculé à la demande via le service, pas stocké ici.

module.exports = mongoose.model("Utilisateur", UtilisateurSchema);
