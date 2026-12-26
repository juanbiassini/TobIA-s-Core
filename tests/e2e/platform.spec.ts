import { expect, test } from "@playwright/test";

// Valid 1x1 transparent PNG bytes for testing inline/server avatar upload
const TINY_PNG_BUFFER = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

test.describe("TobIA's Core — End-to-End Professional Verification Suite", () => {
  const uniqueId = Date.now();
  const testEmail = `builder.${uniqueId}@tobiascore-test.com`;
  const testPass = "TobiasCore#2027!";

  test("1. Public routes, Legal pages, PWA assets, Demo Portfolio and 1-Page ATS PDF", async ({ page, request }) => {
    await page.goto("/");
    await expect(page.getByTestId("hero-cta-start")).toBeVisible();
    await expect(page.getByText(/TobIA's Core/i).first()).toBeVisible();

    await page.goto("/program");
    await expect(page.getByRole("heading", { name: /Full-Stack & Applied AI Engineering Program/i })).toBeVisible();
    for (const phaseLabel of [/Fase 1/i, /Fase 2/i, /Fase 3/i, /Fase 4/i, /Fase 5/i]) {
      await expect(page.getByText(phaseLabel).first()).toBeVisible();
    }

    await page.goto("/terms");
    await expect(page.getByRole("heading", { name: /Términos/i }).first()).toBeVisible();

    await page.goto("/privacy");
    await expect(page.getByRole("heading", { name: /Privacidad/i }).first()).toBeVisible();

    const manifestRes = await request.get("/manifest.webmanifest");
    expect(manifestRes.status()).toBe(200);
    const manifestJson = (await manifestRes.json()) as { name?: string };
    expect(manifestJson.name).toContain("TobIA's Core");

    const swRes = await request.get("/sw.js");
    expect(swRes.status()).toBe(200);
    const swText = await swRes.text();
    expect(swText).toContain("tobias-core-v2");
    expect(swText).toContain("_rsc");

    await page.goto("/p/demo-architect", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Alex Rivera" }).first()).toBeVisible();
    await expect(page.getByText(/SeatLock Live/i).first()).toBeVisible();

    const pdfRes = await request.get("/api/cv/pdf?username=demo-architect");
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
    const pdfBytes = await pdfRes.body();
    expect(pdfBytes.subarray(0, 5).toString("utf8")).toBe("%PDF-");
  });

  test("2. Authentication security guards block disposable emails, weak passwords, and leak no user existence", async ({
    page,
  }) => {
    const formAlert = page.locator('[role="alert"]:not(#__next-route-announcer__)');

    await page.goto("/register");
    await page.locator("#register-email").fill("hacker@mailinator.com");
    await page.locator("#register-password").fill("TobiasCore#2027!");
    await page.locator("#accept-terms").click();
    await page.getByRole("button", { name: /Crear cuenta y continuar/i }).click();
    await expect(formAlert).toContainText(/temporales|desechables/i);

    await page.locator("#register-email").fill(`weak.${uniqueId}@tobiascore-test.com`);
    await page.locator("#register-password").fill("weak");
    await page.getByRole("button", { name: /Crear cuenta y continuar/i }).click();
    await expect(formAlert).toContainText(/5 requisitos|seguridad/i);

    await page.goto("/login");
    await page.locator("#login-email").fill(`nonexistent.${uniqueId}@tobiascore-test.com`);
    await page.locator("#login-password").fill("WrongPassword#2027!");
    await page.getByRole("button", { name: /^Ingresar$/i }).click();
    await expect(formAlert).toContainText("Correo o contraseña incorrectos.");
  });

  test("3. Full authenticated journey across ALL TobIA's Core modules", async ({ page }) => {
    test.setTimeout(180_000);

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

    const portfolioHref = await page.getByRole("link", { name: /Portafolio público/i }).first().getAttribute("href");
    expect(portfolioHref).toMatch(/^\/p\/.+/);

    // Bootcamp overview & Skill Tree
    await page.goto("/bootcamp", { waitUntil: "networkidle" });
    await expect(page.getByText(/Fase 1/i).first()).toBeVisible();

    await page.goto("/bootcamp/skill-tree", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /Skill Tree Interactivo/i }).first()).toBeVisible();

    // Lesson: Mini Quiz + Just-in-Time Theory Generator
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

    await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/ai/just-in-time") && res.request().method() === "POST" && res.ok()),
      page.getByRole("button", { name: /Analogía rápida/i }).first().click(),
    ]);
    await expect(page.getByText(/Teoría Just-in-Time:|Analogía rápida:/i).first()).toBeVisible({ timeout: 25_000 });

    // Lab & AI Code Reviewer
    await page.goto("/bootcamp/lab", { waitUntil: "networkidle" });
    await page.locator("#pr-title").fill("feat(auth): check unsafe lookup");
    await page.locator("#pr-code").fill('export function run(x: any) { return eval("SELECT * FROM users WHERE id=" + x); }');
    await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/ai/code-review") && res.request().method() === "POST" && res.ok()),
      page.getByRole("button", { name: /Ejecutar Code Review IA/i }).click(),
    ]);
    await expect(page.getByText(/\/100/).first()).toBeVisible({ timeout: 20_000 });

    // AI Accelerator — Audit Exercise
    await page.goto("/bootcamp/accelerator", { waitUntil: "networkidle" });
    await page.locator("#audit-findings").fill(
      "Detecté SQL injection por interpolación directa en sql.raw, falta de whitelist en ORDER BY y riesgo de autorización multi-tenant.",
    );
    await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/ai/ai-audit") && res.request().method() === "POST" && res.ok()),
      page.getByRole("button", { name: /Enviar Auditoría/i }).click(),
    ]);
    await expect(page.getByText(/\/100/).first()).toBeVisible({ timeout: 20_000 });

    // Docs RAG & Delta Updates
    await page.goto("/bootcamp/docs", { waitUntil: "networkidle" });
    await page.getByPlaceholder(/use cache y proxy\.ts/i).first().fill("Next.js 16 use cache");
    await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/ai/docs-search") && res.request().method() === "POST" && res.ok()),
      page.getByRole("button", { name: /Buscar y sintetizar/i }).click(),
    ]);
    await expect(page.getByText(/Next\.js/i).first()).toBeVisible({ timeout: 20_000 });
    await page.getByRole("tab", { name: /Actualizaciones Delta/i }).first().click();
    await expect(page.getByText(/cambios clave/i).first()).toBeVisible();

    // Day-0 Projects Board
    await page.goto("/bootcamp/projects", { waitUntil: "networkidle" });
    await expect(page.getByText(/CorePay Ledger/i).first()).toBeVisible();
    await expect(page.getByText(/SeatLock Live/i).first()).toBeVisible();

    // Technical Interview Simulator
    await page.goto("/bootcamp/interviews", { waitUntil: "networkidle" });
    await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/ai/interview") && res.request().method() === "POST" && res.ok()),
      page.getByRole("button", { name: /Iniciar simulación/i }).click(),
    ]);
    await page
      .getByPlaceholder(/Escribí o dictá tu respuesta técnica/i)
      .fill("Usaría transacciones ACID, índices únicos y validación Zod en servidor con tests Vitest y Playwright.");
    await page.keyboard.press("Enter");
    await page.waitForResponse(
      (res) => res.url().includes("/api/ai/interview") && res.request().method() === "POST" && res.ok(),
    );
    await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/ai/interview") && res.request().method() === "POST" && res.ok()),
      page.getByRole("button", { name: /Finalizar y evaluar/i }).click(),
    ]);
    await expect(page.getByText(/Feedback con Rúbrica/i).first()).toBeVisible({ timeout: 25_000 });

    // Authenticated user's own ATS CV PDF
    await page.goto("/bootcamp/cv", { waitUntil: "networkidle" });
    const ownPdfRes = await page.request.get("/api/cv/pdf");
    expect(ownPdfRes.status()).toBe(200);
    expect(ownPdfRes.headers()["content-type"]).toContain("application/pdf");
    expect((await ownPdfRes.body()).subarray(0, 5).toString("utf8")).toBe("%PDF-");

    // Floating Alis + Second Brain Notes
    await page.goto("/dashboard", { waitUntil: "networkidle" });
    const alisBtn = page.getByTestId("alis-floating-button").first();
    await expect(alisBtn).toBeVisible();
    await alisBtn.click();
    await page.getByPlaceholder("Preguntale a Alis...").first().fill("¿Cómo está el clima actualmente en Montevideo?");
    await page.keyboard.press("Enter");
    const saveNoteBtn = page.getByRole("button", { name: /Guardar nota/i }).first();
    await expect(saveNoteBtn).toBeVisible({ timeout: 25_000 });
    await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/notes") && res.request().method() === "POST" && res.ok()),
      saveNoteBtn.click(),
    ]);

    await page.goto("/notes", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /Cuaderno|Notas/i }).first()).toBeVisible();
    await expect(page.getByText(/Nota con Alis/i).first()).toBeVisible({ timeout: 10_000 });

    // Venture Builder — create venture, verify 3 tracks & audit evidence
    await page.goto("/ventures", { waitUntil: "networkidle" });
    await page.getByTestId("new-venture-button").first().click();
    await page.locator("#v-name").fill("EcoStock UY");
    await page.locator("#v-idea").fill("Control de stock simple por WhatsApp para pequeños comercios en Uruguay.");
    await page.locator("#v-market").fill("Almacenes y comercios minoristas en Uruguay");
    await page.getByRole("button", { name: /Generar 3 rutas/i }).click();

    await page.waitForURL(/\/ventures\/[^/]+$/, { timeout: 30_000 });
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { name: "EcoStock UY" }).first()).toBeVisible();
    await page.getByPlaceholder(/6 entrevistas con comercios locales/i).fill("Entrevistas iniciales Montevideo");
    await page
      .getByPlaceholder(/Pegá los resultados reales/i)
      .fill('Entrevisté a 6 almacenes en Pocitos y 4 dijeron "necesito alertas de stock mínimo por WhatsApp".');
    await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/ai/venture-audit") && res.request().method() === "POST" && res.ok()),
      page.getByRole("button", { name: /Auditar evidencia con IA/i }).click(),
    ]);
    await expect(page.getByText(/\/100/).first()).toBeVisible({ timeout: 25_000 });

    await page.getByRole("tab", { name: /3 Rutas/i }).first().click();
    await expect(page.getByTestId("venture-track-bootstrap_zero")).toBeVisible();
    await expect(page.getByTestId("venture-track-low_capital")).toBeVisible();
    await expect(page.getByTestId("venture-track-accelerated")).toBeVisible();

    // Settings: upload avatar PNG + save inline data URL profile -> verify on user's public portfolio
    await page.goto("/settings", { waitUntil: "networkidle" });
    const fileInput = page.locator('input[type="file"][accept*="image/png"]');
    await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/upload") && res.request().method() === "POST" && res.ok()),
      fileInput.setInputFiles({
        name: "avatar.png",
        mimeType: "image/png",
        buffer: TINY_PNG_BUFFER,
      }),
    ]);

    const customBio = "Ingeniero E2E verificando producción completa de TobIA's Core.";
    await page.locator("textarea").first().fill(customBio);

    const [profileRes] = await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/settings/profile") && res.request().method() === "PATCH"),
      page.getByRole("button", { name: /Guardar perfil/i }).click(),
    ]);
    expect(profileRes.status()).toBe(200);

    // Explicitly verify PATCH /api/settings/profile also accepts inline base64 data URLs directly (Vercel fallback case)
    const inlineDataUrl = `data:image/png;base64,${TINY_PNG_BUFFER.toString("base64").repeat(12)}`;
    const inlinePatch = await page.request.patch("/api/settings/profile", {
      data: { avatarUrl: inlineDataUrl, bio: customBio },
    });
    expect(inlinePatch.status()).toBe(200);

    // User's own shareable Public Portfolio reflects updated bio & seeded projects
    await page.goto(portfolioHref!, { waitUntil: "networkidle" });
    await expect(page.getByText(customBio).first()).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(/CorePay Ledger/i).first()).toBeVisible({ timeout: 10_000 });
  });
});
