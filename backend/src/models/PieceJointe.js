/**
 * models/PieceJointe.js
 * Schéma Mongoose pour les pièces jointes associées aux tickets.
 * Les fichiers sont stockés localement dans /uploads (ou S3 en production).
 */

const mongoose = require("mongoose");

const PieceJointeSchema = new mongoose.Schema(
  {
    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: [true, "La référence au ticket est requise."],
    },
    nomFichier: {
      type: String,
      required: [true, "Le nom du fichier est requis."],
      trim: true,
    },
    // Nom original du fichier côté client
    nomOriginal: {
      type: String,
      required: [true, "Le nom original du fichier est requis."],
      trim: true,
    },
    typeMime: {
      type: String,
      required: [true, "Le type MIME est requis."],
    },
    taille: {
      type: Number,
      required: [true, "La taille du fichier est requise."],
      min: [1, "La taille doit être supérieure à 0."],
    },
    // Chemin sur le disque (relatif au dossier uploads)
    cheminLocal: {
      type: String,
      default: null,
    },
    // Clé S3 si stockage cloud
    cleS3: {
      type: String,
      default: null,
    },
    // Utilisateur ayant déposé la pièce jointe
    deposePar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Utilisateur",
      required: [true, "L'auteur du dépôt est requis."],
    },
  },
  {
    timestamps: { createdAt: "dateDepot", updatedAt: false },
    toJSON: {
      transform(doc, ret) {
        ret.id = ret._id.toString();
        ret.nomFichier = ret.nomOriginal;
        delete ret._id;
        delete ret.__v;
        delete ret.ticket;
        delete ret.cheminLocal;
        delete ret.cleS3;
        delete ret.deposePar;
        delete ret.nomOriginal;
        return ret;
      },
    },
  }
);

// ─── Index ─────────────────────────────────────────────────────────────────────
PieceJointeSchema.index({ ticket: 1, dateDepot: -1 });

module.exports = mongoose.model("PieceJointe", PieceJointeSchema);
