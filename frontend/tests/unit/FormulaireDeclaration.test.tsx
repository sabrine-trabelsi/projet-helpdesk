import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithQueryClient } from "../utils/test-utils";
import { FormulaireDeclaration } from "@/features/tickets/components/FormulaireDeclaration";
import * as api from "@/features/tickets/api";

vi.mock("@/features/tickets/api");

const pushMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: vi.fn(),
  }),
}));

describe("FormulaireDeclaration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("affiche les champs requis et les indications WCAG", () => {
    renderWithQueryClient(<FormulaireDeclaration utilisateurId={1} />);

    expect(screen.getByLabelText(/titre de l'incident/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description détaillée/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /déclarer l'incident/i })).toBeInTheDocument();
  });

  it("bloque la soumission et affiche les erreurs Zod si les champs sont trop courts ou vides", async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<FormulaireDeclaration utilisateurId={1} />);

    const boutonSoumettre = screen.getByRole("button", { name: /déclarer l'incident/i });
    await user.click(boutonSoumettre);

    await waitFor(() => {
      expect(
        screen.getByText("Le titre doit comporter au moins 5 caractères."),
      ).toBeInTheDocument();
      expect(
        screen.getByText("La description doit comporter au moins 20 caractères."),
      ).toBeInTheDocument();
    });

    expect(api.createTicket).not.toHaveBeenCalled();
  });
});
