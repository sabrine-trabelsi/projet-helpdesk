import { useMutation, useQueryClient } from "@tanstack/react-query";
import { prendreEnChargeTicket } from "../api";
import type { EntityId } from "@/types";

export function usePrendreEnCharge(technicienId: EntityId, technicienNom: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ticketId: EntityId) =>
      prendreEnChargeTicket(ticketId, technicienId, technicienNom),
    onSuccess: (_, ticketId) => {
      void queryClient.invalidateQueries({ queryKey: ["tickets"] });
      void queryClient.invalidateQueries({ queryKey: ["ticket", String(ticketId)] });
      void queryClient.invalidateQueries({ queryKey: ["historique", String(ticketId)] });
    },
  });
}
