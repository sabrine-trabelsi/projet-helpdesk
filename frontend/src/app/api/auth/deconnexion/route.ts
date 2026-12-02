import { NextResponse } from "next/server";

const USE_MOCKS = process.env["NEXT_PUBLIC_USE_MOCKS"] === "true";
const API_URL = process.env["NEXT_PUBLIC_API_URL"] ?? "http://localhost:5001";

export async function POST() {
  if (!USE_MOCKS) {
    await fetch(`${API_URL}/api/auth/deconnexion`, { method: "POST" }).catch(() => null);
  }

  const response = NextResponse.json({ succes: true });
  response.cookies.set("session", "", {
    httpOnly: true,
    secure: process.env["NODE_ENV"] === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
