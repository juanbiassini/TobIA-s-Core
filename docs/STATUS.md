# Estado del proyecto — PAUSADO (esperando que vuelva la cuota de Gemini)

Última actualización: 2026-12-17

## Decisiones tomadas
- **Especificación**: [`docs/MASTER_PROMPT.md`](./MASTER_PROMPT.md) (versión completa; reemplaza a la incompleta).
- **Modelos**: solo Gemini (el que ya viene en Antigravity), cuidando tokens: modelo rápido (Flash) para boilerplate/UI/textos/seeds/tests; modelo máximo (Pro/Thinking) solo para arquitectura, esquema SQL/pgvector, auth/seguridad, prompts de agentes, lógica del Skill Tree y auditoría final. Se descartó usar Claude por consumo de tokens.
- **Infraestructura**: Google Cloud no ofreció proyecto gratuito (Starter Tier) para la cuenta → se usa el stack gratuito del master prompt: Next.js + PostgreSQL/pgvector (Neon) + Drizzle + Better Auth + Vercel Hobby + GitHub Actions.
- **Claves**: la API key de Gemini NO se guarda en el repo. Al retomar se coloca en `.env.local` (ignorado por git) como `GOOGLE_GENERATIVE_AI_API_KEY`.

## Ya hecho (trabajo en progreso, sin commitear todavía)
- Scaffold Next.js 16 + React 19 + TypeScript strict + Tailwind v4 (pnpm).
- Dependencias instaladas: Better Auth, Drizzle + postgres-js, Vercel AI SDK (+ Google/OpenAI/Anthropic), React Flow, motion, react-pdf, Resend, S3 client, Vitest, Playwright, etc.
- shadcn/ui inicializado con el set base de componentes.
- Borradores: `src/lib/env.ts`, `src/lib/db.ts`, `src/lib/auth.ts`, `src/db/schema/auth.ts`.

## Pendiente inmediato al retomar
1. Completar esquema Drizzle (perfil, bootcamp, progreso, evaluaciones, proyectos, emprendimientos, notas, vectores) + `src/db/schema/index.ts`.
2. Módulos que referencia `auth.ts`: `src/lib/email.ts`, `src/lib/security/disposable-emails.ts`.
3. Sistema de diseño, assets (Nano Banana), landing, auth UI, onboarding, perfil.
4. Bootcamp + contenido, Skill Tree, evaluaciones, Alis, laboratorio, CV/PDF, portafolio `/p/[username]`, Venture Builder, cuaderno.
5. Tests, Docker, CI/CD, `.env.example`, README en español.

## Para reanudar
Decir "retomemos TobIA's Core" cuando Gemini esté disponible; el agente leerá este archivo y el master prompt.
