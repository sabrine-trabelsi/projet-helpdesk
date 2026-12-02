import { useQuery } from "@tanstack/react-query";
import { getPiecesJointes } from "../api";
import type { EntityId } from "@/types";

export function usePiecesJointes(ticketId: EntityId) {
  return useQuery({
    queryKey: ["piecesJointes", String(ticketId)],
    queryFn: () => getPiecesJointes(ticketId),
    enabled: Boolean(ticketId),
  });
}
