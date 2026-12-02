import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getComptes,
  creerCompte,
  modifierCompte,
  reinitialiserMotDePasseCompte,
  supprimerCompte,
} from "../api";
import type { CreerCompteValues } from "../schemas";
import type { CompteUtilisateur, EntityId } from "@/types";

export function useComptes() {
  return useQuery({
    queryKey: ["comptes"],
    queryFn: () => getComptes(),
  });
}

export function useCreerCompte() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreerCompteValues) => creerCompte(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["comptes"] });
    },
  });
}

export function useModifierCompte() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: EntityId; data: Partial<CompteUtilisateur> }) =>
      modifierCompte(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["comptes"] });
    },
  });
}

export function useReinitialiserMotDePasse() {
  return useMutation({
    mutationFn: ({ id, nouveauMotDePasse }: { id: EntityId; nouveauMotDePasse: string }) =>
      reinitialiserMotDePasseCompte(id, nouveauMotDePasse),
  });
}

export function useSupprimerCompte() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: EntityId) => supprimerCompte(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["comptes"] });
    },
  });
}
