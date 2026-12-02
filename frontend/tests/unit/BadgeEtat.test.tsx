import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BadgeEtat } from "@/components/BadgeEtat";
import type { EtatTicket } from "@/types";

describe("BadgeEtat", () => {
  const etats: Array<{ etat: EtatTicket; libelleAttendu: string }> = [
    { etat: "OUVERT", libelleAttendu: "Ouvert" },
    { etat: "EN_COURS", libelleAttendu: "En cours" },
    { etat: "RESOLU", libelleAttendu: "Résolu" },
    { etat: "CLOS", libelleAttendu: "Clos" },
  ];

  it.each(etats)(
    "affiche correctement l'état $etat avec le libellé '$libelleAttendu'",
    ({ etat, libelleAttendu }) => {
      render(<BadgeEtat etat={etat} />);

      const badge = screen.getByText(libelleAttendu);
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveAttribute("aria-label", `État : ${libelleAttendu}`);
    },
  );
});
