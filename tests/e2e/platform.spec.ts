import { expect, test } from "@playwright/test";

// Valid 1x1 transparent PNG bytes for testing high-quality PNG avatar upload + PDF embedding
const TINY_PNG_BUFFER = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

function countPdfPages(buf: Buffer): number {
  const latin = buf.toString("latin1");
  const matches = latin.match(/\/Type\s*\/Page\b(?!s)/g);
  return matches ? matches.length : 0;
}

test.describe("TobIA's Core — End-to-End Overhaul Verification Suite", () => {
  const uniqueId = Date.now();
  const testEmail = `builder.${uniqueId}@tobiascore-test.com`;
  const testPass = "TobiasCore#2027!";

  test("1. Public routes, formal copy/privacy audit, Demo Portfolio and strictly 1-Page ATS PDF", async ({
    page,
    request,
  }) => {
    await page.goto("/");
    await expect(page.getByTestId("hero-cta-start")).toBeVisible();
    const landingText = await page.textContent("body");
    expect(landingText).toContain("TobIA's Core");
    expect(landingText?.toLowerCase()).not.toContain("ingeniero de élite");
    expect(landingText?.toLowerCase()).not.toContain("portafolio de élite");
    expect(landingText?.toLowerCase()).not.toContain("juanbiassini");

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
    const manifestJson = (await manifestRes.json()) as { name?: string; start_url?: string };
    expect(manifestJson.name).toContain("TobIA's Core");
    expect(manifestJson.start_url).toBe("/dashboard");

    const swRes = await request.get("/sw.js");
    expect(swRes.status()).toBe(200);
    const swText = await swRes.text();
    expect(swText).toContain("tobias-core-v3");
    expect(swText).toContain("_rsc");

    await page.goto("/p/demo-architect", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Alex Rivera" }).first()).toBeVisible();
    await expect(page.getByTestId("copy-portfolio-url")).toBeVisible();
    await expect(page.getByText(/CoreStack Architecture/i).first()).toBeVisible();
    await expect(page.getByText(/SeatLock Live/i).first()).toBeVisible();
    const demoHtml = await page.content();
    expect(demoHtml.toLowerCase()).not.toContain("juanbiassini");

    const pdfRes = await request.get("/api/cv/pdf?username=demo-architect");
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
    const pdfBytes = await pdfRes.body();
    expect(pdfBytes.subarray(0, 5).toString("utf8")).toBe("%PDF-");
    expect(countPdfPages(pdfBytes)).toBe(1);
  });

  test("2. Auth security guards, hidden unconfigured OAuth buttons, and mandatory email verification WITHOUT auto-login", async ({
    page,
    request,
  }) => {
    const formAlert = page.locator('[role="alert"]:not(#__next-route-announcer__)');

    await page.goto("/register");
    // Unconfigured OAuth providers must not show dead/misleading buttons
    await expect(page.getByRole("button", { name: /Continuar con GitHub/i })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Continuar con Google/i })).toHaveCount(0);

    await page.locator("#register-name").fill("Usuario Seguridad");
    await page.locator("#register-email").fill("hacker@mailinator.com");
    await page.locator("#register-password").fill("TobiasCore#2027!");
    await page.locator("#accept-terms").click();
    await page.getByRole("button", { name: /^Crear cuenta$/i }).click();
    await expect(formAlert).toContainText(/temporales|desechables/i);

    await page.locator("#register-email").fill(`weak.${uniqueId}@tobiascore-test.com`);
    await page.locator("#register-password").fill("weak");
    await page.getByRole("button", { name: /^Crear cuenta$/i }).click();
    await expect(formAlert).toContainText(/5 requisitos|seguridad/i);

    await page.goto("/login");
    await page.locator("#login-email").fill(`nonexistent.${uniqueId}@tobiascore-test.com`);
    await page.locator("#login-password").fill("WrongPassword#2027!");
    await page.getByRole("button", { name: /^Ingresar$/i }).click();
    await expect(formAlert).toContainText("Correo o contraseña incorrectos.");

    // Register real E2E account -> MUST redirect to /verify-email and NOT auto-sign in
    await page.goto("/register");
    await page.locator("#register-name").fill("Tester E2E");
    await page.locator("#register-email").fill(testEmail);
    await page.locator("#register-password").fill(testPass);
    await page.locator("#accept-terms").click();
    await page.getByRole("button", { name: /^Crear cuenta$/i }).click();

    await page.waitForURL(/\/verify-email/, { timeout: 15_000 });

    // Confirm protected route still redirects to /login (no auto-login on signup)
    await page.goto("/dashboard");
    await page.waitForURL(/\/login/, { timeout: 15_000 });

    // Attempt login BEFORE verification -> must be blocked
    await page.locator("#login-email").fill(testEmail);
    await page.locator("#login-password").fill(testPass);
    await page.getByRole("button", { name: /^Ingresar$/i }).click();
    await expect(formAlert).toContainText(/verificaci[oó]n de correo/i);

    // Fetch welcome email from local loopback dev outbox
    const outboxRes = await request.get(`/api/auth/dev-outbox?email=${encodeURIComponent(testEmail)}`);
    expect(outboxRes.status()).toBe(200);
    const outboxJson = (await outboxRes.json()) as {
      template: string;
      payload: { otp?: string; verifyUrl?: string };
    };
    expect(outboxJson.template).toBe("welcome-verify");
    expect(outboxJson.payload.otp).toMatch(/^\d{6}$/);
    expect(outboxJson.payload.verifyUrl).toContain("/verify-email");

    // Click/visit verification URL -> verifies account WITHOUT auto-login
    await page.goto(outboxJson.payload.verifyUrl!, { waitUntil: "networkidle" });
    await expect(page.getByText(/Cuenta verificada correctamente/i)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("go-to-login-after-verify")).toBeVisible();

    // Verify still NOT logged in after email verification
    await page.goto("/dashboard");
    await page.waitForURL(/\/login/, { timeout: 15_000 });
  });

  test("3. Complete authenticated journey + YouTube Venture Builder + HD CV photo + public portfolio sharing", async ({
    page,
    browser,
  }) => {
    test.setTimeout(240_000);

    // Explicit login after verification in Test 2
    await page.goto("/login");
    await page.locator("#login-email").fill(testEmail);
    await page.locator("#login-password").fill(testPass);
    await page.getByRole("button", { name: /^Ingresar$/i }).click();

    // First login forces onboarding to configure weekly plan
    await page.waitForURL(/\/onboarding/, { timeout: 15_000 });
    await page.locator("#onb-alias").fill("TesterE2E");
    await page.getByRole("button", { name: /Siguiente paso/i }).click();
    await page.getByTestId("weekly-preset-20").click();
    await page.getByRole("button", { name: /Entrar al panel/i }).click();

    await page.waitForURL(/\/dashboard/, { timeout: 15_000 });
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { name: /Bienvenido\/a, TesterE2E/i })).toBeVisible();

    // Daily flame streak badge & 7-day popover
    const streakBadge = page.getByTestId("streak-flame-badge");
    await expect(streakBadge).toBeVisible();
    await expect(streakBadge).toContainText(/1 d[ií]a/i);
    await streakBadge.click();
    await expect(page.getByText(/Racha actual/i).first()).toBeVisible();
    await expect(page.getByText(/Mejor racha/i).first()).toBeVisible();
    await page.keyboard.press("Escape");

    // Profile menu must live in top-right header (not in left sidebar)
    const asideLogoutCount = await page.locator("aside button[title='Cerrar sesión']").count();
    expect(asideLogoutCount).toBe(0);
    const profileTrigger = page.getByTestId("user-profile-menu-trigger");
    await expect(profileTrigger).toBeVisible();
    await profileTrigger.click();
    await expect(page.getByRole("menuitem", { name: /Perfil y Seguridad/i })).toBeVisible();
    await expect(page.getByTestId("profile-menu-logout")).toBeVisible();
    await page.keyboard.press("Escape");

    const portfolioHref = await page.getByRole("link", { name: /Portafolio/i }).first().getAttribute("href");
    expect(portfolioHref).toMatch(/^\/p\/.+/);
    const publicUsername = portfolioHref!.replace(/^\/p\//, "");

    // Dynamic Weekly Study Plan live recalculation
    await page.goto("/bootcamp", { waitUntil: "networkidle" });
    await expect(page.getByTestId("active-weekly-hours")).toContainText("20 h/sem");
    const weeksAt20 = Number((await page.getByTestId("total-plan-weeks").textContent())?.replace(/\D/g, "") || "0");
    await page.getByTestId("weekly-plan-adjust-trigger").click();
    await page.getByTestId("adjust-preset-12").click();
    await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/settings/profile") && res.request().method() === "PATCH" && res.ok()),
      page.getByTestId("weekly-plan-save-button").click(),
    ]);
    await expect(page.getByTestId("active-weekly-hours")).toContainText("12 h/sem");
    const weeksAt12 = Number((await page.getByTestId("total-plan-weeks").textContent())?.replace(/\D/g, "") || "0");
    expect(weeksAt12).toBeGreaterThan(weeksAt20);

    // Skill Tree
    await page.goto("/bootcamp/skill-tree", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /Skill Tree Interactivo/i }).first()).toBeVisible();

    // Executive Lesson View (schematic + illustration + TOC + case study brand + quiz + JIT)
    await page.goto("/bootcamp/lessons/git-github-flujo-profesional", { waitUntil: "networkidle" });
    await expect(page.getByText(/ESQUEMA INTERACTIVO/i).first()).toBeVisible();
    await expect(page.getByText(/ShipGuard Cloud/i).first()).toBeVisible();
    await expect(page.getByText(/Índice de la lección/i).first()).toBeVisible();
    const imgCount = await page.locator('img[alt*="Ilustración técnica"]').count();
    expect(imgCount).toBeGreaterThanOrEqual(1);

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

    // AI Accelerator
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

    // Floating Alis + Notes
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
    await expect(page.getByText(/Nota con Alis/i).first()).toBeVisible({ timeout: 10_000 });

    // Venture Builder — Domain-Adaptive YouTuber / Creator Test
    await page.goto("/ventures", { waitUntil: "networkidle" });
    await page.getByTestId("new-venture-button").first().click();
    await page.locator("#v-name").fill("Canal YouTube DevLab");
    await page
      .locator("#v-idea")
      .fill("Quiero ser youtuber de programación y arquitectura de software con tutoriales semanales.");
    await page.getByTestId("venture-step-1-next").click();
    await page.locator("#v-market").fill("Estudiantes y desarrolladores hispanohablantes");
    await page.getByTestId("venture-step-2-next").click();
    await page.getByTestId("venture-submit-button").click();

    await page.waitForURL(/\/ventures\/[^/]+$/, { timeout: 30_000 });
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("heading", { name: "Canal YouTube DevLab" }).first()).toBeVisible();
    await expect(page.getByTestId("venture-archetype-badge")).toContainText("Creador / Media");

    const workspaceText = (await page.textContent("main"))?.toLowerCase() ?? "";
    expect(workspaceText).toMatch(/audiencia|nicho|video|guion|retenci|miniatura|youtube/);
    expect(workspaceText).not.toContain("primeros clientes y monetización");

    await page.getByTestId("venture-evidence-title").fill("Piloto #1 YouTube");
    await page
      .getByTestId("venture-evidence-content")
      .fill("Publicamos video piloto de 12 min con CTR de 7.1%, retención media AVD de 54% y 12 comentarios pidiendo episodio 2.");
    await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/ai/venture-audit") && res.request().method() === "POST" && res.ok()),
      page.getByRole("button", { name: /Auditar evidencia con IA/i }).click(),
    ]);
    await expect(page.getByText(/\/100/).first()).toBeVisible({ timeout: 25_000 });

    await page.getByRole("tab", { name: /Canvas Estratégico/i }).click();
    await expect(page.getByText(/CTR, Retención/i).first()).toBeVisible();

    await page.getByRole("tab", { name: /Métricas/i }).click();
    await expect(page.getByText(/Piezas publicadas/i).first()).toBeVisible();

    await page.getByRole("tab", { name: /3 Rutas/i }).click();
    await expect(page.getByTestId("venture-track-bootstrap_zero")).toBeVisible();
    await expect(page.getByTestId("venture-track-low_capital")).toBeVisible();
    await expect(page.getByTestId("venture-track-accelerated")).toBeVisible();

    // Edit venture idea + switch category to Apps / Gaming -> regenerate from scratch
    await page.getByTestId("venture-edit-button").click();
    await page.getByTestId("venture-edit-archetype-mobile_gaming").click();
    await page.locator("#vw-name").fill("PixelQuest Indie Game");
    await page
      .locator("#vw-idea")
      .fill("Videojuego indie roguelite hecho en Godot para Steam con sesiones cortas cooperativas.");
    await page.locator("#vw-market").fill("Jugadores de Steam y comunidades indie");
    await Promise.all([
      page.waitForResponse(
        (res) => res.url().includes("/api/ai/venture-regenerate") && res.request().method() === "POST" && res.ok(),
      ),
      page.getByTestId("venture-edit-regenerate").click(),
    ]);
    await expect(page.getByRole("heading", { name: "PixelQuest Indie Game" }).first()).toBeVisible();
    await expect(page.getByTestId("venture-archetype-badge")).toContainText("Apps / Gaming");
    const regenText = (await page.textContent("main"))?.toLowerCase() ?? "";
    expect(regenText).toMatch(/playtest|steam|core loop|retenci/);

    // Delete venture with confirmation dialog
    await page.getByTestId("venture-delete-button").click();
    await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/ventures/") && res.request().method() === "DELETE" && res.ok()),
      page.getByTestId("venture-delete-confirm").click(),
    ]);
    await page.waitForURL(/\/ventures$/, { timeout: 15_000 });
    await page.waitForLoadState("networkidle");
    await expect(page.locator("main").getByText(/0 proyectos en tu estudio/i)).toBeVisible();
    await expect(page.locator("main").getByText("PixelQuest Indie Game")).toHaveCount(0);

    // CV Builder: direct HD PNG avatar upload + strictly 1-page PDF export
    await page.goto("/bootcamp/cv", { waitUntil: "networkidle" });
    await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/upload") && res.request().method() === "POST" && res.ok()),
      page.getByTestId("cv-avatar-input").setInputFiles({
        name: "avatar-hd.png",
        mimeType: "image/png",
        buffer: TINY_PNG_BUFFER,
      }),
    ]);
    await page.getByRole("button", { name: /^Guardar$/i }).click();
    const ownPdfRes = await page.request.get("/api/cv/pdf");
    expect(ownPdfRes.status()).toBe(200);
    expect(ownPdfRes.headers()["content-type"]).toContain("application/pdf");
    const ownPdfBytes = await ownPdfRes.body();
    expect(ownPdfBytes.subarray(0, 5).toString("utf8")).toBe("%PDF-");
    expect(countPdfPages(ownPdfBytes)).toBe(1);

    // Honest Public Portfolio in a BRAND-NEW UNAUTHENTICATED context (before starting any project)
    const appOrigin = new URL(page.url()).origin;
    const anonContext = await browser.newContext();
    const anonPage = await anonContext.newPage();
    await anonPage.goto(`${appOrigin}/p/${publicUsername}`, { waitUntil: "networkidle" });
    await expect(anonPage.getByTestId("copy-portfolio-url")).toBeVisible();
    await expect(anonPage.getByText(/Progreso Técnico y Competencias Verificadas/i)).toBeVisible();
    await expect(anonPage.getByText(/CorePay Ledger/i)).toHaveCount(0);

    // Authenticated user completes CorePay Ledger -> auto-featured in public portfolio
    await page.goto("/bootcamp/projects/corepay-ledger", { waitUntil: "networkidle" });
    await page.getByRole("tab", { name: /Estado y Portafolio/i }).click();
    await page.getByRole("combobox").first().click();
    await page.getByRole("option", { name: /Completado/i }).click();
    await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/projects") && res.request().method() === "PATCH" && res.ok()),
      page.getByRole("button", { name: /Guardar cambios/i }).click(),
    ]);

    // Reload unauthenticated context -> CorePay Ledger now appears under Proyectos Construidos + PDF downloads without auth
    await anonPage.reload({ waitUntil: "networkidle" });
    await expect(anonPage.getByRole("heading", { name: /Proyectos Construidos/i })).toBeVisible();
    await expect(anonPage.getByText(/CorePay Ledger/i).first()).toBeVisible();
    const anonPdf = await anonContext.request.get(
      `${appOrigin}/api/cv/pdf?username=${encodeURIComponent(publicUsername)}`,
    );
    expect(anonPdf.status()).toBe(200);
    expect(countPdfPages(await anonPdf.body())).toBe(1);
    await anonContext.close();
  });

  test("4. Mobile vertical APK-like responsiveness (360x800 Xiaomi viewport) & persistent PWA session auto-redirect", async ({
    browser,
  }) => {
    test.setTimeout(120_000);
    const mobileContext = await browser.newContext({
      viewport: { width: 360, height: 800 },
      isMobile: true,
      hasTouch: true,
    });
    const page = await mobileContext.newPage();

    await page.goto("http://localhost:3000/login", { waitUntil: "load" });
    await expect(page.locator("#login-email")).toBeVisible({ timeout: 15_000 });
    await page.locator("#login-email").fill(testEmail);
    await page.locator("#login-password").fill(testPass);

    const [signInRes] = await Promise.all([
      page.waitForResponse((res) => res.url().includes("/api/auth/sign-in/email") && res.request().method() === "POST"),
      page.getByRole("button", { name: /^Ingresar$/i }).click(),
    ]);
    expect(signInRes.ok()).toBe(true);
    const headers = await signInRes.headersArray();
    const setCookieHeaders = headers.filter((h) => h.name.toLowerCase() === "set-cookie").map((h) => h.value);
    const sessionCookie = setCookieHeaders.find((c) => c.includes("better-auth.session_token"));
    expect(sessionCookie).toBeTruthy();
    const maxAgeMatch = /Max-Age=(\d+)/i.exec(sessionCookie ?? "");
    expect(maxAgeMatch).toBeTruthy();
    expect(Number(maxAgeMatch![1])).toBeGreaterThanOrEqual(2_592_000);

    await page.waitForURL(/\/dashboard/, { timeout: 15_000 });
    await expect(page.getByTestId("mobile-bottom-nav")).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("mobile-search-trigger")).toBeVisible();

    const routesToAudit = [
      "/dashboard",
      "/bootcamp",
      "/bootcamp/skill-tree",
      "/bootcamp/lessons/git-github-flujo-profesional",
      "/bootcamp/projects",
      "/bootcamp/cv",
      "/ventures",
    ];

    for (const route of routesToAudit) {
      await page.goto(`http://localhost:3000${route}`, { waitUntil: "load" });
      await expect(page.locator("main").first()).toBeVisible({ timeout: 15_000 });
      if (route === "/bootcamp/skill-tree") {
        await expect(page.getByTestId("skill-tree-vertical-list")).toBeVisible({ timeout: 15_000 });
      }
      await page.waitForTimeout(300);
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(metrics.scrollWidth, `Horizontal overflow detected on ${route}`).toBeLessThanOrEqual(metrics.clientWidth);
    }

    // Re-entering /login while authenticated must redirect directly to /dashboard
    await page.goto("http://localhost:3000/login", { waitUntil: "load" });
    await page.waitForURL(/\/dashboard/, { timeout: 15_000 });

    // Re-entering /?pwa=1 (installed Xiaomi shortcut opening /) must redirect directly to /dashboard
    await page.goto("http://localhost:3000/?pwa=1", { waitUntil: "load" });
    await page.waitForURL(/\/dashboard/, { timeout: 15_000 });

    await mobileContext.close();
  });
});
