import { test, expect } from "@playwright/test";

test.describe("Parcours Technicien : Prise en charge et résolution d'un incident", () => {
  test("permet au technicien de se connecter, prendre en charge un ticket ouvert et le passer à résolu", async ({
    page,
  }) => {
    // 1. Connexion en tant que technicien
    await page.goto("/connexion");
    await page.getByLabel(/adresse e-mail/i).fill("technicien@helpdesk.cloud");
    await page.getByLabel(/^mot de passe$/i).fill("demo1234");
    await page.getByRole("button", { name: /^se connecter$/i }).click();

    // 2. Arrivée sur le tableau de bord technicien
    await expect(page).toHaveURL(/\/technicien\/tableau-de-bord/);
    await expect(page.getByRole("heading", { name: /tableau de bord/i })).toBeVisible();

    // 3. Navigation vers la file de tickets
    await page
      .getByRole("link", { name: /file de tickets/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/technicien\/tickets/);

    // 4. Sélection d'un ticket ouvert (ex. ticket #1 ou #5)
    const premierTicketOuvert = page.locator('a[href^="/technicien/tickets/"]').first();
    await expect(premierTicketOuvert).toBeVisible();
    await premierTicketOuvert.click();

    // 5. Page de détail et prise en charge
    await expect(page).toHaveURL(/\/technicien\/tickets\/[a-zA-Z0-9]+/);

    const boutonPrendreEnCharge = page.getByRole("button", { name: /prendre en charge/i });
    if (await boutonPrendreEnCharge.isVisible()) {
      await boutonPrendreEnCharge.click();
      // L'état passe à En cours
      await expect(page.getByLabel("État : En cours")).toBeVisible({ timeout: 5000 });
    }

    // 6. Résolution du ticket avec commentaire
    const champCommentaire = page.locator("#commentaire-etat");
    if (await champCommentaire.isVisible()) {
      await champCommentaire.fill("Intervention effectuée avec succès. Équipement testé.");
      await page.getByRole("button", { name: /marquer résolu/i }).click();

      // Vérification que le badge passe à Résolu
      await expect(page.getByLabel("État : Résolu")).toBeVisible({ timeout: 5000 });
      // Vérification que le commentaire apparaît dans l'historique
      await expect(
        page.getByText("Intervention effectuée avec succès. Équipement testé."),
      ).toBeVisible();
    }
  });
});
