/**
 * Magasin de données en mémoire (singleton).
 * Simule la persistance serveur pendant le mode mock.
 * Toute action qui modifie les données passe par ce module.
 * Les composants n'importent jamais ce fichier directement :
 * ils passent par features/<domaine>/api.ts.
 */

import type {
  HistoriqueTicket,
  PieceJointe,
  TicketComplet,
  CategorieTicket,
  CompteUtilisateur,
  EntityId,
} from "@/types";
import type { EtatTicket } from "@/types/ticket";

export type { CategorieTicket, TicketComplet, CompteUtilisateur };

// ─── Données initiales ────────────────────────────────────────────────────────

const comptes: CompteUtilisateur[] = [
  {
    id: 1,
    nom: "Alexandre Martin",
    email: "utilisateur@helpdesk.cloud",
    role: "UTILISATEUR",
    actif: true,
    droits: [],
  },
  {
    id: 2,
    nom: "Marie Dupont",
    email: "technicien@helpdesk.cloud",
    role: "TECHNICIEN",
    actif: true,
    droits: [],
  },
  {
    id: 3,
    nom: "Sophie Lefebvre",
    email: "admin@helpdesk.cloud",
    role: "ADMINISTRATEUR",
    actif: true,
    droits: ["gestion_comptes", "supervision"],
  },
  {
    id: 4,
    nom: "Lucas Bernard",
    email: "technicien2@helpdesk.cloud",
    role: "TECHNICIEN",
    actif: true,
    droits: [],
  },
];

const tickets: TicketComplet[] = [
  {
    id: 1,
    titre: "Impossible d'accéder au VPN",
    description:
      "Depuis ce matin, la connexion VPN échoue avec le code d'erreur 619. J'ai redémarré le poste sans succès.",
    etat: "OUVERT",
    categorie: "réseau",
    dateCreation: "2026-11-15T08:30:00.000Z",
    dateMiseAJour: "2026-11-15T08:30:00.000Z",
    utilisateurId: 1,
    technicienId: null,
  },
  {
    id: 2,
    titre: "Écran de veille bloqué",
    description: "L'écran de veille ne se désactive plus après saisie du mot de passe.",
    etat: "EN_COURS",
    categorie: "logiciel",
    dateCreation: "2026-11-14T14:00:00.000Z",
    dateMiseAJour: "2026-11-16T10:00:00.000Z",
    utilisateurId: 1,
    technicienId: 2,
  },
  {
    id: 3,
    titre: "Imprimante réseau hors service",
    description: "L'imprimante du couloir est inaccessible depuis tous les postes du bureau 204.",
    etat: "RESOLU",
    categorie: "matériel",
    dateCreation: "2026-11-10T09:00:00.000Z",
    dateMiseAJour: "2026-11-12T16:45:00.000Z",
    utilisateurId: 1,
    technicienId: 2,
  },
  {
    id: 4,
    titre: "Mise à jour logicielle bloquée",
    description: "Windows Update reste bloqué à 34 % depuis 2 jours.",
    etat: "CLOS",
    categorie: "logiciel",
    dateCreation: "2026-11-01T11:00:00.000Z",
    dateMiseAJour: "2026-11-05T17:00:00.000Z",
    utilisateurId: 1,
    technicienId: 4,
  },
  {
    id: 5,
    titre: "Accès refusé au dossier partagé Finance",
    description: "Je ne peux plus ouvrir le dossier partagé Finance depuis hier après-midi.",
    etat: "OUVERT",
    categorie: "accès",
    dateCreation: "2026-11-17T09:00:00.000Z",
    dateMiseAJour: "2026-11-17T09:00:00.000Z",
    utilisateurId: 1,
    technicienId: null,
  },
];

