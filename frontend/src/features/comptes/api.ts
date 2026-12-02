import { store } from "@/mocks/store";
import type { CompteUtilisateur, EntityId } from "@/types";
import { apiClient } from "@/lib/apiClient";
import type { CreerCompteValues } from "./schemas";

const USE_MOCKS = process.env["NEXT_PUBLIC_USE_MOCKS"] === "true";

function latence(min = 250, max = 500): Promise<void> {
  const ms = min + Math.random() * (max - min);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getComptes(): Promise<CompteUtilisateur[]> {
  if (USE_MOCKS) {
    await latence();
    return store.getComptes();
  }
  return apiClient<CompteUtilisateur[]>("/api/comptes");
}

export async function creerCompte(data: CreerCompteValues): Promise<CompteUtilisateur> {
  if (USE_MOCKS) {
    await latence();
    return store.creerCompte({
      ...data,
      actif: true,
      droits: data.droits ?? [],
    });
  }
  return apiClient<CompteUtilisateur>("/api/comptes", { method: "POST", body: data });
}

export async function modifierCompte(
  id: EntityId,
  data: Partial<CompteUtilisateur>,
): Promise<CompteUtilisateur> {
  if (USE_MOCKS) {
    await latence();
    const updated = store.modifierCompte(id, data);
    if (!updated) throw new Error("Compte introuvable.");
    return updated;
  }
  return apiClient<CompteUtilisateur>(`/api/comptes/${id}`, { method: "PATCH", body: data });
}

export async function reinitialiserMotDePasseCompte(
  id: EntityId,
  nouveauMotDePasse: string,
): Promise<{ succes: boolean; message: string }> {
  if (USE_MOCKS) {
    await latence();
    return { succes: true, message: "Mot de passe réinitialisé avec succès." };
  }
  return apiClient<{ succes: boolean; message: string }>(`/api/comptes/${id}/reinitialiser-mdp`, {
    method: "PATCH",
    body: { nouveauMotDePasse },
  });
}

export async function supprimerCompte(id: EntityId): Promise<void> {
  if (USE_MOCKS) {
    await latence();
    return;
  }
  await apiClient<void>(`/api/comptes/${id}`, { method: "DELETE" });
}
