import { z } from "zod";

export const ROLES = ["UTILISATEUR", "TECHNICIEN", "ADMINISTRATEUR"] as const;

export const CreerCompteSchema = z.object({
  nom: z
    .string()
    .min(2, "Le nom doit comporter au moins 2 caractères.")
    .max(100, "Le nom ne peut pas dépasser 100 caractères."),
  email: z
    .string()
    .email("Adresse e-mail invalide.")
    .max(150, "L'adresse e-mail ne peut pas dépasser 150 caractères."),
  role: z.enum(ROLES, { message: "Veuillez sélectionner un rôle." }),
  droits: z.array(z.string()),
});

export type CreerCompteValues = z.infer<typeof CreerCompteSchema>;