const historique: Record<string, HistoriqueTicket[]> = {
  2: [
    {
      id: 1,
      ticketId: 2,
      dateAction: "2026-11-14T14:00:00.000Z",
      ancienEtat: "OUVERT",
      nouvelEtat: "EN_COURS",
      commentaire: "Prise en charge. Diagnostic en cours.",
      auteurNom: "Marie Dupont",
    },
  ],
  3: [
    {
      id: 2,
      ticketId: 3,
      dateAction: "2026-11-11T10:00:00.000Z",
      ancienEtat: "OUVERT",
      nouvelEtat: "EN_COURS",
      commentaire: "Intervention planifiée pour demain.",
      auteurNom: "Marie Dupont",
    },
    {
      id: 3,
      ticketId: 3,
      dateAction: "2026-11-12T16:45:00.000Z",
      ancienEtat: "EN_COURS",
      nouvelEtat: "RESOLU",
      commentaire: "Remplacement du câble réseau. Imprimante opérationnelle.",
      auteurNom: "Marie Dupont",
    },
  ],
  4: [
    {
      id: 4,
      ticketId: 4,
      dateAction: "2026-11-02T09:00:00.000Z",
      ancienEtat: "OUVERT",
      nouvelEtat: "EN_COURS",
      commentaire: null,
      auteurNom: "Lucas Bernard",
    },
    {
      id: 5,
      ticketId: 4,
      dateAction: "2026-11-04T14:00:00.000Z",
      ancienEtat: "EN_COURS",
      nouvelEtat: "RESOLU",
      commentaire: "Mise à jour effectuée via WSUS.",
      auteurNom: "Lucas Bernard",
    },
    {
      id: 6,
      ticketId: 4,
      dateAction: "2026-11-05T17:00:00.000Z",
      ancienEtat: "RESOLU",
      nouvelEtat: "CLOS",
      commentaire: "Confirmé par l'utilisateur.",
      auteurNom: "Lucas Bernard",
    },
  ],
};

const piecesJointes: Record<string, PieceJointe[]> = {
  1: [{ id: 1, nomFichier: "capture_erreur_619.png", typeMime: "image/png", taille: 142000 }],
};

let _prochainIdTicket = tickets.length + 1;
let _prochainIdHistorique = 7;
let _prochainIdPieceJointe = 2;
let _prochainIdCompte = comptes.length + 1;

// ─── Transitions autorisées ──────────────────────────────────────────────────

export const TRANSITIONS_AUTORISEES: Record<EtatTicket, EtatTicket[]> = {
  OUVERT: ["EN_COURS"],
  EN_COURS: ["RESOLU"],
  RESOLU: ["CLOS"],
  CLOS: [],
};

// ─── API du magasin ───────────────────────────────────────────────────────────

