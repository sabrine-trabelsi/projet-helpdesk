import { type NextRequest, NextResponse } from "next/server";

const COOKIE_SESSION = "session";

/** Extrait le rôle du cookie de session (jeton base64 factice). */
function getRoleFromCookie(cookie: string | undefined): string | null {
  if (!cookie) return null;
  try {
    const decoded = JSON.parse(Buffer.from(cookie, "base64").toString()) as {
      role?: string;
    };
    return decoded.role ?? null;
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get(COOKIE_SESSION)?.value;
  const aSession = !!sessionCookie;
  const role = getRoleFromCookie(sessionCookie);

  const estPageAccueil = pathname === "/";
  const estPageAuth =
    pathname.startsWith("/connexion") || pathname.startsWith("/mot-de-passe-oublie");

  // Utilisateur non connecté sur une page protégée → connexion
  if (!estPageAccueil && !estPageAuth && !aSession) {
    const url = request.nextUrl.clone();
    url.pathname = "/connexion";
    return NextResponse.redirect(url);
  }

  // Utilisateur connecté sur une page d'authentification → espace rôle
  if (estPageAuth && aSession) {
    const url = request.nextUrl.clone();
    if (role === "TECHNICIEN") url.pathname = "/technicien/tableau-de-bord";
    else if (role === "ADMINISTRATEUR") url.pathname = "/admin/tableau-de-bord";
    else url.pathname = "/mes-tickets";
    return NextResponse.redirect(url);
  }

  // Contrôle d'accès par rôle
  if (aSession) {
    const tentativeAdmin = pathname.startsWith("/admin");
    const tentativeTechnicien = pathname.startsWith("/technicien");
    const tentativeUtilisateur =
      pathname.startsWith("/mes-tickets") || pathname.startsWith("/declarer");

    if (tentativeAdmin && role !== "ADMINISTRATEUR") {
      const url = request.nextUrl.clone();
      url.pathname = role === "TECHNICIEN" ? "/technicien/tableau-de-bord" : "/mes-tickets";
      url.searchParams.set("acces_refuse", "1");
      return NextResponse.redirect(url);
    }

    if (tentativeTechnicien && role !== "TECHNICIEN" && role !== "ADMINISTRATEUR") {
      const url = request.nextUrl.clone();
      url.pathname = "/mes-tickets";
      url.searchParams.set("acces_refuse", "1");
      return NextResponse.redirect(url);
    }

    if (tentativeUtilisateur && role === "TECHNICIEN") {
      // Les techniciens peuvent voir les tickets aussi
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/).*)"],
};
