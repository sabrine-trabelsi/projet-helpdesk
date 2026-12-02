/**
 * models/HistoriqueTicket.js
 * Schéma Mongoose pour l'historique des changements d'état d'un ticket.
 * Chaque document représente une transition d'état atomique.
 */

const mongoose = require("mongoose");

const ETATS = ["OUVERT", "EN_COURS", "RESOLU", "CLOS"];

const HistoriqueTicketSchema = new mongoose.Schema(
  {
    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: [true, "La référence au ticket est requise."],
    },
    dateAction: {
      type: Date,
      default: Date.now,
    },
    ancienEtat: {
      type: String,
      required: [true, "L'ancien état est requis."],
      enum: { values: ETATS, message: "État invalide." },
    },
    nouvelEtat: {
      type: String,
      required: [true, "Le nouvel état est requis."],
      enum: { values: ETATS, message: "État invalide." },
    },
    commentaire: {
      type: String,
      default: null,
      maxlength: [1000, "Le commentaire ne peut pas dépasser 1 000 caractères."],
      trim: true,
    },
    // L'auteur de l'action (technicien ou admin)
    auteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Utilisateur",
      required: [true, "L'auteur de l'action est requis."],
    },
    // Dénormalisation pour affichage rapide sans populate
    auteurNom: {
      type: String,
      required: [true, "Le nom de l'auteur est requis."],
    },
  },
  {
    toJSON: {
      transform(doc, ret) {
        ret.id = ret._id.toString();
        ret.ticketId = ret.ticket ? ret.ticket.toString() : null;
        delete ret._id;
        delete ret.__v;
        delete ret.ticket;
        delete ret.auteur;
        return ret;
      },
    },
  }
);

// ─── Index ─────────────────────────────────────────────────────────────────────
HistoriqueTicketSchema.index({ ticket: 1, dateAction: 1 });

module.exports = mongoose.model("HistoriqueTicket", HistoriqueTicketSchema);
