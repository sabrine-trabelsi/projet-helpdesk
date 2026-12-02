import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "HelpDesk Cloud", template: "%s | HelpDesk Cloud" },
  description: "Plateforme de gestion de tickets d'incidents informatiques.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <body className="bg-background min-h-screen antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
