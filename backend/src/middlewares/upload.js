/**
 * middlewares/upload.js
 * Configuration de multer pour l'upload de pièces jointes.
 * Stockage local dans /uploads avec filtrage MIME.
 */

const multer = require("multer");
const path = require("path");
const AppError = require("../utils/AppError");

const TAILLE_MAX = 10 * 1024 * 1024; // 10 Mo

const TYPES_AUTORISES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/zip",
];

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, path.join(__dirname, "../../uploads"));
  },
  filename(req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    // Nom unique pour éviter les collisions
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  if (TYPES_AUTORISES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new AppError(
        `Type de fichier non autorisé : ${file.mimetype}. Types acceptés : images, PDF, documents Office, ZIP.`,
        415
      )
    );
  }
}

const upload = multer({
  storage,
  limits: { fileSize: TAILLE_MAX },
  fileFilter,
});

module.exports = upload;
