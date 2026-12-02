/**
 * src/scripts/seed.js
 * Script de peuplement initial de la base de données.
 * Crée les comptes de démo correspondant exactement aux mocks du frontend.
 *
 * Usage : node src/scripts/seed.js
 */

require("dotenv").config({ path: require("path").join(__dirname, "../../.env") });

const mongoose = require("mongoose");
const Utilisateur = require("../models/Utilisateur");
const Ticket = require("../models/Ticket");
const HistoriqueTicket = require("../models/HistoriqueTicket");
const PieceJointe = require("../models/PieceJointe");

const COMPTES_DEMO = [
  {
    nom: "Alexandre Martin",
    email: "utilisateur@helpdesk.cloud",
    motDePasse: "demo1234",
    role: "UTILISATEUR",
    actif: true,
    droits: [],
  },
  {
    nom: "Marie Dupont",
    email: "technicien@helpdesk.cloud",
    motDePasse: "demo1234",
    role: "TECHNICIEN",
    actif: true,
    droits: [],
  },
  {
    nom: "Sophie Lefebvre",
    email: "admin@helpdesk.cloud",
    motDePasse: "demo1234",
    role: "ADMINISTRATEUR",
    actif: true,
    droits: ["gestion_comptes", "supervision"],
  },
  {
    nom: "Lucas Bernard",
    email: "technicien2@helpdesk.cloud",
    motDePasse: "demo1234",
    role: "TECHNICIEN",
    actif: true,
    droits: [],
  },
];

async function seed() {
  console.log("Peuplement de la base de données...\n");

  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connecté à MongoDB\n");

  // Nettoyage des collections
  await Promise.all([
    Utilisateur.deleteMany({}),
    Ticket.deleteMany({}),
    HistoriqueTicket.deleteMany({}),
    PieceJointe.deleteMany({}),
  ]);
  console.log("🗑️  Collections nettoyées\n");

  // Création des comptes
  const utilisateurs = {};
  for (const data of COMPTES_DEMO) {
    const u = new Utilisateur(data);
    await u.save();
    utilisateurs[data.email] = u;
    console.log(`Compte créé : ${data.nom} (${data.role})`);
  }

  const alexandre = utilisateurs["utilisateur@helpdesk.cloud"];
  const marie = utilisateurs["technicien@helpdesk.cloud"];
  const lucas = utilisateurs["technicien2@helpdesk.cloud"];

  // Création des tickets de démo
  const ticket1 = await Ticket.create({
    titre: "Impossible d'accéder au VPN",
    description:
      "Depuis ce matin, la connexion VPN échoue avec le code d'erreur 619. J'ai redémarré le poste sans succès.",
    etat: "OUVERT",
    categorie: "réseau",
    utilisateur: alexandre._id,
    technicien: null,
    dateCreation: new Date("2026-11-15T08:30:00.000Z"),
    dateMiseAJour: new Date("2026-11-15T08:30:00.000Z"),
  });

  const ticket2 = await Ticket.create({
    titre: "Écran de veille bloqué",
    description: "L'écran de veille ne se désactive plus après saisie du mot de passe.",
    etat: "EN_COURS",
    categorie: "logiciel",
    utilisateur: alexandre._id,
    technicien: marie._id,
    dateCreation: new Date("2026-11-14T14:00:00.000Z"),
    dateMiseAJour: new Date("2026-11-16T10:00:00.000Z"),
  });

  const ticket3 = await Ticket.create({
    titre: "Imprimante réseau hors service",
    description: "L'imprimante du couloir est inaccessible depuis tous les postes du bureau 204.",
    etat: "RESOLU",
    categorie: "matériel",
    utilisateur: alexandre._id,
    technicien: marie._id,
    dateCreation: new Date("2026-11-10T09:00:00.000Z"),
    dateMiseAJour: new Date("2026-11-12T16:45:00.000Z"),
  });

  const ticket4 = await Ticket.create({
    titre: "Mise à jour logicielle bloquée",
    description: "Windows Update reste bloqué à 34 % depuis 2 jours.",
    etat: "CLOS",
    categorie: "logiciel",
    utilisateur: alexandre._id,
    technicien: lucas._id,
    dateCreation: new Date("2026-11-01T11:00:00.000Z"),
    dateMiseAJour: new Date("2026-11-05T17:00:00.000Z"),
  });

  const ticket5 = await Ticket.create({
    titre: "Accès refusé au dossier partagé Finance",
    description: "Je ne peux plus ouvrir le dossier partagé Finance depuis hier après-midi.",
    etat: "OUVERT",
    categorie: "accès",
    utilisateur: alexandre._id,
    technicien: null,
    dateCreation: new Date("2026-11-17T09:00:00.000Z"),
    dateMiseAJour: new Date("2026-11-17T09:00:00.000Z"),
  });

  console.log("\nTickets créés : 5\n");

  // Historique
  await HistoriqueTicket.create([
    {
      ticket: ticket2._id,
      dateAction: new Date("2026-11-14T14:00:00.000Z"),
      ancienEtat: "OUVERT",
      nouvelEtat: "EN_COURS",
      commentaire: "Prise en charge. Diagnostic en cours.",
      auteur: marie._id,
      auteurNom: "Marie Dupont",
    },
    {
      ticket: ticket3._id,
      dateAction: new Date("2026-11-11T10:00:00.000Z"),
      ancienEtat: "OUVERT",
      nouvelEtat: "EN_COURS",
      commentaire: "Intervention planifiée pour demain.",
      auteur: marie._id,
      auteurNom: "Marie Dupont",
    },
    {
      ticket: ticket3._id,
      dateAction: new Date("2026-11-12T16:45:00.000Z"),
      ancienEtat: "EN_COURS",
      nouvelEtat: "RESOLU",
      commentaire: "Remplacement du câble réseau. Imprimante opérationnelle.",
      auteur: marie._id,
      auteurNom: "Marie Dupont",
    },
    {
      ticket: ticket4._id,
      dateAction: new Date("2026-11-02T09:00:00.000Z"),
      ancienEtat: "OUVERT",
      nouvelEtat: "EN_COURS",
      commentaire: null,
      auteur: lucas._id,
      auteurNom: "Lucas Bernard",
    },
    {
      ticket: ticket4._id,
      dateAction: new Date("2026-11-04T14:00:00.000Z"),
      ancienEtat: "EN_COURS",
      nouvelEtat: "RESOLU",
      commentaire: "Mise à jour effectuée via WSUS.",
      auteur: lucas._id,
      auteurNom: "Lucas Bernard",
    },
    {
      ticket: ticket4._id,
      dateAction: new Date("2026-11-05T17:00:00.000Z"),
      ancienEtat: "RESOLU",
      nouvelEtat: "CLOS",
      commentaire: "Confirmé par l'utilisateur.",
      auteur: lucas._id,
      auteurNom: "Lucas Bernard",
    },
  ]);

  console.log(" Historique créé\n");

  console.log(" Peuplement terminé !");
  console.log("\n Comptes de démo :");
  console.log("   utilisateur@helpdesk.cloud / demo1234  (UTILISATEUR)");
  console.log("   technicien@helpdesk.cloud  / demo1234  (TECHNICIEN)");
  console.log("   admin@helpdesk.cloud       / demo1234  (ADMINISTRATEUR)");
  console.log("   technicien2@helpdesk.cloud / demo1234  (TECHNICIEN)\n");

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Erreur pendant le peuplement :", err);
  process.exit(1);
});
