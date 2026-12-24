# TobIA's Core

> Ecosistema web full-stack **100% gratuito y listo para producción** que integra formación **Full-Stack & Applied AI Engineering (2027)**, portafolio público exportable, CV ATS de 1 carilla, asistente socrático global (**Alis**) y estudio continuo de emprendimientos (**Venture Builder**).

---

## Arquitectura principal

- **Framework:** Next.js 16 (App Router, `cacheComponents`, `partialPrefetching`), React 19, TypeScript (`strict: true`), Tailwind CSS v4, shadcn/ui.
- **Base de datos y vectores:** PostgreSQL 16 + `pgvector` (índice HNSW coseno) + Drizzle ORM (`casing: "snake_case"`). Compatible 1:1 con **Neon Free Tier**, **Supabase Free Tier** o Docker local.
- **Autenticación y seguridad:** Better Auth (Email/Contraseña con complejidad 10+ chars y bloqueo de correos desechables, GitHub/Google OAuth opcionales, verificación OTP de 6 dígitos, **2FA TOTP** con QR, gestión de sesiones activas, rate limiting persistido en PostgreSQL y cifrado **AES-256-GCM** para claves **BYOK**).
- **Motor de IA:** Vercel AI SDK v7 con enrutamiento **Flash / Pro** (Gemini por defecto + soporte BYOK para OpenAI y Anthropic) y fallback determinístico resiliente para operar sin errores incluso sin API key externa.
- **Voz (STT/TTS):** Web Speech API nativa (gratis, sin claves).
- **Exportación PDF:** `@react-pdf/renderer` (CV ATS en exactamente **1 carilla A4**).
- **Almacenamiento:** Cloudflare R2 / S3 compatible con fallback automático a disco local (`public/uploads/`).
- **Testing & CI/CD:** Vitest (unit/integration), Playwright (E2E), GitHub Actions, `Dockerfile`, `docker-compose.yml` y `vercel.json`.

---

## Secciones de la plataforma

1. **Landing Pública (`/`) y Programa Oficial (`/program`)**: presentación comercial sin datos personales, 5 fases (24 semanas), tiempos estimados y proyectos reales desde el Día 0.
2. **Autenticación y Onboarding (`/register`, `/login`, `/onboarding`)**: registro en menos de 15 segundos, recuperación de contraseña y calendario adaptativo según horas semanales.
3. **Command Center (`/dashboard`)**: progreso global, siguiente lección recomendada, alertas de actualizaciones delta, proyectos y emprendimientos activos.
4. **Bootcamp 2027 (`/bootcamp`)**:
   - **Skill Tree Interactivo (`/bootcamp/skill-tree`)**: grafo DAG (`@xyflow/react`) que desbloquea nodos al completar lecciones y aprobar exámenes.
   - **Lecciones autocontenidas (`/bootcamp/lessons/[slug]`)**: teoría profunda, infografías, ejemplos copiables, errores comunes en producción, **Generador Just-in-Time**, mini-quizzes (intentos ilimitados, mejor nota, ✓/✗ y 3 pistas progresivas) y chat contextual de **Alis**.
   - **Pruebas finales (`/bootcamp/exams/[slug]`)**.
   - **Laboratorio & AI Code Reviewer (`/bootcamp/lab`)**: retos por niveles y revisión exigente de PRs (código o URL de GitHub).
   - **AI Accelerator (`/bootcamp/accelerator`)**: auditoría de bugs sutiles sembrados por IA + plantillas de prompting.
   - **Fábrica de Proyectos (`/bootcamp/projects`)**: tablero Día 0, Generador PRD, Arquitecto SQL/API interactivo y Seeding/Casos Borde.
   - **Docs RAG & Deltas (`/bootcamp/docs`)**: búsqueda vectorial `pgvector` + cápsulas de actualización incremental.
   - **Simulador de Entrevistas (`/bootcamp/interviews`)**: voz/texto por rol, Live Coding cronometrado y rúbrica detallada.
   - **CV Inteligente ATS (`/bootcamp/cv`)**: importación PDF/DOCX, optimización con proyectos y descarga PDF en 1 carilla.
5. **Portafolio Público (`/p/[username]`)**: sitio personal independiente y compartible (ver demo en `/p/demo-architect`).
6. **Venture Builder Continuo (`/ventures`)**: multi-emprendimiento, 3 rutas viables (*Bootstrap \$0*, *Capital Bajo*, *Ruta Acelerada*), Lean Canvas interactivo, 7 módulos, auditoría crítica de evidencias y ciclos perpetuos de evolución.
7. **Cuaderno de Conocimiento (`/notes`)**: notas guardadas desde Alis con búsqueda, etiquetas y exportación en Markdown.
8. **Perfil y Seguridad (`/settings`)**: avatar, bio, redes laborales/mensajería, OTP, 2FA TOTP QR, revocación de sesiones y bóveda BYOK.

---

## Puesta en marcha rápida (5 minutos)

### 1. Instalar dependencias y variables de entorno

```bash
pnpm install
cp .env.example .env.local
```

Generá los secretos seguros y pegalos en `.env.local`:

```bash
openssl rand -base64 32   # BETTER_AUTH_SECRET
openssl rand -base64 32   # ENCRYPTION_KEY
```

Opcional (recomendado para producción):
- **Base de datos gratis:** creá un proyecto en [Neon](https://neon.tech) o [Supabase](https://supabase.com) con `pgvector` y pegá `DATABASE_URL`.
- **IA gratis:** creá una clave de autorización en [Google AI Studio](https://aistudio.google.com/apikey) (formato actual `AQ.Ab8...`) y pegala en `GOOGLE_GENERATIVE_AI_API_KEY`.
- **OAuth / Email / Storage (opcionales):** `GITHUB_CLIENT_ID/SECRET`, `GOOGLE_CLIENT_ID/SECRET`, `RESEND_API_KEY` y `S3_*` (Cloudflare R2). Si se dejan vacíos, la app degrada elegantemente en modo local sin errores.

### 2. Levantar PostgreSQL + `pgvector` local y cargar el contenido

```bash
docker compose up -d db
docker exec tobias-core-db psql -U tobias -d tobias_core -c "CREATE EXTENSION IF NOT EXISTS vector;"
pnpm db:push
pnpm db:seed
pnpm dev
```

Abrí `http://localhost:3000`. Para ver el portafolio público precargado visitá `/p/demo-architect`.

---

## Verificación y tests

```bash
pnpm typecheck   # TypeScript strict
pnpm lint        # ESLint
pnpm test        # Vitest unit/integration tests
pnpm build       # Build de producción Next.js 16
pnpm test:e2e    # Playwright E2E (con el servidor corriendo en :3000)
```

---

## Despliegue gratuito en Vercel Hobby

1. Importá el repositorio `juanbiassini/TobIA-s-Core` en [Vercel](https://vercel.com/new).
2. Cargá las variables de `.env.example` (mínimo: `DATABASE_URL` de Neon/Supabase, `BETTER_AUTH_SECRET`, `ENCRYPTION_KEY`, `NEXT_PUBLIC_APP_URL` y `BETTER_AUTH_URL`).
3. Desplegá. `vercel.json` ya configura timeouts de 60s para IA y 30s para PDF ATS.
4. En tu máquina (o CI) corré `DATABASE_URL="<tu-url-prod>" pnpm db:push && pnpm db:seed`.
