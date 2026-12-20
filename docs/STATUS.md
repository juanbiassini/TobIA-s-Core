# Estado del proyecto — IMPLEMENTACIÓN COMPLETA

Última actualización: 2026-12-20

## Decisiones tomadas
- **Especificación**: [`docs/MASTER_PROMPT.md`](./MASTER_PROMPT.md).
- **Stack 100% gratis sin tarjeta**: Next.js 16 (`cacheComponents`, `partialPrefetching`) + React 19 + TypeScript strict + Tailwind v4 + shadcn/ui + PostgreSQL 16 / `pgvector` (Docker local / Neon / Supabase Free) + Drizzle ORM + Better Auth (Email/Pass, OAuth opcional, OTP, 2FA TOTP, DB rate limiting) + Vercel AI SDK v7 (Gemini + BYOK AES-256-GCM + fallback determinístico resiliente) + `@react-pdf/renderer` (CV ATS 1 carilla) + Vitest + Playwright + GitHub Actions + Vercel Hobby.
- **Motivo sobre Google Cloud Starter Tier**: la cuenta tiene una organización GCP activa (`juan-bm-dev-org`), por lo que GCP bloquea el sandbox gratuito sin tarjeta (`CANNOT_CREATE_PROJECT`). Con aprobación del usuario, se implementó el stack 100% gratuito sin tarjeta del master prompt.
- **Seguridad de secretos**: ninguna clave API ni `.env.local` se commitea al repositorio.

## Completado
- [x] Esquema completo Drizzle + `pgvector` (HNSW cosine index) aplicado y verificado en PostgreSQL 16.
- [x] Assets visuales generados con Nano Banana (logo Ave Fénix azul, avatar Alis libro azul + palta, hero visual, 5 pósters de fase, 4 infografías técnicas, portada Venture Builder) e iconos PWA PNG reales (`192x192`, `512x512`).
- [x] Seed idempotente completo (`src/db/seed.ts`): 5 fases, 20 nodos Skill Tree, 15 lecciones profundas, 20 evaluaciones (quizzes + 5 exámenes finales), 6 proyectos Día 0, 6 actualizaciones delta, 24 chunks RAG `pgvector` y portafolio demo público `/p/demo-architect`.
- [x] Motor IA + **Alis** (widget flotante arrastrable + chat contextual + Web Speech STT/TTS + herramientas en tiempo real Open-Meteo clima + RAG `pgvector` + modo Socrático Anti-Spoiler).
- [x] Todas las rutas públicas y autenticadas (Landing, Programa 2027, Términos, Privacidad, Login/Registro/Reset/2FA, Onboarding 2 pasos, Command Center, Bootcamp, Skill Tree React Flow, Lecciones, Exámenes, Lab/AI Code Reviewer, AI Accelerator, Fábrica de Proyectos, Docs RAG/Deltas, Entrevistas IA, CV ATS 1 carilla PDF, Portafolio `/p/[username]`, Venture Builder multi-escenario + Auditoría + Evolución Perpetua, Second Brain `/notes` y Configuración `/settings`).
- [x] Tests unitarios (Vitest), E2E (Playwright), Dockerfile, `docker-compose.yml`, `vercel.json`, GitHub Actions CI y `README.md` en español.
