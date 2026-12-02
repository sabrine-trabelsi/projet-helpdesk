/**
 * config/db.js
 * Connexion à MongoDB via Mongoose.
 * Exporte une fonction `connectDB()` appelée au démarrage du serveur.
 */

const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI n'est pas défini dans les variables d'environnement.");
  }

  mongoose.connection.on("connected", () => {
    console.log(` MongoDB connecté : ${mongoose.connection.host}/${mongoose.connection.name}`);
  });

  mongoose.connection.on("error", (err) => {
    console.error(" Erreur MongoDB :", err.message);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn(" MongoDB déconnecté.");
  });

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000, // timeout rapide pour signaler les erreurs
  });
}

module.exports = { connectDB };
