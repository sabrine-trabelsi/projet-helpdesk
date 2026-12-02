import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import { renderWithQueryClient } from "../utils/test-utils";
import { ListeTickets } from "@/features/tickets/components/ListeTickets";
import * as api from "@/features/tickets/api";
import type { TicketComplet } from "@/mocks/store";

vi.mock("@/features/tickets/api");

const ticketsMock: TicketComplet[] = [
  {
    id: 101,
    titre: "Problème d'accès Outlook",
    description: "Impossible d'envoyer des e-mails depuis ce matin.",
    etat: "OUVERT",
    categorie: "logiciel",
    dateCreation: "2026-11-18T10:00:00.000Z",
    dateMiseAJour: "2026-11-18T10:00:00.000Z",
    utilisateurId: 1,
    technicienId: null,
  },
  {
    id: 102,
    titre: "Clavier défectueux",
    description: "La touche espace ne répond plus.",
    etat: "EN_COURS",
    categorie: "matériel",
    dateCreation: "2026-11-17T15:00:00.000Z",
    dateMiseAJour: "2026-11-18T08:00:00.000Z",
    utilisateurId: 1,
    technicienId: 2,
  },
];

describe("ListeTickets", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("affiche l'indicateur de chargement au montage", () => {
    vi.mocked(api.getTickets).mockReturnValue(new Promise(() => {})); // promesse en attente
    renderWithQueryClient(<ListeTickets utilisateurId={1} />);

    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
  });

  it("affiche la liste des tickets et leurs badges lorsque les données sont chargées", async () => {
    vi.mocked(api.getTickets).mockResolvedValue(ticketsMock);
    renderWithQueryClient(<ListeTickets utilisateurId={1} />);

    await waitFor(() => {
      expect(screen.getByText("Problème d'accès Outlook")).toBeInTheDocument();
      expect(screen.getByText("Clavier défectueux")).toBeInTheDocument();
    });

    expect(screen.getByText("Ouvert")).toBeInTheDocument();
    expect(screen.getByText("En cours")).toBeInTheDocument();
  });

  it("affiche l'état vide lorsqu'aucun ticket n'est renvoyé", async () => {
    vi.mocked(api.getTickets).mockResolvedValue([]);
    renderWithQueryClient(<ListeTickets utilisateurId={1} />);

    await waitFor(() => {
      expect(screen.getByText("Aucun incident déclaré")).toBeInTheDocument();
    });

    expect(
      screen.getByText("Vous n'avez actuellement aucun ticket d'incident en cours ou archivé."),
    ).toBeInTheDocument();
  });

  it("affiche l'état d'erreur avec un bouton réessayer en cas d'échec de l'API", async () => {
    vi.mocked(api.getTickets).mockRejectedValue(new Error("Serveur indisponible"));
    renderWithQueryClient(<ListeTickets utilisateurId={1} />);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    expect(screen.getByText("Impossible de charger vos tickets")).toBeInTheDocument();
    expect(screen.getByText("Serveur indisponible")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /réessayer/i })).toBeInTheDocument();
  });
});
