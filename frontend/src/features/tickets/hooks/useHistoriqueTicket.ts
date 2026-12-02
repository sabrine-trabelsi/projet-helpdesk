import { useQuery } from "@tanstack/react-query";
import { getHistoriqueTicket } from "../api";
import type { EntityId } from "@/types";

export function useHistoriqueTicket(ticketId: EntityId) {
  return useQuery({
    queryKey: ["historique", String(ticketId)],
    queryFn: () => getHistoriqueTicket(ticketId),
    enabled: Boolean(ticketId),
  });
}
