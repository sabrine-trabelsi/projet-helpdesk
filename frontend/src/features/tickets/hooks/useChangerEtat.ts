import { useMutation, useQueryClient } from "@tanstack/react-query";
import { changerEtatTicket } from "../api";
import type { ChangementEtatValues } from "../schemas";
import type { EntityId } from "@/types";

export function useChangerEtat(ticketId: EntityId, auteurNom: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ChangementEtatValues) => changerEtatTicket(ticketId, data, auteurNom),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["tickets"] });
      void queryClient.invalidateQueries({ queryKey: ["ticket", String(ticketId)] });
      void queryClient.invalidateQueries({ queryKey: ["historique", String(ticketId)] });
    },
  });
}
