/**
 * models/Ticket.js
 * Schéma Mongoose pour les tickets d'incident.
 *
 * États possibles et transitions autorisées :
 *   OUVERT → EN_COURS → RESOLU → CLOS
 */

const mongoose = require("mongoose");

const ETATS = ["OUVERT", "EN_COURS", "RESOLU", "CLOS"];
const CATEGORIES = ["matériel", "logiciel", "réseau", "accès", "autre"];

const TRANSITIONS_AUTORISEES = {
  OUVERT: ["EN_COURS"],
  EN_COURS: ["RESOLU"],
  RESOLU: ["CLOS"],
  CLOS: [],
};

const TicketSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: [true, "Le titre est requis."],
      trim: true,
      minlength: [5, "Le titre doit comporter au moins 5 caractères."],
      maxlength: [150, "Le titre ne peut pas dépasser 150 caractères."],
    },
    description: {
      type: String,
      required: [true, "La description est requise."],
      trim: true,
      minlength: [20, "La description doit comporter au moins 20 caractères."],
      maxlength: [2000, "La description ne peut pas dépasser 2 000 caractères."],
    },
    categorie: {
      type: String,
      required: [true, "La catégorie est requise."],
      enum: {
        values: CATEGORIES,
        message: "Catégorie invalide : {VALUE}.",
      },
    },
    etat: {
      type: String,
      enum: {
        values: ETATS,
        message: "État invalide : {VALUE}.",
      },
      default: "OUVERT",
    },
    // Référence à l'utilisateur déclarant
    utilisateur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Utilisateur",
      required: [true, "L'utilisateur déclarant est requis."],
    },
    // Référence au technicien assigné (null = non assigné)
    technicien: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Utilisateur",
      default: null,
    },
  },
  {
    timestamps: { createdAt: "dateCreation", updatedAt: "dateMiseAJour" },
    toJSON: {
      transform(doc, ret) {
        ret.id = ret._id.toString();

        // Compatibilité avec le frontend qui attend utilisateurId / technicienId
        const u = ret.utilisateur;
        if (u && typeof u === "object" && (u._id || u.id)) {
          ret.utilisateurId = (u._id ?? u.id).toString();
          if (u.nom) ret.utilisateurNom = u.nom;
        } else {
          ret.utilisateurId = u ? u.toString() : null;
        }

        const t = ret.technicien;
        if (t && typeof t === "object" && (t._id || t.id)) {
          ret.technicienId = (t._id ?? t.id).toString();
          if (t.nom) ret.technicienNom = t.nom;
        } else {
          ret.technicienId = t ? t.toString() : null;
        }

        delete ret._id;
        delete ret.__v;
        delete ret.utilisateur;
        delete ret.technicien;
        return ret;
      },
    },
  }
);

// ─── Index ─────────────────────────────────────────────────────────────────────
TicketSchema.index({ utilisateur: 1, etat: 1 });
TicketSchema.index({ technicien: 1, etat: 1 });
TicketSchema.index({ etat: 1, dateCreation: -1 });

// ─── Méthode statique : transitions autorisées ────────────────────────────────
TicketSchema.statics.TRANSITIONS_AUTORISEES = TRANSITIONS_AUTORISEES;
TicketSchema.statics.ETATS = ETATS;
TicketSchema.statics.CATEGORIES = CATEGORIES;

module.exports = mongoose.model("Ticket", TicketSchema);
