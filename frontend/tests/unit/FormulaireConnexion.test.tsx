import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ConnexionPage from "@/app/(auth)/connexion/page";

const pushMock = vi.fn();
const refreshMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
  }),
}));

describe("FormulaireConnexion", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("affiche les champs e-mail, mot de passe et le bouton de connexion", () => {
    render(<ConnexionPage />);

    expect(screen.getByLabelText(/adresse e-mail/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^mot de passe$/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^se connecter$/i })).toBeInTheDocument();
  });

  it("valide les champs requis avec Zod en cas de soumission vide", async () => {
    const user = userEvent.setup();
    render(<ConnexionPage />);

    const bouton = screen.getByRole("button", { name: /^se connecter$/i });
    await user.click(bouton);

    await waitFor(() => {
      expect(screen.getByText("L'adresse e-mail est requise.")).toBeInTheDocument();
      expect(screen.getByText("Le mot de passe est requis.")).toBeInTheDocument();
    });
  });

  it("affiche une erreur pour une adresse e-mail invalide", async () => {
    const user = userEvent.setup();
    render(<ConnexionPage />);

    const inputEmail = screen.getByLabelText(/adresse e-mail/i);
    await user.type(inputEmail, "format-invalide");

    const bouton = screen.getByRole("button", { name: /^se connecter$/i });
    await user.click(bouton);

    await waitFor(() => {
      expect(screen.getByText("Veuillez saisir une adresse e-mail valide.")).toBeInTheDocument();
    });
  });

  it("affiche une alerte d'erreur si l'API de connexion renvoie un échec", async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ message: "Identifiants incorrects." }),
    });

    render(<ConnexionPage />);

    await user.type(screen.getByLabelText(/adresse e-mail/i), "test@helpdesk.cloud");
    await user.type(screen.getByLabelText(/^mot de passe$/i), "mauvaismdp");
    await user.click(screen.getByRole("button", { name: /^se connecter$/i }));

    await waitFor(() => {
      const alerte = screen.getByRole("alert");
      expect(alerte).toBeInTheDocument();
      expect(screen.getByText("Identifiants incorrects.")).toBeInTheDocument();
    });
  });
});
