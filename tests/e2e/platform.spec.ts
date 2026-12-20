import { expect, test } from "@playwright/test";

test.describe("TobIA's Core — End-to-End Critical Flows", () => {
  const uniqueId = Date.now();
  const testEmail = `builder.${uniqueId}@tobiascore-test.com`;
  const testPass = "TobiasCore#2027!";

  test("1. Landing, Program, Public Portfolio and 1-Page ATS PDF render cleanly", async ({ page, request }) => {
    await page.goto("/");
    await expect(page.getByTestId("hero-cta-start")).toBeVisible();
    await expect(page.getByText(/TobIA's Core/i).first()).toBeVisible();

    await page.goto("/program");
    await expect(page.getByRole("heading", { name: /Full-Stack & Applied AI Engineering Program/i })).toBeVisible();

    await page.goto("/p/demo-architect", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Alex Rivera" }).first()).toBeVisible();
    await expect(page.getByText(/SeatLock Live/i).first()).toBeVisible();

    const pdfRes = await request.get("/api/cv/pdf?username=demo-architect");
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
    const pdfBytes = await pdfRes.body();
    expect(pdfBytes.subarray(0, 5).toString("utf8")).toBe("%PDF-");
  });

  test("2. Full authenticated journey: Register -> Onboarding -> Dashboard -> Skill Tree -> Lesson Quiz -> Alis & Notes -> Venture Builder -> User Portfolio", async ({
    page,
  }) => {
    // Register
    await page.goto("/register");
    await page.locator("#register-email").fill(testEmail);
    await page.locator("#register-password").fill(testPass);
    await page.locator("#accept-terms").click();
    await page.getByRole("button", { name: /Crear cuenta y continuar/i }).click();

    // Onboarding Step 1 -> Step 2 -> Dashboard
    await page.waitForURL(/\/onboarding/, { timeout: 15_000 });
    await page.locator("#onb-alias").fill("TesterE2E");
    await page.getByRole("button", { name: /Siguiente paso/i }).click();
    await page.getByRole("button", { name: /Entrar a TobIA's Core/i }).click();

    await page.waitForURL(/\/dashboard/, { timeout: 15_000 });
    await page.waitForLoadState("networkidle");
    await expect(page.getByText(/TesterE2E/i).first()).toBeVisible();

    // Capture user's own public portfolio path from dashboard
    const portfolioHref = await page.getByRole("link", { name: /Portafolio público/i }).first().getAttribute("href");
    expect(portfolioHref).toMatch(/^\/p\/.+/);

    // Skill Tree
    await page.goto("/bootcamp/skill-tree", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /Skill Tree Interactivo/i }).first()).toBeVisible();

    // Lesson + Mini Quiz
    await page.goto("/bootcamp/lessons/git-github-flujo-profesional", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /Git/i }).first()).toBeVisible();
    const questionCards = page.locator("button").filter({ hasText: /^A\./ });
    const count = await questionCards.count();
    expect(count).toBeGreaterThanOrEqual(4);
    for (let i = 0; i < count; i++) {
      await questionCards.nth(i).click();
    }
    await page.getByRole("button", { name: /Corregir evaluación/i }).click();
    await expect(page.getByText(/Último intento:/i).first()).toBeVisible({ timeout: 10_000 });

    // Navigate to Dashboard before testing floating Alis (avoids dual chat placeholder collision)
    await page.goto("/dashboard", { waitUntil: "networkidle" });
    const alisBtn = page.getByTestId("alis-floating-button").first();
    await expect(alisBtn).toBeVisible();
    await alisBtn.click();
    await page.getByPlaceholder("Preguntale a Alis...").first().fill("¿Cómo está el clima actualmente en Montevideo?");
    await page.keyboard.press("Enter");
    const saveNoteBtn = page.getByRole("button", { name: /Guardar nota/i }).first();
    await expect(saveNoteBtn).toBeVisible({ timeout: 20_000 });
    await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/notes") && res.request().method() === "POST" && res.ok()),
      saveNoteBtn.click(),
    ]);

    // Notes Second Brain — verify saved note appears
    await page.goto("/notes", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /Cuaderno|Notas/i }).first()).toBeVisible();
    await expect(page.getByText(/Nota con Alis/i).first()).toBeVisible({ timeout: 10_000 });

    // Venture Builder — create new venture and verify 3 scenario tracks
    await page.goto("/ventures", { waitUntil: "networkidle" });
    await page.getByTestId("new-venture-button").first().click();
    await page.locator("#v-name").fill("EcoStock UY");
    await page.locator("#v-idea").fill("Control de stock simple por WhatsApp para pequeños comercios en Uruguay.");
    await page.locator("#v-market").fill("Almacenes y comercios minoristas en Uruguay");
    await page.getByRole("button", { name: /Generar 3 rutas/i }).click();

    await page.waitForURL(/\/ventures\/[^/]+$/, { timeout: 25_000 });
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { name: "EcoStock UY" }).first()).toBeVisible();
    await page.getByRole("tab", { name: /3 Rutas/i }).first().click();
    await expect(page.getByText(/Ruta Bootstrap \$0/i).first()).toBeVisible();
    await expect(page.getByText(/Ruta Capital Bajo/i).first()).toBeVisible();
    await expect(page.getByText(/Ruta Acelerada/i).first()).toBeVisible();

    // User's own shareable Public Portfolio
    await page.goto(portfolioHref!, { waitUntil: "networkidle" });
    await expect(page.getByText(/CorePay Ledger/i).first()).toBeVisible({ timeout: 10_000 });
  });
});
