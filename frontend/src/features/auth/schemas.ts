import { z } from "zod";

export const ConnexionSchema = z.object({
  email: z
    .string()
    .min(1, "L'adresse e-mail est requise.")
    .email("Veuillez saisir une adresse e-mail valide."),
  motDePasse: z.string().min(1, "Le mot de passe est requis."),
});

export type ConnexionValues = z.infer<typeof ConnexionSchema>;
