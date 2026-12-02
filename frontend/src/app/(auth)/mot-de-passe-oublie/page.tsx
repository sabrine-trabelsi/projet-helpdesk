import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Mot de passe oublié",
};

export default function MotDePasseOubliePage() {
  return (
    <div className="border-border bg-card space-y-4 rounded-lg border p-8 text-center shadow-sm">
      <div className="flex justify-center">
        <span className="bg-primary/10 text-primary flex h-14 w-14 items-center justify-center rounded-full text-2xl">
          ✉
        </span>
      </div>
      <h1 className="text-foreground text-xl font-bold">Réinitialisation du mot de passe</h1>
      <p className="text-muted-foreground mx-auto max-w-sm text-sm">
        Contactez votre administrateur système ou envoyez un e-mail à{" "}
        <a
          href="mailto:support@helpdesk.cloud"
          className="text-primary font-medium hover:underline"
        >
          support@helpdesk.cloud
        </a>{" "}
        pour réinitialiser votre mot de passe.
      </p>
      <div className="flex flex-col items-center gap-2">
        <Link
          href="/connexion"
          className="text-primary inline-flex items-center gap-2 text-sm font-medium hover:underline"
        >
          ← Retour à la connexion
        </Link>
        <Link
          href="/"
          className="text-muted-foreground hover:text-foreground text-xs hover:underline"
        >
          Retour à l&apos;accueil
        </Link>
      </div>
    </div>
  );
}
