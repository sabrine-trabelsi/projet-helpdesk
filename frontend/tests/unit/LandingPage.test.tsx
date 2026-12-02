import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import { EspacesSection } from "@/components/landing/EspacesSection";
import { HeroApercuPlateforme } from "@/components/landing/HeroApercuPlateforme";
import HomePage from "@/app/page";

const cookiesMock = vi.fn();
vi.mock("next/headers", () => ({
  cookies: () => cookiesMock(),
}));

const getStatsPubliquesMock = vi.fn();
vi.mock("@/features/tickets/api", () => ({
  getStatsPubliques: () => getStatsPubliquesMock(),
}));

describe("Page d'accueil (Landing Page)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getStatsPubliquesMock.mockResolvedValue({
      OUVERT: 4,
      EN_COURS: 2,
      RESOLU: 7,
      CLOS: 3,
    });
    cookiesMock.mockResolvedValue({
      get: () => undefined,
    });
  });

  it("affiche la barre de navigation avec les liens essentiels et le bouton Se connecter", async () => {
    const user = userEvent.setup();
    render(<LandingNavbar espaceHref={null} />);

    const liensConnexion = screen.getAllByRole("link", { name: /se connecter/i });
    expect(liensConnexion.length).toBeGreaterThanOrEqual(1);
    expect(liensConnexion[0]).toHaveAttribute("href", "/connexion");

    expect(screen.getAllByRole("link", { name: /fonctionnalités/i }).length).toBeGreaterThanOrEqual(
      1,
    );
    expect(screen.getAllByRole("link", { name: /workflow/i }).length).toBeGreaterThanOrEqual(1);

    const toggleMobile = screen.getByRole("button", { name: /ouvrir le menu/i });
    await user.click(toggleMobile);
    expect(screen.getByRole("button", { name: /fermer le menu/i })).toBeInTheDocument();
  });

  it("affiche le bouton Mon espace dans la navbar lorsqu'une session existe", () => {
    render(<LandingNavbar espaceHref="/technicien/tableau-de-bord" />);

    const lienEspace = screen.getByRole("link", { name: /^mon espace$/i });
    expect(lienEspace).toHaveAttribute("href", "/technicien/tableau-de-bord");
  });

  it("permet de basculer entre les espaces Utilisateur, Technicien et Administrateur", async () => {
    const user = userEvent.setup();
    render(<EspacesSection />);

    const panel = screen.getByRole("tabpanel");
    expect(within(panel).getByText(/formulaire guidé par catégorie/i)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /technicien/i }));
    expect(within(panel).getByText(/file d'attente filtrée/i)).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /administrateur/i }));
    expect(within(panel).getByText(/tableau de bord consolidé/i)).toBeInTheDocument();
  });

  it("charge les statistiques publiques dans l'aperçu Hero et permet de sélectionner un ticket", async () => {
    const user = userEvent.setup();
    render(<HeroApercuPlateforme />);

    await waitFor(() => {
      expect(screen.getByText("4")).toBeInTheDocument();
      expect(screen.getByText("7")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /imprimante réseau bureau 204/i }));
    expect(screen.getByText("Lucas Bernard")).toBeInTheDocument();
  });

  it("rend la page d'accueil complète avec le titre principal et les CTA vers /connexion", async () => {
    const jsx = await HomePage();
    render(jsx);

    expect(
      screen.getByRole("heading", { level: 1, name: /pilotez vos incidents it/i }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("7")).toBeInTheDocument();
    });

    const liensConnexion = screen.getAllByRole("link", { name: /se connecter/i });
    expect(liensConnexion.length).toBeGreaterThanOrEqual(2);
    for (const lien of liensConnexion) {
      expect(lien).toHaveAttribute("href", "/connexion");
    }
  });
});
