import { z } from "zod";

export const CATEGORIES = ["matériel", "logiciel", "réseau", "accès", "autre"] as const;
export type Categorie = (typeof CATEGORIES)[number];

export const DeclarationTicketSchema = z.object({
  titre: z
    .string()
    .min(5, "Le titre doit comporter au moins 5 caractères.")
    .max(150, "Le titre ne peut pas dépasser 150 caractères."),
  description: z
    .string()
    .min(20, "La description doit comporter au moins 20 caractères.")
    .max(2000, "La description ne peut pas dépasser 2 000 caractères."),
  categorie: z.enum(CATEGORIES, { message: "Veuillez sélectionner une catégorie." }),
});

export type DeclarationTicketValues = z.infer<typeof DeclarationTicketSchema>;

export const ChangementEtatSchema = z.object({
  nouvelEtat: z.enum(["OUVERT", "EN_COURS", "RESOLU", "CLOS"]),
  commentaire: z.string().min(1, "Un commentaire est requis pour ce changement d'état."),
});

export type ChangementEtatValues = z.infer<typeof ChangementEtatSchema>;
