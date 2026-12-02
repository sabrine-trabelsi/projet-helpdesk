export type EntityId = string | number;

export type RoleUtilisateur = "UTILISATEUR" | "TECHNICIEN" | "ADMINISTRATEUR";

export interface Utilisateur {
  id: EntityId;
  nom: string;
  email: string;
  role: RoleUtilisateur;
  // motDePasse n'est jamais exposé côté frontend
}

export interface Technicien extends Utilisateur {
  role: "TECHNICIEN";
  /** Attribut dérivé calculé par le backend, en lecture seule. */
  nombreTicketsEnCours: number;
}

export interface Administrateur extends Utilisateur {
  role: "ADMINISTRATEUR";
  droits: string[];
}

export interface CompteUtilisateur {
  id: EntityId;
  nom: string;
  email: string;
  role: RoleUtilisateur;
  actif: boolean;
  droits: string[];
  nombreTicketsEnCours?: number;
}

export interface StatsAdmin {
  parEtat: {
    OUVERT: number;
    EN_COURS: number;
    RESOLU: number;
    CLOS: number;
  };
  parTechnicien: Array<{
    technicien: {
      id: EntityId;
      nom: string;
      email: string;
      role: string;
    };
    enCours: number;
    total: number;
  }>;
  ouverts48h: number;
}
