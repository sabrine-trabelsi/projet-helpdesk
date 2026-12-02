import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

function creerSession(role: "UTILISATEUR" | "TECHNICIEN" | "ADMINISTRATEUR"): string {
  return Buffer.from(
    JSON.stringify({ id: "6b0ea92176202df621b77eb0", role, nom: "Test" }),
  ).toString("base64");
}

describe("Proxy de navigation HelpDesk Cloud", () => {
  it("laisse passer l'accès public à la page d'accueil / sans redirection vers /connexion", () => {
    const req = new NextRequest("http://localhost:3000/");
    const res = proxy(req);

    expect(res.headers.get("location")).toBeNull();
    expect(res.status).toBe(200);
  });

  it("laisse la page d'accueil / accessible même avec une session active", () => {
    const req = new NextRequest("http://localhost:3000/", {
      headers: { cookie: `session=${creerSession("UTILISATEUR")}` },
    });
    const res = proxy(req);

    expect(res.headers.get("location")).toBeNull();
    expect(res.status).toBe(200);
  });

  it("redirige un visiteur non connecté vers /connexion sur une route protégée", () => {
    const req = new NextRequest("http://localhost:3000/mes-tickets");
    const res = proxy(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/connexion");
  });

  it("redirige un utilisateur connecté depuis /connexion vers son espace métier", () => {
    const req = new NextRequest("http://localhost:3000/connexion", {
      headers: { cookie: `session=${creerSession("ADMINISTRATEUR")}` },
    });
    const res = proxy(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/admin/tableau-de-bord");
  });
});
