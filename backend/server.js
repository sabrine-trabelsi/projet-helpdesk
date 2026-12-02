/**
 * server.js
 * Point d'entrée du serveur Express.
 * Charge les variables d'environnement, connecte MongoDB, puis démarre le serveur.
 */

require("dotenv").config();
const app = require("./src/app");
const { connectDB } = require("./src/config/db");

const PORT = process.env.PORT ?? 5001;

async function demarrer() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`\n🚀 Serveur Helpdesk démarré`);
      console.log(`   ► Environnement : ${process.env.NODE_ENV ?? "development"}`);
      console.log(`   ► Port         : ${PORT}`);
      console.log(`   ► API          : http://localhost:${PORT}/api`);
      console.log(`   ► Santé        : http://localhost:${PORT}/api/sante\n`);
    });
  } catch (err) {
    console.error("❌ Impossible de démarrer le serveur :", err.message);
    process.exit(1);
  }
}

// Arrêt propre sur signal système
process.on("SIGTERM", () => {
  console.log("⚙️  SIGTERM reçu. Arrêt en cours...");
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("\n⚙️  SIGINT reçu. Arrêt en cours...");
  process.exit(0);
});

demarrer();
