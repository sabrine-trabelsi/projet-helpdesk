import { test, expect } from "@playwright/test";

test.describe("Parcours Utilisateur : Déclaration et consultation d'incident", () => {
  test("permet à l'utilisateur de se connecter, déclarer un incident avec catégorie et consulter son détail", async ({
    page,
  }) => {
    // 1. Accès à la page de connexion
    await page.goto("/connexion");
    await expect(page).toHaveTitle(/HelpDesk Cloud/);

    // 2. Connexion avec les identifiants utilisateur
    await page.getByLabel(/adresse e-mail/i).fill("utilisateur@helpdesk.cloud");
    await page.getByLabel(/^mot de passe$/i).fill("demo1234");
    await page.getByRole("button", { name: /^se connecter$/i }).click();

    // 3. Redirection vers la liste "Mes tickets"
    await expect(page).toHaveURL(/\/mes-tickets/);
    await expect(page.getByRole("heading", { name: /mes tickets d'incidents/i })).toBeVisible();

    // 4. Navigation vers le formulaire de déclaration
    const boutonNouveau = page.getByRole("link", { name: /déclarer un incident/i }).first();
    await boutonNouveau.click();
    await expect(page).toHaveURL(/\/declarer/);
    await expect(
      page.getByRole("heading", { name: /nouvelle déclaration d'incident/i }),
    ).toBeVisible();

    // 5. Remplissage du formulaire
    const titre = "Test E2E Incident Réseau Fibre Optique";
    const description =
      "La connexion réseau au bureau 302 est totalement interrompue depuis ce matin avec message de câble débranché.";

    await page.getByLabel(/titre de l'incident/i).fill(titre);

    // Sélection de la catégorie via Radix Select
    await page.locator("#categorie").click();
    await page.getByRole("option", { name: "Réseau" }).click();

    await page.getByLabel(/description détaillée/i).fill(description);

    // 6. Soumission
    await page.getByRole("button", { name: /déclarer l'incident/i }).click();

    // 7. Vérification de la notification de succès
    await expect(page.getByText(/incident déclaré avec succès/i)).toBeVisible();

    // 8. Redirection automatique vers la page de détail du ticket
    await expect(page).toHaveURL(/\/mes-tickets\/[a-zA-Z0-9]+/, { timeout: 10000 });
    await expect(page.getByRole("heading", { name: titre })).toBeVisible();
    await expect(page.getByLabel("État : Ouvert")).toBeVisible();
    await expect(page.getByText(description)).toBeVisible();
  });
});
