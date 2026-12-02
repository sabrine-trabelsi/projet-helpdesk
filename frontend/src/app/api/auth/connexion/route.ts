import { NextResponse, type NextRequest } from "next/server";
import { COMPTES_DEMO } from "@/config/demo";
import type { ConnexionValues } from "@/features/auth/schemas";

const USE_MOCKS = process.env["NEXT_PUBLIC_USE_MOCKS"] === "true";
const API_URL = process.env["NEXT_PUBLIC_API_URL"] ?? "http://localhost:5001";

function extraireSessionCookie(setCookieHeader: string | null): string | null {
  if (!setCookieHeader) return null;
  const match = setCookieHeader.match(/(?:^|,\s*)session=([^;]+)/);
  return match ? decodeURIComponent(match[1]!) : null;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ConnexionValues;

    if (!USE_MOCKS) {
      const backendRes = await fetch(`${API_URL}/api/auth/connexion`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = (await backendRes.json().catch(() => ({
        succes: false,
        message: "Réponse invalide du serveur d'authentification.",
      }))) as {
        succes?: boolean;
        role?: string;
        message?: string;
        utilisateur?: { id: string; nom: string; email: string; role: string };
      };

      if (!backendRes.ok) {
        return NextResponse.json(
          {
            succes: false,
            message:
              data.message ??
              "Identifiants invalides. Vérifiez votre e-mail et votre mot de passe.",
          },
          { status: backendRes.status },
        );
      }

      const tokenDepuisBackend = extraireSessionCookie(backendRes.headers.get("set-cookie"));
      const sessionToken =
        tokenDepuisBackend ??
        Buffer.from(
          JSON.stringify({
            id: data.utilisateur?.id,
            role: data.utilisateur?.role ?? data.role,
            nom: data.utilisateur?.nom,
          }),
        ).toString("base64");

      const response = NextResponse.json(data, { status: 200 });
      response.cookies.set("session", sessionToken, {
        httpOnly: true,
        secure: process.env["NODE_ENV"] === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });

      return response;
    }

    // ─── Mode mock ────────────────────────────────────────────────────────────
    const { email, motDePasse } = body;
    const compte = COMPTES_DEMO.find((c) => c.email === email && c.motDePasse === motDePasse);

    if (!compte) {
      return NextResponse.json(
        {
          succes: false,
          message: "Identifiants invalides. Vérifiez votre e-mail et votre mot de passe.",
        },
        { status: 401 },
      );
    }

    const tokenFactice = Buffer.from(
      JSON.stringify({ id: compte.utilisateurId, role: compte.role, nom: compte.nom }),
    ).toString("base64");

    const response = NextResponse.json({
      succes: true,
      role: compte.role,
      utilisateur: {
        id: compte.utilisateurId,
        nom: compte.nom,
        email: compte.email,
        role: compte.role,
      },
    });

    response.cookies.set("session", tokenFactice, {
      httpOnly: true,
      secure: process.env["NODE_ENV"] === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json(
      { succes: false, message: "Impossible de joindre le serveur d'authentification." },
      { status: 500 },
    );
  }
}