export const store = {
  // Tickets
  getTickets: () => [...tickets],
  getTicket: (id: EntityId) => tickets.find((t) => String(t.id) === String(id)) ?? null,
  getTicketsByUtilisateur: (utilisateurId: EntityId) =>
    tickets.filter((t) => String(t.utilisateurId) === String(utilisateurId)),
  getTicketsOuverts: () => tickets.filter((t) => t.etat === "OUVERT"),
  getTicketsDuTechnicien: (technicienId: EntityId) =>
    tickets.filter((t) => String(t.technicienId) === String(technicienId)),

  createTicket: (data: {
    titre: string;
    description: string;
    categorie: CategorieTicket;
    utilisateurId: EntityId;
  }): TicketComplet => {
    const nouveau: TicketComplet = {
      id: _prochainIdTicket++,
      titre: data.titre,
      description: data.description,
      categorie: data.categorie,
      etat: "OUVERT",
      dateCreation: new Date().toISOString(),
      dateMiseAJour: new Date().toISOString(),
      utilisateurId: data.utilisateurId,
      technicienId: null,
    };
    tickets.unshift(nouveau);
    return nouveau;
  },

  prendreEnCharge: (
    ticketId: EntityId,
    technicienId: EntityId,
    technicienNom: string,
  ): TicketComplet | null => {
    const ticket = tickets.find((t) => String(t.id) === String(ticketId));
    if (!ticket || ticket.etat !== "OUVERT") return null;

    ticket.etat = "EN_COURS";
    ticket.technicienId = technicienId;
    ticket.dateMiseAJour = new Date().toISOString();

    const key = String(ticketId);
    if (!historique[key]) historique[key] = [];
    historique[key]!.push({
      id: _prochainIdHistorique++,
      ticketId,
      dateAction: new Date().toISOString(),
      ancienEtat: "OUVERT",
      nouvelEtat: "EN_COURS",
      commentaire: "Ticket pris en charge.",
      auteurNom: technicienNom,
    });

    return ticket;
  },

  changerEtat: (
    ticketId: EntityId,
    nouvelEtat: EtatTicket,
    commentaire: string,
    auteurNom: string,
  ): TicketComplet | null => {
    const ticket = tickets.find((t) => String(t.id) === String(ticketId));
    if (!ticket) return null;

    const ancienEtat = ticket.etat;
    const transitions = TRANSITIONS_AUTORISEES[ancienEtat];
    if (!transitions.includes(nouvelEtat)) return null;

    ticket.etat = nouvelEtat;
    ticket.dateMiseAJour = new Date().toISOString();

    const key = String(ticketId);
    if (!historique[key]) historique[key] = [];
    historique[key]!.push({
      id: _prochainIdHistorique++,
      ticketId,
      dateAction: new Date().toISOString(),
      ancienEtat,
      nouvelEtat,
      commentaire: commentaire || null,
      auteurNom,
    });

    return ticket;
  },

  // Historique
  getHistorique: (ticketId: EntityId): HistoriqueTicket[] => historique[String(ticketId)] ?? [],

  // Pièces jointes
  getPiecesJointes: (ticketId: EntityId): PieceJointe[] => piecesJointes[String(ticketId)] ?? [],
  ajouterPieceJointe: (ticketId: EntityId, piece: Omit<PieceJointe, "id">): PieceJointe => {
    const nouvelle: PieceJointe = { id: _prochainIdPieceJointe++, ...piece };
    const key = String(ticketId);
    if (!piecesJointes[key]) piecesJointes[key] = [];
    piecesJointes[key]!.push(nouvelle);
    return nouvelle;
  },

  // Comptes
  getComptes: (): CompteUtilisateur[] => [...comptes],
  getCompte: (id: EntityId) => comptes.find((c) => String(c.id) === String(id)) ?? null,
  creerCompte: (data: Omit<CompteUtilisateur, "id">): CompteUtilisateur => {
    const compte: CompteUtilisateur = { id: _prochainIdCompte++, ...data };
    comptes.push(compte);
    return compte;
  },
  modifierCompte: (id: EntityId, data: Partial<CompteUtilisateur>): CompteUtilisateur | null => {
    const index = comptes.findIndex((c) => String(c.id) === String(id));
    if (index === -1) return null;
    const updated = { ...comptes[index]!, ...data };
    comptes[index] = updated;
    return updated;
  },

  // Stats admin
  getStats: () => ({
    parEtat: {
      OUVERT: tickets.filter((t) => t.etat === "OUVERT").length,
      EN_COURS: tickets.filter((t) => t.etat === "EN_COURS").length,
      RESOLU: tickets.filter((t) => t.etat === "RESOLU").length,
      CLOS: tickets.filter((t) => t.etat === "CLOS").length,
    },
    parTechnicien: comptes
      .filter((c) => c.role === "TECHNICIEN")
      .map((tech) => ({
        technicien: tech,
        enCours: tickets.filter((t) => t.technicienId === tech.id && t.etat === "EN_COURS").length,
        total: tickets.filter((t) => t.technicienId === tech.id).length,
      })),
    ouverts48h: tickets.filter((t) => {
      if (t.etat !== "OUVERT") return false;
      const age = Date.now() - new Date(t.dateCreation).getTime();
      return age > 48 * 60 * 60 * 1000;
    }).length,
  }),
};
