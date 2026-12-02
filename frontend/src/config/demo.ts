/**
 * Configuration des comptes de démonstration.
 * N'est utilisé que si NEXT_PUBLIC_DEMO_MODE === "true".
 * Ne jamais mettre de vrais identifiants ici.
 */

export interface CompteDemoConfig {
  email: string;
  motDePasse: string;
  nom: string;
  role: "UTILISATEUR" | "TECHNICIEN" | "ADMINISTRATEUR";
  utilisateurId: number;
}

export const COMPTES_DEMO: CompteDemoConfig[] = [
  {
    email: "utilisateur@helpdesk.cloud",
    motDePasse: "demo1234",
    nom: "Alexandre Martin",
    role: "UTILISATEUR",
    utilisateurId: 1,
  },
  {
    email: "technicien@helpdesk.cloud",
    motDePasse: "demo1234",
    nom: "Marie Dupont",
    role: "TECHNICIEN",
    utilisateurId: 2,
  },
  {
    email: "admin@helpdesk.cloud",
    motDePasse: "demo1234",
    nom: "Sophie Lefebvre",
    role: "ADMINISTRATEUR",
    utilisateurId: 3,
  },
];

export const DEMO_MODE = process.env["NEXT_PUBLIC_DEMO_MODE"] === "true";
