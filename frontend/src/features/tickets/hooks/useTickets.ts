import { useQuery } from "@tanstack/react-query";
import { getTickets, getTicket, getAllTickets } from "../api";
import type { EntityId } from "@/types";

export function useTickets(utilisateurId: EntityId) {
  return useQuery({
    queryKey: ["tickets", "utilisateur", String(utilisateurId)],
    queryFn: () => getTickets(utilisateurId),
    enabled: Boolean(utilisateurId),
  });
}

export function useTicket(id: EntityId) {
  return useQuery({
    queryKey: ["ticket", String(id)],
    queryFn: () => getTicket(id),
    enabled: Boolean(id),
  });
}

export function useAllTickets() {
  return useQuery({
    queryKey: ["tickets", "all"],
    queryFn: () => getAllTickets(),
  });
}
