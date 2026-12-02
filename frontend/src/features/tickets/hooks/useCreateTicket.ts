import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTicket } from "../api";
import type { DeclarationTicketValues } from "../schemas";
import type { EntityId } from "@/types";

export function useCreateTicket(utilisateurId: EntityId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: DeclarationTicketValues) => createTicket(data, utilisateurId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
}
