import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateTicket, deleteTicket } from "../api";
import type { DeclarationTicketValues } from "../schemas";
import type { EntityId } from "@/types";

export function useUpdateTicket(ticketId: EntityId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<DeclarationTicketValues>) => updateTicket(ticketId, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["tickets"] });
      void queryClient.invalidateQueries({ queryKey: ["ticket", String(ticketId)] });
    },
  });
}

export function useDeleteTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ticketId: EntityId) => deleteTicket(ticketId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
}
