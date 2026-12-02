"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BoutonDeconnexionProps {
  variante?: "header" | "sidebar";
}

export function BoutonDeconnexion({ variante = "header" }: BoutonDeconnexionProps) {
  const router = useRouter();

  const handleDeconnexion = async () => {
    await fetch("/api/auth/deconnexion", { method: "POST" });
    router.push("/connexion");
    router.refresh();
  };

  if (variante === "sidebar") {
    return (
      <button
        type="button"
        onClick={() => void handleDeconnexion()}
        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors"
        aria-label="Se déconnecter"
      >
        <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Se déconnecter
      </button>
    );
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => void handleDeconnexion()}
      className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 gap-2"
      aria-label="Se déconnecter"
    >
      <LogOut className="h-4 w-4" aria-hidden="true" />
      <span className="hidden sm:inline">Déconnexion</span>
    </Button>
  );
}
