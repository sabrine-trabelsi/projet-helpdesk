/**
 * src/app.js
 * Configuration de l'application Express.
 * Séparé de server.js pour faciliter les tests.
 */

require("express-async-errors"); // gestion automatique des erreurs async/await
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const compteRoutes = require("./routes/compteRoutes");
const errorHandler = require("./middlewares/errorHandler");
const AppError = require("./utils/AppError");

const app = express();

//  CORS 
// Autorise les requêtes depuis le frontend Next.js avec credentials (cookies)
app.use(
  cors({
    origin: process.env.FRONTEND_URL ?? "http://localhost:3000",
    credentials: true, // indispensable pour les cookies httpOnly
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Parsers 
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Fichiers statiques (pièces jointes)
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

//  Routes API 
app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/comptes", compteRoutes);

// Route de santé 
app.get("/api/sante", (req, res) => {
  res.status(200).json({
    statut: "ok",
    horodatage: new Date().toISOString(),
    environnement: process.env.NODE_ENV,
  });
});

// Route 404
app.all("*", (req, res, next) => {
  next(AppError.nonTrouve(`La route ${req.method} ${req.originalUrl} n'existe pas.`));
});

//  Gestionnaire d'erreurs centralisé 
// DOIT être en dernier
app.use(errorHandler);

module.exports = app;
