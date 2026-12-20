import type { SeedBootcampProject, SeedDeltaUpdate } from "@/content/types";

export interface LabChallenge {
  id: string;
  title: string;
  level: "Fundamental" | "Intermedio" | "Avanzado" | "Producción";
  language: "typescript" | "sql" | "python";
  estimatedMinutes: number;
  description: string;
  starterCode: string;
  hint: string;
  focusTopics: string[];
}

export interface AiAuditExercise {
  id: string;
  title: string;
  category: "Security" | "Concurrency" | "Authorization" | "Performance" | "Frontend Security";
  difficulty: "Intermedio" | "Avanzado" | "Producción";
  estimatedMinutes: number;
  buggyCode: string;
  plantedBugs: string[];
  expectedFixSummary: string;
  referenceFix: string;
}

export interface PromptTemplate {
  id: string;
  title: string;
  category: string;
  useCase: string;
  template: string;
  variables: string[];
  tips: string[];
}

export const BOOTCAMP_PROJECTS: SeedBootcampProject[] = [
  {
    id: "proj-corepay",
    slug: "corepay-ledger",
    phaseId: "phase-1",
    phaseNumber: 1,
    orderIndex: 1,
    title: "CorePay Ledger",
    tagline: "Motor de facturación y contabilidad de doble partida en TypeScript estricto",
    businessProblem:
      "Las fintechs B2B tempranas suelen calcular saldos mutando columnas numéricas en memoria o en tablas planas, lo que provoca descuadres silenciosos, errores de redondeo con floats IEEE-754 y pérdida de trazabilidad ante auditorías fiscales. CorePay Ledger resuelve este problema implementando un libro mayor inmutable de doble partida donde toda operación financiera se modela con centavos enteros (`bigint` / integer minor units), invariantes estrictas de suma cero y pruebas automatizadas deterministas.",
    estimatedHours: 18,
    difficulty: "Fundamental",
    stack: [
      "TypeScript 5.8 (strict)",
      "Node.js 22 LTS",
      "Zod",
      "Vitest",
      "Biome / ESLint",
      "Conventional Commits",
    ],
    deliverables: [
      "Motor puro de asientos contables (`JournalEntry`) con validación de partida doble (`debits === credits`).",
      "Módulo de cálculo monetario multi-moneda en unidades mínimas (sin números flotantes) con prorrateo exacto mediante algoritmo Largest Remainder.",
      "Máquina de estados finitos con uniones discriminadas para facturas (`draft` → `issued` → `partially_paid` → `paid` / `void`).",
      "Suite de pruebas en Vitest con cobertura > 90%, casos borde de redondeo, idempotencia por clave y property-based assertions.",
      "CLI de conciliación de extractos CSV/JSON con reporte estructurado de discrepancias.",
    ],
    samplePrd: `## PRD — CorePay Ledger v1.0

### 1. Objetivo de Negocio
Construir la librería núcleo de facturación y libro mayor para pymes SaaS en Latinoamérica que necesitan emitir facturas en USD/UYU/MXN con trazabilidad auditable y cero errores de redondeo.

### 2. Requisitos Funcionales
- **RF-01 Cuentas Contables**: Soportar tipos \`ASSET\`, \`LIABILITY\`, \`EQUITY\`, \`REVENUE\`, \`EXPENSE\` con naturaleza deudora o acreedora.
- **RF-02 Asiento Balanceado**: Ningún asiento puede confirmarse si la suma de débitos difiere de la suma de créditos o si hay líneas con monto <= 0.
- **RF-03 Idempotencia**: Todo registro recibe un \`idempotencyKey\`. Un reintento con la misma clave devuelve el asiento existente sin duplicar movimientos; una clave repetida con distinto payload lanza \`IdempotencyConflictError\`.
- **RF-04 Prorrateo de Impuestos y Descuentos**: Distribuir descuentos porcentuales entre N ítems garantizando que la suma de los centavos asignados sea idéntica al total descontado.

### 3. Requisitos No Funcionales
- Cero dependencias de base de datos o framework HTTP en el dominio central (Arquitectura Hexagonal pura).
- Cero usos de \`any\`, \`as unknown as\` o \`number\` para montos monetarios no enteros.`,
    sampleArchitectureNotes: `## Notas de Arquitectura — CorePay Ledger

- **Patrón Result / Domain Errors**: Modelar fallos de negocio (\`UnbalancedEntryError\`, \`InvalidStateTransitionError\`, \`CurrencyMismatchError\`) como tipos discriminados en lugar de excepciones genéricas opacas.
- **Inmutabilidad**: Los asientos confirmados nunca se editan ni eliminan; las correcciones generan un asiento de reverso (\`reversalEntryId\`).
- **Aritmética Segura**: Representar dinero como \`{ amountMinor: number; currency: CurrencyCode }\` validado con \`Number.isSafeInteger\` (o \`bigint\` para volúmenes institucionales) y redondeo determinista *Half-Even* (Banker's Rounding).
- **Testabilidad**: Inyectar un puerto \`Clock\` y \`IdGenerator\` para que todos los tests en Vitest sean 100% deterministas sin depender de \`Date.now()\`.`,
  },
  {
    id: "proj-seatlock",
    slug: "seatlock-live",
    phaseId: "phase-2",
    phaseNumber: 2,
    orderIndex: 2,
    title: "SeatLock Live",
    tagline: "Storefront de venta de entradas de alta concurrencia con reserva temporal y E2E",
    businessProblem:
      "En lanzamientos de conciertos y conferencias técnicas, cientos de usuarios seleccionan los mismos asientos simultáneamente. Sin un manejo preciso de estado optimista, expiración de bloqueos en vivo y accesibilidad por teclado en el mapa de butacas, el usuario sufre errores frustrantes en el checkout o pierde su lugar por recargas innecesarias. SeatLock Live construye una experiencia de compra ultra-rápida, accesible y resiliente en Next.js App Router.",
    estimatedHours: 24,
    difficulty: "Intermedio",
    stack: [
      "Next.js 16 (App Router)",
      "React 19",
      "TypeScript",
      "Tailwind CSS v4",
      "TanStack Query v5",
      "Playwright E2E",
    ],
    deliverables: [
      "Catálogo de eventos con Server Components, filtros sincronizados en URL (`searchParams`) y Suspense streaming.",
      "Mapa interactivo de sectores y asientos accesible vía teclado (`roving tabindex`, `aria-pressed`, contraste WCAG AA).",
      "Flujo de reserva con temporizador de 10 minutos, actualizaciones optimistas con rollback en TanStack Query y sincronización entre pestañas (`BroadcastChannel`).",
      "Checkout multi-paso validado con React 19 `useActionState` y esquemas compartidos Zod.",
      "Suite E2E en Playwright cubriendo flujo completo de selección, conflicto de asiento ocupado (409) y expiración de reserva.",
    ],
    samplePrd: `## PRD — SeatLock Live Storefront

### 1. Problema y Métrica Norte
Reducir el abandono en checkout por conflictos de disponibilidad mediante retroalimentación en tiempo real (< 150 ms percibidos) y soporte móvil/teclado completo.

### 2. Flujos Críticos
- **Exploración**: Listado paginado y filtrable por ciudad, fecha y categoría con estado compartido vía URL para permitir enlaces compartibles.
- **Selección de Asientos**: Máximo 6 butacas por orden. Al hacer clic en un asiento libre, se ejecuta una mutación optimista mientras el backend confirma el lock de 600 segundos.
- **Manejo de Conflictos (HTTP 409)**: Si otro comprador bloqueó el asiento milisegundos antes, la UI revierte únicamente ese asiento, muestra un aviso accesible (\`aria-live="polite"\`) y sugiere butacas adyacentes.
- **Expiración**: Cuenta regresiva visible con advertencia al quedar 60 segundos y liberación automática limpia al llegar a cero.`,
    sampleArchitectureNotes: `## Notas de Arquitectura — SeatLock Live

- **Frontera RSC / Client**: Las fichas del evento, precios base y metadata SEO se renderizan en el servidor con Next.js 16 Cache Components (\`"use cache"\` + \`cacheTag("event-catalog")\`). Solo el mapa interactivo de disponibilidad en vivo y el carrito usan \`"use client"\`.
- **Estado de Servidor vs UI**: TanStack Query gestiona polling adaptativo / revalidación de disponibilidad cada 5s (pausado cuando la pestaña está oculta) y mutaciones optimistas con \`onMutate\` / \`onError\`.
- **CSS Moderno**: Tokens de diseño en Tailwind v4 mediante \`@theme\` (colores semánticos para \`available\`, \`held-by-me\`, \`sold\`, \`accessible-seat\`).
- **E2E Determinista**: En Playwright se interceptan respuestas de conflicto 409 con \`page.route\` para validar el rollback de UI sin condiciones de carrera en CI.`,
  },
  {
    id: "proj-medflow",
    slug: "medflow-ops",
    phaseId: "phase-3",
    phaseNumber: 3,
    orderIndex: 3,
    title: "MedFlow Ops",
    tagline: "API monolito modular de agenda clínica con RBAC estricto y transacciones ACID",
    businessProblem:
      "Clínicas médicas multi-sede sufren dobles reservas de consultorios y profesionales cuando dos recepcionistas agendan al mismo tiempo, además de riesgos graves de privacidad (HIPAA/GDPR/Ley 18.331) si un usuario sin permisos consulta historias clínicas de otra sede o paciente. MedFlow Ops resuelve la consistencia transaccional de turnos y el control de acceso granular por roles y pertenencia.",
    estimatedHours: 28,
    difficulty: "Avanzado",
    stack: [
      "NestJS + Fastify",
      "PostgreSQL 17/18",
      "Drizzle ORM",
      "Better Auth / RBAC",
      "Zod / OpenAPI",
      "Vitest + Testcontainers",
    ],
    deliverables: [
      "Monolito modular organizado por contextos acotados (`scheduling`, `patients`, `billing`, `iam`) sin dependencias circulares.",
      "Esquema PostgreSQL con índices compuestos, `EXCLUDE USING gist` o bloqueos `SELECT ... FOR UPDATE` para impedir solapamiento de turnos.",
      "Guardias de autorización RBAC + ABAC (verificación explícita de `clinicId` y `doctorId` para evitar vulnerabilidades IDOR).",
      "Auditoría inmutable (`audit_logs`) ejecutada dentro de la misma transacción DB al modificar citas o registros clínicos.",
      "Pruebas de integración contra PostgreSQL real simulando 20 peticiones concurrentes sobre el mismo horario.",
    ],
    samplePrd: `## PRD — MedFlow Ops API

### 1. Actores y Permisos (RBAC + Scope por Sede)
- **ADMIN_CLINIC**: Gestiona médicos, consultorios y horarios dentro de su \`organizationId\`.
- **RECEPTIONIST**: Agenda, reprograma y cancela turnos; no puede leer notas clínicas confidenciales.
- **DOCTOR**: Lee y firma evoluciones únicamente de pacientes con cita asignada en su agenda.
- **PATIENT**: Consulta y cancela únicamente sus propios turnos futuros (hasta 24 h antes).

### 2. Invariante de Agenda
Dos citas activas (\`SCHEDULED\` o \`CHECKED_IN\`) para el mismo \`doctorId\` o el mismo \`roomId\` jamás pueden tener rangos \`[startsAt, endsAt)\` superpuestos, incluso bajo concurrencia simultánea.`,
    sampleArchitectureNotes: `## Notas de Arquitectura — MedFlow Ops

- **Concurrencia en PostgreSQL**: Combinar transacciones \`db.transaction\` en Drizzle con \`EXCLUDE USING gist (doctor_id WITH =, tstzrange(starts_at, ends_at) WITH &&) WHERE (status <> 'CANCELLED')\` como garantía a nivel de motor de base de datos, traduciendo el código SQLSTATE \`23P01\` a HTTP \`409 Conflict\`.
- **Prevención de IDOR**: Ningún endpoint confía en el ID recibido sin filtrar por \`tenantId\` derivado del token de sesión verificado en el servidor.
- **Rendimiento Fastify + NestJS**: Uso de \`FastifyAdapter\` con validación de entrada estricta, paginación por cursor (\`createdAt, id\`) y \`EXPLAIN (ANALYZE, BUFFERS)\` documentado para las consultas de disponibilidad semanal.`,
  },
  {
    id: "proj-jurisrag",
    slug: "jurisrag-copilot",
    phaseId: "phase-4",
    phaseNumber: 4,
    orderIndex: 4,
    title: "JurisRAG Copilot",
    tagline: "Auditor inteligente de contratos con RAG híbrido, citas verificables y agentes",
    businessProblem:
      "Los equipos legales pierden horas revisando contratos de proveedores para detectar cláusulas de renovación automática abusivas, límites de responsabilidad insuficientes o jurisdicciones incompatibles. Usar un LLM sin grounding produce alucinaciones inaceptables. JurisRAG Copilot ingesta PDFs extensos, combina búsqueda semántica + léxica sobre `pgvector` y devuelve dictámenes estructurados donde cada hallazgo enlaza exactamente a la página y párrafo fuente.",
    estimatedHours: 30,
    difficulty: "Avanzado",
    stack: [
      "Next.js 16 + TypeScript",
      "Vercel AI SDK v7",
      "Gemini API (2.5 / Flash & Embeddings)",
      "PostgreSQL + pgvector (HNSW)",
      "LangGraph / Agent Workflows",
      "Python FastAPI / Pydantic (ingesta)",
    ],
    deliverables: [
      "Pipeline de ingesta y chunking consciente de estructura legal (títulos, cláusulas, numeración y número de página).",
      "Búsqueda híbrida en PostgreSQL combinando similitud coseno (`pgvector` HNSW) + Full-Text Search (`tsvector`) fusionada con Reciprocal Rank Fusion (RRF).",
      "Agente auditor con `tool calling` y salida estructurada tipada (`Output.object` en AI SDK v7) que clasifica riesgos (`high`, `medium`, `low`) con citas obligatorias.",
      "Streaming en UI de pasos de razonamiento del agente y visor de citas verificadas contra el texto original.",
      "Dataset de evaluación automatizada (20 preguntas doradas) midiendo Recall@5 de recuperación y fidelidad de citas.",
    ],
    samplePrd: `## PRD — JurisRAG Copilot

### 1. Propósito
Automatizar el primer pase de revisión de contratos NDA, MSA y SaaS B2B reduciendo el tiempo de triaje legal de 90 minutos a menos de 5 minutos, con tolerancia cero a citas inventadas.

### 2. Requisitos Clave
- **Ingesta Segura**: Sanitización de texto extraído para mitigar *Prompt Injection* embebido en PDFs externos (texto oculto blanco sobre blanco o instrucciones tipo "ignora reglas anteriores").
- **Búsqueda Híbrida**: Los términos legales exactos (ej. "Cláusula 14.2", "INDEMNITY_CAP") deben recuperarse aunque el embedding semántico sea difuso.
- **Contrato de Salida**: El reporte final debe respetar un esquema Zod estricto con \`clauseId\`, \`pageNumber\`, \`verbatimQuote\`, \`riskLevel\` y \`suggestedRedline\`. Si no existe evidencia en el contexto recuperado, el modelo debe responder \`NOT_FOUND_IN_DOCUMENT\`.`,
    sampleArchitectureNotes: `## Notas de Arquitectura — JurisRAG Copilot

- **RAG Híbrido con RRF**: Ejecutar dos CTEs en SQL (\`vector_search\` top 25 por distancia \`<=>\` con índice HNSW e \`fts_search\` top 25 con \`websearch_to_tsquery('spanish', ...)\`) y combinar \`1 / (60 + rank_vec) + 1 / (60 + rank_fts)\`.
- **Seguridad contra Prompt Injection Indirecto**: Delimitar fragmentos recuperados en etiquetas XML de datos no confiables (\`<document_chunk id="...">...</document_chunk>\`) y validar post-generación que cada \`verbatimQuote\` exista como subcadena normalizada en los chunks recuperados.
- **Observabilidad LLM**: Registrar latencia TTFT, tokens de entrada/salida, costo estimado por auditoría y score de evaluación offline.`,
  },
  {
    id: "proj-shipguard",
    slug: "shipguard-cloud",
    phaseId: "phase-5",
    phaseNumber: 5,
    orderIndex: 5,
    title: "ShipGuard Cloud",
    tagline: "Pipeline de despliegue containerizado, almacenamiento R2 y observabilidad productiva",
    businessProblem:
      "Muchos proyectos de bootcamp solo funcionan en `localhost` o se suben manualmente sin controles de calidad, migraciones seguras ni visibilidad ante errores en producción. ShipGuard Cloud convierte una aplicación Full Stack real en un sistema desplegable de grado profesional con bajo costo operativo (Free/Hobby tiers), almacenamiento de objetos con URLs prefirmadas y telemetría accionable.",
    estimatedHours: 20,
    difficulty: "Avanzado",
    stack: [
      "Docker (Multi-stage & Distroless/Alpine)",
      "GitHub Actions CI/CD",
      "Cloudflare R2 (S3 API)",
      "PostgreSQL Managed + Drizzle Migrations",
      "OpenTelemetry / Pino Structured Logs",
      "Vercel / Fly.io / Render",
    ],
    deliverables: [
      "Dockerfile multi-stage optimizado con usuario no-root, cache de capas `pnpm`/`npm` y tamaño final reducido.",
      "Workflow de GitHub Actions con gates obligatorios: typecheck, lint, unit/integration tests, Playwright smoke test y build.",
      "Integración directa navegador → Cloudflare R2 mediante Presigned PUT URLs validando MIME type y tamaño máximo sin saturar el servidor Node.",
      "Endpoint `/api/health` verificando conectividad real a PostgreSQL y latencia, más logging estructurado JSON con `requestId` / `correlationId`.",
      "Runbook de rollback, rotación de secretos y estrategia de migraciones backward-compatible (Expand-and-Contract).",
    ],
    samplePrd: `## PRD — ShipGuard Cloud Platform Hardening

### 1. Objetivos Operativos
Garantizar que cualquier PR hacia \`main\` pase verificación automática completa y que los artefactos binarios (avatares, facturas PDF, documentos) jamás atraviesen la memoria del servidor de aplicaciones.

### 2. Criterios de Aceptación
- **Zero-downtime Migrations**: Ninguna migración destructiva (\`DROP COLUMN\`) se ejecuta antes de retirar el código que la lee.
- **Direct-to-Object Storage**: El backend firma URLs temporales de 120 segundos en Cloudflare R2 restringidas por \`Content-Type\` y \`Content-Length\`.
- **Diagnóstico en < 2 minutos**: Todo error 5xx emite un log JSON con \`traceId\`, \`route\`, \`userId\` (hasheado) y código de error sin filtrar PII ni secretos.`,
    sampleArchitectureNotes: `## Notas de Arquitectura — ShipGuard Cloud

- **Docker Multi-Stage**: Etapa \`deps\` (instalación limpia), etapa \`builder\` (compilación Next.js \`output: "standalone"\` o API compilada) y etapa \`runner\` ejecutando bajo usuario \`nextjs:nodejs\` (UID 1001).
- **Seguridad en CI/CD**: Uso de permisos mínimos en \`GITHUB_TOKEN\` (\`contents: read\`), pinning de acciones por SHA o versión mayor estable y escaneo de vulnerabilidades con \`npm audit --audit-level=high\`.
- **Presigned URLs en R2**: Calcular clave determinista \`tenants/{tenantId}/uploads/{uuid}.{ext}\` en el servidor; nunca aceptar rutas arbitrarias enviadas por el cliente para evitar sobrescritura de archivos ajenos.`,
  },
  {
    id: "proj-capstone",
    slug: "capstone-saas-ai",
    phaseId: "phase-5",
    phaseNumber: 5,
    orderIndex: 6,
    title: "Capstone: SaaS Multi-Tenant AI",
    tagline: "Producto SaaS completo de nivel productivo listo para entrevistas técnicas internacionales",
    businessProblem:
      "Las empresas globales que contratan ingenieros Full Stack & AI buscan evidencia tangible de que el candidato sabe integrar autenticación multi-tenant, base de datos relacional + vectorial, streaming de agentes IA, pruebas automatizadas y despliegue real sin brechas de seguridad. El Capstone integra todas las fases del bootcamp en una plataforma SaaS B2B elegida y diseñada por el estudiante bajo estándares de producción.",
    estimatedHours: 45,
    difficulty: "Capstone",
    stack: [
      "Next.js 16 + React 19 + Tailwind v4",
      "TypeScript Strict",
      "PostgreSQL + pgvector + Drizzle ORM",
      "Better Auth (Multi-tenant RBAC)",
      "Vercel AI SDK v7 + Gemini / OpenAI",
      "Vitest + Playwright + Docker + GitHub Actions",
    ],
    deliverables: [
      "Arquitectura completa multi-tenant con aislamiento estricto por `organizationId` en cada query y endpoint.",
      "Módulo de IA en producción con streaming en tiempo real, `tool calling`, grounding sobre documentos propios del tenant y control de cuota/rate limit.",
      "Dashboard operativo con métricas reales de uso, historial auditable y manejo de estados vacíos, carga y error.",
      "Documentación de arquitectura (ADR + diagrama C4/Mermaid + README técnico en inglés y español).",
      "Defensa técnica simulada (System Design + Live Code Walkthrough) aprobada en el módulo de Career Readiness.",
    ],
    samplePrd: `## PRD — Capstone SaaS Multi-Tenant AI

### 1. Visión del Producto
El estudiante construye un SaaS B2B vertical real (ej. Copiloto de Soporte Técnico con Base de Conocimiento, Analizador Financiero de Proveedores, o Asistente de Triaje de Reclamos Logísticos) con al menos 3 flujos de negocio end-to-end.

### 2. Checklist de Producción Obligatorio
- **Autenticación y Tenants**: Registro, login, cambio de organización activa y roles (\`owner\`, \`member\`, \`viewer\`).
- **Persistencia Híbrida**: Tablas transaccionales normalizadas + embeddings indexados con HNSW filtrados por \`organizationId\`.
- **Resiliencia IA**: Fallback o manejo claro ante timeouts/rate-limits del proveedor LLM, validación Zod de cada tool call y sanitización de salidas Markdown/HTML.
- **Calidad Verificable**: Pipeline CI verde en GitHub, cobertura unitaria en lógica crítica y pruebas E2E de los 2 flujos principales.`,
    sampleArchitectureNotes: `## Notas de Arquitectura — Capstone SaaS Multi-Tenant AI

- **Aislamiento Multi-Tenant**: Crear un helper central \`requireTenantContext()\` que resuelva sesión + membresía en \`organization_member\` antes de ejecutar cualquier Server Action o Route Handler.
- **Evitar Over-Engineering**: Mantener un monolito modular en Next.js App Router (o Next.js + servicio FastAPI si el dominio exige procesamiento pesado en Python), con límites claros entre \`domain/\`, \`db/\`, \`ai/\` y \`app/\`.
- **Preparación para Entrevistas**: Cada decisión técnica (por qué Drizzle vs Prisma, por qué HNSW vs IVFFlat, cómo se previene IDOR y cómo se evalúa el RAG) queda documentada como un ADR breve de 1 página para defender en entrevistas técnicas en inglés o español.`,
  },
];

export const DELTA_UPDATES: SeedDeltaUpdate[] = [
  {
    id: "delta-nextjs-16-cache-proxy",
    slug: "delta-nextjs-16-cache-components-proxy",
    lessonSlug: "nextjs-app-router-rsc-cache",
    phaseNumber: 2,
    technology: "Next.js 16",
    versionLabel: "v16.1 / 2026-2027",
    title: "Cache Components explícito (`use cache`) y migración de `middleware.ts` a `proxy.ts`",
    summary:
      "Actualización crítica de Next.js 16: el cacheo pasa a ser opt-in con la directiva `use cache`, `cookies()`/`headers()` son estrictamente asíncronos y `proxy.ts` reemplaza la convención clásica de middleware.",
    estimatedMinutes: 12,
    deltaMarkdown: `### ¿Qué cambió en Next.js 16 respecto al modelo anterior?

1. **Opt-in Caching con \`"use cache"\` (Cache Components)**
   - En lugar de asumir cacheo implícito en \`fetch\` o rutas estáticas opacas, habilitás \`cacheComponents: true\` en \`next.config.ts\` y marcás explícitamente funciones, componentes o páginas con \`"use cache"\`.
   - Combiná \`cacheLife("hours")\` y \`cacheTag("catalog")\` para invalidación granular con \`revalidateTag("catalog", "max")\` o \`updateTag("catalog")\` dentro de Server Actions.

2. **\`proxy.ts\` en lugar de \`middleware.ts\`**
   - Next.js 16 estandariza el archivo \`src/proxy.ts\` exportando \`export function proxy(request: NextRequest)\` ejecutado en el runtime Node.js predecible para enrutamiento, cabeceras y comprobaciones ligeras de cookie.
   - **Regla de oro**: mantené \`proxy.ts\` liviano (sin consultas pesadas a DB); la verificación criptográfica completa de sesión y permisos RBAC siempre ocurre dentro del Server Component, Route Handler o Server Action.

3. **APIs dinámicas asíncronas obligatorias**
   - \`await cookies()\`, \`await headers()\`, \`await params\` y \`await searchParams\` ya no admiten acceso síncrono. Tipá siempre \`params: Promise<{ slug: string }>\` en páginas y layouts.`,
  },
  {
    id: "delta-ai-sdk-v7-structured",
    slug: "delta-vercel-ai-sdk-v7-output-object",
    lessonSlug: "llms-streaming-tool-calling-structured-outputs",
    phaseNumber: 4,
    technology: "Vercel AI SDK",
    versionLabel: "v7 / 2026-2027",
    title: "Unificación en `streamText` + `Output.object` y transporte tipado en `useChat`",
    summary:
      "En AI SDK v7 las salidas estructuradas se unifican bajo `generateText`/`streamText` con la opción `output: Output.object({ schema })`, y `useChat` adopta partes tipadas (`UIMessage.parts`) y transporte configurable.",
    estimatedMinutes: 14,
    deltaMarkdown: `### Patrón actualizado en Vercel AI SDK v7 (2026/2027)

1. **Adiós a la bifurcación innecesaria para Structured Outputs**
   - Usá \`generateText\` o \`streamText\` con \`output: Output.object({ schema: myZodSchema })\` en lugar de mantener flujos separados heredados. Esto permite combinar **tool calling** y **salida estructurada validada** en una misma llamada.
   - Accedé al resultado validado mediante \`result.output\` (y en streaming con \`result.partialOutputStream\`).

2. **\`stopWhen: stepCountIs(n)\` para bucles agénticos seguros**
   - En lugar de límites implícitos, definí explícitamente \`stopWhen: stepCountIs(5)\` para acotar la cantidad máxima de pasos de herramientas y controlar latencia y costos.

3. **\`useChat\` con \`DefaultChatTransport\` y \`parts\`**
   - Renderizá \`message.parts\` diferenciando \`part.type === "text"\`, \`reasoning\` y llamadas a herramientas (\`tool-*\`) con \`toUIMessageStreamResponse()\` en el Route Handler.`,
  },
  {
    id: "delta-tailwind-v4-css-first",
    slug: "delta-tailwind-v4-css-first-tokens",
    lessonSlug: "html5-semantico-y-tailwind-v4",
    phaseNumber: 2,
    technology: "Tailwind CSS",
    versionLabel: "v4.1+ / 2026",
    title: "Configuración CSS-first con `@import 'tailwindcss'`, `@theme` y `@utility`",
    summary:
      "Tailwind v4 elimina la necesidad de `tailwind.config.js` en la mayoría de proyectos: los design tokens viven directamente en CSS nativo usando variables CSS y detección automática de contenido.",
    estimatedMinutes: 9,
    deltaMarkdown: `### Lo esencial de Tailwind CSS v4 en producción

1. **Sin \`tailwind.config.js\` por defecto**
   - Tu hoja principal (\`globals.css\`) arranca con \`@import "tailwindcss";\` y define tokens directamente en \`@theme { --color-brand: oklch(0.62 0.21 255); --font-sans: "Inter", sans-serif; }\`.
   - Cada token declarado en \`@theme\` genera automáticamente utilidades (\`bg-brand\`, \`text-brand\`) y queda expuesto como variable CSS real en \`:root\`.

2. **Espaciado dinámico y Container Queries nativas**
   - Ya no dependés de una escala rígida para cada múltiplo: utilidades como \`w-17\`, \`gap-13\` o \`@container\` (\`@md:grid-cols-3\`) funcionan de serie sin plugins adicionales.

3. **Precaución en migraciones**
   - Evitá clases removidas o renombradas (\`shadow-sm\` ahora es \`shadow-xs\`, \`ring\` por defecto es \`1px\`, y usá \`outline-hidden\` en lugar de \`outline-none\` cuando proveas anillo de foco accesible).`,
  },
  {
    id: "delta-postgres-drizzle-17-18",
    slug: "delta-postgresql-18-drizzle-orm-patterns",
    lessonSlug: "postgresql-indices-transacciones-drizzle",
    phaseNumber: 3,
    technology: "PostgreSQL & Drizzle ORM",
    versionLabel: "PG 17/18 + Drizzle",
    title: "Consultas relacionales seguras, `UUIDv7` nativo y transacciones con `onConflict`",
    summary:
      "Buenas prácticas actuales de PostgreSQL 17/18 con Drizzle ORM: claves ordenables por tiempo (UUIDv7) sin fragmentación B-Tree, transacciones tipadas y prevención de N+1 con CTEs/joins.",
    estimatedMinutes: 11,
    deltaMarkdown: `### Actualización PostgreSQL 17/18 + Drizzle ORM

1. **Clave primaria y fragmentación de índices B-Tree**
   - PostgreSQL 18 incorpora soporte nativo para \`uuidv7()\` (monotónicamente creciente por timestamp), reduciendo drásticamente la fragmentación de páginas en índices B-Tree frente a UUIDv4 aleatorio. En PG 17 o anterior, podés generarlo en aplicación o usar \`text\` / ULID / UUIDv7 desde Node.js.

2. **\`RETURNING\` en \`INSERT / UPDATE / DELETE\` y \`onConflictDoUpdate\`**
   - Evitá hacer un \`SELECT\` previo seguido de \`INSERT\` (race condition clásico). Usá \`db.insert(table).values(...).onConflictDoUpdate({ target: ..., set: ... }).returning()\` en una sola sentencia atómica.

3. **Prevención de bloqueos prolongados**
   - Nunca ejecutes llamadas HTTP a APIs externas (Stripe, Gemini, R2) dentro de una transacción \`db.transaction\`. Confirmá primero la intención en DB (\`pending\`), llamá al proveedor externo con clave de idempotencia y actualizá el estado en una segunda transacción corta.`,
  },
  {
    id: "delta-pgvector-08-iterative",
    slug: "delta-pgvector-08-iterative-hnsw-rag",
    lessonSlug: "rag-hibrido-pgvector-y-evaluacion",
    phaseNumber: 4,
    technology: "pgvector & RAG",
    versionLabel: "pgvector 0.8+ / 2026",
    title: "Iterative Index Scans en `pgvector 0.8` para filtros multi-tenant sin resultados vacíos",
    summary:
      "Cómo evitar el problema clásico de post-filtering en HNSW (cuando filtrar por `tenantId` devolvía 0 filas aunque existieran documentos) usando `hnsw.iterative_scan`.",
    estimatedMinutes: 10,
    deltaMarkdown: `### El fin del bug silencioso de filtros + HNSW en RAG Multi-Tenant

1. **El problema clásico en \`pgvector < 0.8\`**
   - Si una tabla contiene 1 millón de chunks de 500 clientes y filtrás \`WHERE organization_id = $1 ORDER BY embedding <=> $2 LIMIT 10\`, el índice HNSW tradicional exploraba solo \`ef_search = 40\` vecinos globales y luego aplicaba el \`WHERE\`, pudiendo devolver **0 resultados** para tenants pequeños.

2. **Solución en \`pgvector 0.8+\`: Iterative Index Scans**
   - Habilitá dentro de la sesión o transacción de búsqueda:
     \`\`\`sql
     SET LOCAL hnsw.iterative_scan = relaxed_order;
     SET LOCAL hnsw.max_scan_tuples = 20000;
     \`\`\`
   - El motor continúa recorriendo el grafo HNSW automáticamente hasta reunir suficientes candidatos que cumplan el \`WHERE organization_id = $1\`, garantizando recall alto sin perder aislamiento multi-tenant.

3. **Complemento obligatorio**
   - Para tablas muy grandes, combiná índice parcial o índice B-Tree en \`(organization_id)\` más búsqueda híbrida con \`tsvector\` y RRF.`,
  },
  {
    id: "delta-react-19-activity-actions",
    slug: "delta-react-19-actions-optimistic-activity",
    lessonSlug: "react-19-composicion-y-estado",
    phaseNumber: 2,
    technology: "React 19",
    versionLabel: "React 19.2 / 2026",
    title: "Actions con `useActionState`, `useOptimistic`, `useEffectEvent` y `<Activity>`",
    summary:
      "Domina el modelo moderno de React 19: formularios sin estado manual de loading, actualizaciones optimistas integradas, menos `useEffect` frágiles gracias a `useEffectEvent` y preservación de estado con `<Activity>`.",
    estimatedMinutes: 11,
    deltaMarkdown: `### Novedades prácticas de React 19 (19.0 → 19.2)

1. **\`useActionState\` + \`useOptimistic\` para mutaciones reales**
   - Reemplazá pares manuales \`isLoading\` + \`error\` + \`onSubmit\` por \`const [state, formAction, isPending] = useActionState(serverOrAsyncAction, initialState)\`.
   - Envolvé actualizaciones instantáneas de lista o likes con \`useOptimistic\`: React revierte automáticamente si la transición falla o al resolverse el estado definitivo del servidor.

2. **\`useEffectEvent\` (React 19.2)**
   - Separá la lógica no reactiva dentro de efectos (ej. leer el tema actual o logger al disparar un evento de conexión) sin añadir dependencias innecesarias ni suprimir reglas del linter \`react-hooks/exhaustive-deps\`.

3. **Componente \`<Activity mode="hidden" | "visible">\`**
   - Permite pre-renderizar o ocultar paneles (como pestañas de un editor o drawers complejos) preservando su estado interno y pausando efectos mientras están ocultos.`,
  },
];

export const LAB_CHALLENGES: LabChallenge[] = [
  {
    id: "lab-01-money-split",
    title: "Prorrateo exacto de facturas sin pérdida de centavos",
    level: "Fundamental",
    language: "typescript",
    estimatedMinutes: 20,
    description:
      "Implementá la función `splitAmountProportionally(totalCents, weights)` que reparta un monto entero en centavos según pesos positivos utilizando el método del resto mayor (Largest Remainder / Hamilton). La suma del array devuelto debe ser siempre exactamente igual a `totalCents`, y no se pueden usar números flotantes no validados para acumular diferencias.",
    starterCode: `export function splitAmountProportionally(
  totalCents: number,
  weights: readonly number[],
): number[] {
  // TODO: validar que totalCents sea entero >= 0 y weights no sea vacío ni tenga pesos <= 0
  // TODO: calcular la cuota entera base y repartir los centavos restantes
  //       ordenando por mayor parte fraccionaria (desempate por menor índice)
  throw new Error("Not implemented");
}`,
    hint: "Calculá `numerator = totalCents * weight` y `totalWeight = sum(weights)`. La parte entera es `Math.floor(numerator / totalWeight)` y el resto comparable sin floats es `numerator % totalWeight`.",
    focusTopics: ["TypeScript estricto", "Aritmética financiera entera", "Invariantes", "Edge cases"],
  },
  {
    id: "lab-02-rate-limiter",
    title: "Sliding Window Rate Limiter en memoria con limpieza O(1) amortizada",
    level: "Intermedio",
    language: "typescript",
    estimatedMinutes: 25,
    description:
      "Construí una clase `SlidingWindowLimiter` para proteger endpoints de IA contra abuso por usuario/tenant. Debe permitir como máximo `limit` solicitudes dentro de `windowMs` milisegundos, aceptar un reloj inyectable `now: () => number` para testabilidad y devolver `{ allowed: boolean; remaining: number; resetAtMs: number }`.",
    starterCode: `export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAtMs: number;
}

export class SlidingWindowLimiter {
  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly now: () => number = () => Date.now(),
  ) {}

  consume(key: string): RateLimitResult {
    // TODO: purgar timestamps vencidos fuera de [current - windowMs, current]
    // y decidir si se acepta la petición sin mutar si está bloqueada.
    throw new Error("Not implemented");
  }
}`,
    hint: "Almacená un array ordenado de timestamps por `key`. Eliminá los elementos iniciales cuyo `ts <= currentTime - windowMs`, verificá `timestamps.length < limit` antes de insertar el nuevo timestamp y calculá `resetAtMs` a partir del timestamp más antiguo vigente.",
    focusTopics: ["Estructuras de datos", "Testabilidad con Clock inyectado", "Rate limiting", "TypeScript"],
  },
  {
    id: "lab-03-url-query-state",
    title: "Parser tipado y seguro de filtros de catálogo desde URLSearchParams",
    level: "Intermedio",
    language: "typescript",
    estimatedMinutes: 20,
    description:
      "En Next.js App Router, los `searchParams` llegan como strings arbitrarios o arrays manipulados por el usuario. Escribí `parseCatalogFilters(rawParams)` que normalice `page` (>= 1, max 100), `sort` (`'newest' | 'price_asc' | 'price_desc'`), `tags` (únicos, trim, máximo 5) y `q` (string sanitizado max 80 chars) sin lanzar excepciones ante valores corruptos.",
    starterCode: `export type SortOption = "newest" | "price_asc" | "price_desc";

export interface CatalogFilters {
  page: number;
  sort: SortOption;
  tags: string[];
  q: string;
}

export function parseCatalogFilters(
  raw: Record<string, string | string[] | undefined>,
): CatalogFilters {
  // TODO: devolver siempre un objeto CatalogFilters válido y seguro
  throw new Error("Not implemented");
}`,
    hint: "Creá un helper `firstParam(value)` para manejar `string | string[] | undefined`. Validá `Number.isFinite` y acotá con `Math.min(100, Math.max(1, Math.trunc(n)))`. Usá `Set` para deduplicar `tags`.",
    focusTopics: ["Next.js App Router", "Validación defensiva", "URL State", "Type narrowing"],
  },
  {
    id: "lab-04-sql-rrf-hybrid",
    title: "Consulta SQL de Búsqueda Híbrida (pgvector + FTS) con RRF multi-tenant",
    level: "Avanzado",
    language: "sql",
    estimatedMinutes: 30,
    description:
      "Completá la query PostgreSQL para recuperar los 8 fragmentos más relevantes de un contrato perteneciente a un `organization_id` específico, fusionando ranking vectorial HNSW (`<=>`) y búsqueda léxica (`tsvector`) mediante Reciprocal Rank Fusion (constante k = 60).",
    starterCode: `-- Parámetros esperados:
-- $1: organization_id (text)
-- $2: query_embedding (vector(1536))
-- $3: query_text (text)

WITH vector_candidates AS (
  SELECT
    id,
    ROW_NUMBER() OVER (ORDER BY embedding <=> $2) AS vec_rank
  FROM document_chunk
  WHERE organization_id = $1
  ORDER BY embedding <=> $2
  LIMIT 30
),
fts_candidates AS (
  -- TODO: rankear los top 30 candidatos por ts_rank_cd con websearch_to_tsquery('spanish', $3)
  -- filtrando estrictamente por organization_id = $1
  SELECT NULL::text AS id, 1 AS fts_rank WHERE false
)
-- TODO: unir ambos CTEs con FULL OUTER JOIN, calcular rrf_score = COALESCE(1.0/(60 + vec_rank), 0) + COALESCE(1.0/(60 + fts_rank), 0)
-- y hacer JOIN con document_chunk para devolver id, content, page_number y rrf_score LIMIT 8;`,
    hint: "En `fts_candidates` filtrá `search_vector @@ websearch_to_tsquery('spanish', $3)`. Usá `FULL OUTER JOIN` sobre `COALESCE(v.id, f.id)` porque un chunk relevante puede aparecer solo en uno de los dos top-30.",
    focusTopics: ["PostgreSQL", "pgvector HNSW", "Full-Text Search", "RRF", "Multi-tenancy"],
  },
  {
    id: "lab-05-idempotent-webhook",
    title: "Procesador de Webhooks idempotente con verificación HMAC y transacción Drizzle",
    level: "Avanzado",
    language: "typescript",
    estimatedMinutes: 30,
    description:
      "Implementá el handler `processPaymentWebhook` que verifique la firma HMAC-SHA256 en tiempo constante (`timingSafeEqual`), registre el `eventId` en una tabla de eventos procesados para garantizar idempotencia ante reintentos concurrentes de la pasarela y actualice la factura solo si aún no fue procesada.",
    starterCode: `import crypto from "node:crypto";

export interface WebhookInput {
  rawBody: string;
  signatureHeader: string | null;
  secret: string;
}

export function verifyHmacSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
): boolean {
  // TODO: calcular HMAC-SHA256 hex de rawBody y comparar usando crypto.timingSafeEqual
  // cuidando que ambos buffers tengan exactamente la misma longitud antes de comparar.
  throw new Error("Not implemented");
}`,
    hint: "Si `signatureHeader` es null o no es hex válido de 64 caracteres, retorná `false` antes de llamar a `crypto.timingSafeEqual`, ya que `timingSafeEqual` lanza `RangeError` si los buffers tienen distinto largo.",
    focusTopics: ["Seguridad Web", "HMAC timingSafeEqual", "Idempotencia", "Webhooks"],
  },
  {
    id: "lab-06-pydantic-sanitizer",
    title: "Validador y detector de Prompt Injection para chunks RAG en Python",
    level: "Producción",
    language: "python",
    estimatedMinutes: 25,
    description:
      "Implementá un modelo Pydantic v2 y función de verificación de citas para un pipeline RAG en Python: dado el texto original de los chunks recuperados y la respuesta estructurada del LLM, verificá que cada cita (`verbatim_quote`) exista realmente tras normalizar espacios/mayúsculas y detectá marcadores sospechosos de inyección en la ingesta.",
    starterCode: `import re
from pydantic import BaseModel, Field

class CitationCheckResult(BaseModel):
    valid: bool
    matched_chunk_id: str | None = None
    reason: str

def normalize_text(value: str) -> str:
    return re.sub(r"\\s+", " ", value).strip().casefold()

def verify_verbatim_citation(
    quote: str,
    chunks: list[tuple[str, str]],
) -> CitationCheckResult:
    # TODO: validar longitud mínima de quote (>= 12 chars)
    # y comprobar si normalize_text(quote) aparece en alguno de los chunks (id, text)
    raise NotImplementedError`,
    hint: "No permitas citas vacías o triviales como `'el contrato'` que coincidirían por azar; exigí un umbral mínimo razonable (ej. 12 caracteres tras normalizar) y devolvé el primer `chunk_id` coincidente.",
    focusTopics: ["Python 3.12", "Pydantic v2", "RAG Grounding", "Anti-alucinación"],
  },
];

export const AI_AUDIT_EXERCISES: AiAuditExercise[] = [
  {
    id: "audit-01-sqli",
    title: "Auditoría 01: Búsqueda dinámica de facturas generada por IA",
    category: "Security",
    difficulty: "Intermedio",
    estimatedMinutes: 12,
    buggyCode: `import { sql } from "drizzle-orm";
import { db } from "@/db";

export async function searchInvoices(tenantId: string, query: string, sortCol: string) {
  const safeLimit = 25;
  const rawQuery = \`
    SELECT id, invoice_number, total_cents, status
    FROM invoice
    WHERE tenant_id = '\${tenantId}'
      AND (invoice_number ILIKE '%\${query}%' OR customer_name ILIKE '%\${query}%')
    ORDER BY \${sortCol} DESC
    LIMIT \${safeLimit}
  \`;
  return db.execute(sql.raw(rawQuery));
}`,
    plantedBugs: [
      "SQL Injection crítica mediante `sql.raw` interpolando `tenantId` y `query` directamente en el string SQL.",
      "SQL Injection de identificador en `ORDER BY ${sortCol}`: incluso con parámetros vinculados, los nombres de columna no pueden parametrizarse y requieren una whitelist estricta.",
      "Fuga de datos entre tenants si un atacante inyecta `' OR '1'='1` en `query` o `tenantId`.",
    ],
    expectedFixSummary:
      "Reemplazar `sql.raw` por el query builder tipado de Drizzle (`eq`, `and`, `or`, `ilike`) con parámetros vinculados y mapear `sortCol` mediante un diccionario/whitelist explícito.",
    referenceFix: `import { and, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { invoice } from "@/db/schema";

const SORT_COLUMNS = {
  createdAt: invoice.createdAt,
  totalCents: invoice.totalCents,
  invoiceNumber: invoice.invoiceNumber,
} as const;

type AllowedSort = keyof typeof SORT_COLUMNS;

export async function searchInvoices(
  tenantId: string,
  query: string,
  sortCol: string,
) {
  const cleanQuery = query.trim().slice(0, 80);
  const sortColumn =
    sortCol in SORT_COLUMNS
      ? SORT_COLUMNS[sortCol as AllowedSort]
      : invoice.createdAt;

  return db
    .select({
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      totalCents: invoice.totalCents,
      status: invoice.status,
    })
    .from(invoice)
    .where(
      and(
        eq(invoice.tenantId, tenantId),
        cleanQuery
          ? or(
              ilike(invoice.invoiceNumber, \`%\${cleanQuery}%\`),
              ilike(invoice.customerName, \`%\${cleanQuery}%\`),
            )
          : undefined,
      ),
    )
    .orderBy(desc(sortColumn))
    .limit(25);
}`,
  },
  {
    id: "audit-02-race-condition",
    title: "Auditoría 02: Débito de saldo en wallet con condición de carrera (TOCTOU)",
    category: "Concurrency",
    difficulty: "Avanzado",
    estimatedMinutes: 15,
    buggyCode: `import { eq } from "drizzle-orm";
import { db } from "@/db";
import { wallet, walletTransaction } from "@/db/schema";

export async function debitWallet(walletId: string, amountCents: number, refId: string) {
  const [current] = await db.select().from(wallet).where(eq(wallet.id, walletId));
  if (!current) throw new Error("Wallet not found");
  if (current.balanceCents < amountCents) {
    throw new Error("Insufficient funds");
  }

  const newBalance = current.balanceCents - amountCents;
  await db.update(wallet).set({ balanceCents: newBalance }).where(eq(wallet.id, walletId));
  await db.insert(walletTransaction).values({
    id: refId,
    walletId,
    deltaCents: -amountCents,
  });
  return { balanceCents: newBalance };
}`,
    plantedBugs: [
      "Race condition TOCTOU (Time-of-Check to Time-of-Use): dos requests concurrentes leen el mismo `balanceCents`, ambos pasan el `if` y ambos sobreescriben el saldo perdiendo un débito o dejando saldo negativo.",
      "Falta de transacción ACID: si falla el `insert` en `walletTransaction`, el saldo ya quedó descontado sin registro en el ledger.",
      "Falta validación de `amountCents > 0` y entero seguro (un monto negativo acreditaría dinero).",
    ],
    expectedFixSummary:
      "Validar `amountCents` positivo y entero, envolver en `db.transaction`, ejecutar un `UPDATE` atómico condicional (`balance_cents >= amountCents` y `balance_cents - amountCents`) con `.returning()`, o usar `SELECT ... FOR UPDATE`, e insertar el movimiento en la misma transacción.",
    referenceFix: `import { and, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { wallet, walletTransaction } from "@/db/schema";

export async function debitWallet(walletId: string, amountCents: number, refId: string) {
  if (!Number.isSafeInteger(amountCents) || amountCents <= 0) {
    throw new Error("amountCents must be a positive safe integer");
  }

  return db.transaction(async (tx) => {
    const [updated] = await tx
      .update(wallet)
      .set({
        balanceCents: sql\`\${wallet.balanceCents} - \${amountCents}\`,
      })
      .where(and(eq(wallet.id, walletId), gte(wallet.balanceCents, amountCents)))
      .returning({ balanceCents: wallet.balanceCents });

    if (!updated) {
      throw new Error("Wallet not found or insufficient funds");
    }

    await tx.insert(walletTransaction).values({
      id: refId,
      walletId,
      deltaCents: -amountCents,
    });

    return { balanceCents: updated.balanceCents };
  });
}`,
  },
  {
    id: "audit-03-idor",
    title: "Auditoría 03: Route Handler de descarga clínica vulnerable a IDOR",
    category: "Authorization",
    difficulty: "Intermedio",
    estimatedMinutes: 12,
    buggyCode: `import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { medicalReport } from "@/db/schema";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ reportId: string }> },
) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { reportId } = await context.params;
  const [report] = await db
    .select()
    .from(medicalReport)
    .where(eq(medicalReport.id, reportId));

  if (!report) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ report });
}`,
    plantedBugs: [
      "IDOR (Insecure Direct Object Reference / Broken Object Level Authorization): verifica autenticación (`session`), pero nunca comprueba si el usuario pertenece al `organizationId` del reporte ni si su rol o `patientId` tiene permiso para leerlo.",
      "Un usuario autenticado de cualquier otra cuenta puede enumerar o adivinar `reportId` y leer historias clínicas ajenas.",
    ],
    expectedFixSummary:
      "Aplicar autorización a nivel de objeto filtrando la consulta por pertenencia verificada (`organizationId` del usuario autenticado o relación directa con `patientId`/`doctorId`) y validar el rol antes de devolver datos.",
    referenceFix: `import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { medicalReport, organizationMember } from "@/db/schema";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ reportId: string }> },
) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { reportId } = await context.params;

  const [authorizedRecord] = await db
    .select({ report: medicalReport, role: organizationMember.role })
    .from(medicalReport)
    .innerJoin(
      organizationMember,
      eq(organizationMember.organizationId, medicalReport.organizationId),
    )
    .where(
      and(
        eq(medicalReport.id, reportId),
        eq(organizationMember.userId, session.user.id),
      ),
    );

  if (!authorizedRecord) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (
    authorizedRecord.role === "patient" &&
    authorizedRecord.report.patientUserId !== session.user.id
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ report: authorizedRecord.report });
}`,
  },
  {
    id: "audit-04-n-plus-one",
    title: "Auditoría 04: Dashboard de progreso con problema N+1 y sobre-fetching",
    category: "Performance",
    difficulty: "Intermedio",
    estimatedMinutes: 12,
    buggyCode: `import { eq } from "drizzle-orm";
import { db } from "@/db";
import { bootcampPhase, lesson, userLessonProgress } from "@/db/schema";

export async function getPhaseOverview(userId: string) {
  const phases = await db.select().from(bootcampPhase);
  const result = [];

  for (const phase of phases) {
    const lessons = await db
      .select()
      .from(lesson)
      .where(eq(lesson.phaseId, phase.id));

    let completed = 0;
    for (const item of lessons) {
      const [progress] = await db
        .select()
        .from(userLessonProgress)
        .where(eq(userLessonProgress.lessonId, item.id));
      if (progress?.userId === userId && progress.status === "completed") {
        completed++;
      }
    }
    result.push({ phaseId: phase.id, title: phase.title, total: lessons.length, completed });
  }
  return result;
}`,
    plantedBugs: [
      "N+1 anidado severo: ejecuta 1 query de fases + P queries de lecciones + L queries de progreso (decenas de round-trips secuenciales a PostgreSQL por cada carga de página).",
      "Bug lógico y de privacidad en `userLessonProgress`: filtra solo por `lessonId` en SQL y luego compara `progress?.userId === userId` en JS; si otro usuario completó antes la lección, `limit` implícito del primer elemento oculta el progreso real del usuario actual.",
      "Sobre-fetching: hace `SELECT *` descargando `contentMarkdown` completo de todas las lecciones solo para contar `lessons.length`.",
    ],
    expectedFixSummary:
      "Consolidar en una única consulta agregada SQL con `LEFT JOIN` (filtrando `userId` en la condición `ON` del join de progreso) y `COUNT`, o máximo 2 queries planas en paralelo sin bucles.",
    referenceFix: `import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { bootcampPhase, lesson, userLessonProgress } from "@/db/schema";

export async function getPhaseOverview(userId: string) {
  return db
    .select({
      phaseId: bootcampPhase.id,
      title: bootcampPhase.title,
      total: sql<number>\`count(distinct \${lesson.id})::int\`,
      completed: sql<number>\`count(distinct case when \${userLessonProgress.status} = 'completed' then \${lesson.id} end)::int\`,
    })
    .from(bootcampPhase)
    .leftJoin(lesson, eq(lesson.phaseId, bootcampPhase.id))
    .leftJoin(
      userLessonProgress,
      and(
        eq(userLessonProgress.lessonId, lesson.id),
        eq(userLessonProgress.userId, userId),
      ),
    )
    .groupBy(bootcampPhase.id, bootcampPhase.title, bootcampPhase.number)
    .orderBy(asc(bootcampPhase.number));
}`,
  },
  {
    id: "audit-05-xss-html",
    title: "Auditoría 05: Renderizado de respuesta IA con `dangerouslySetInnerHTML` (XSS)",
    category: "Frontend Security",
    difficulty: "Avanzado",
    estimatedMinutes: 14,
    buggyCode: `"use client";

function simpleMarkdownToHtml(markdown: string): string {
  return markdown
    .replace(/\\*\\*(.*?)\\*\\*/g, "<strong>$1</strong>")
    .replace(/\\[(.*?)\\]\\((.*?)\\)/g, '<a href="$2" target="_blank">$1</a>')
    .replace(/\\n/g, "<br />");
}

export function AiAnswerCard({ answerMarkdown }: { answerMarkdown: string }) {
  return (
    <article className="rounded-xl border p-4">
      <div dangerouslySetInnerHTML={{ __html: simpleMarkdownToHtml(answerMarkdown) }} />
    </article>
  );
}`,
    plantedBugs: [
      "Stored/Reflected XSS directo: `simpleMarkdownToHtml` no escapa etiquetas HTML crudas (`<img src=x onerror=...>`, `<script>`), permitiendo ejecución de JavaScript arbitrario si un documento RAG o prompt malicioso induce HTML en la respuesta del LLM.",
      "Esquema de URL peligroso en enlaces Markdown `[click](javascript:alert(1))` que bypassa filtros simples de etiquetas `<script>`.",
      "Falta `rel=\"noopener noreferrer\"` en enlaces `target=\"_blank\"`.",
    ],
    expectedFixSummary:
      "Evitar `dangerouslySetInnerHTML` con regex caseros; usar un renderizador React seguro (`react-markdown` con plugins seguros que no habiliten HTML crudo por defecto y validando protocolos `https:`/`http:` únicamente) o sanitizar estrictamente con `DOMPurify` + validación de esquema URL.",
    referenceFix: `"use client";

import ReactMarkdown from "react-markdown";

function isSafeUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url, "https://example.invalid");
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function AiAnswerCard({ answerMarkdown }: { answerMarkdown: string }) {
  return (
    <article className="rounded-xl border p-4 prose prose-sm dark:prose-invert">
      <ReactMarkdown
        components={{
          a: ({ href, children }) =>
            isSafeUrl(href) ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ) : (
              <span>{children}</span>
            ),
        }}
      >
        {answerMarkdown}
      </ReactMarkdown>
    </article>
  );
}`,
  },
];

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: "prompt-vitest-suite",
    title: "Generación de Suite Unitaria Determinista en Vitest",
    category: "Testing & QA",
    useCase:
      "Crear pruebas unitarias enfocadas en invariantes de negocio, casos borde y mocks explícitos sin tests frágiles.",
    template: `Actuá como Senior TypeScript Engineer. Necesito una suite de pruebas en Vitest para el módulo descrito abajo.

Contexto del módulo:
- Archivo objetivo: {{filePath}}
- Reglas de negocio / invariantes críticas: {{invariants}}

Requisitos obligatorios:
1. Usá \`describe\`, \`it\` y \`expect\` de \`vitest\` sin dependencias globales implícitas.
2. Cubrí: happy path, entradas inválidas/límite (0, negativos, strings vacíos, arrays vacíos), errores de dominio esperados y verificación de idempotencia si aplica.
3. No uses \`Date.now()\` ni \`Math.random()\` reales: usá \`vi.useFakeTimers()\` o inyectá dependencias deterministas.
4. No escribas tests tautológicos que solo re-implementen la función; probá contratos observables.

Código fuente:
\`\`\`ts
{{sourceCode}}
\`\`\``,
    variables: ["filePath", "invariants", "sourceCode"],
    tips: [
      "Especificá siempre las invariantes de negocio antes de pegar el código; si no, la IA solo testea lo que el código ya hace (incluidos sus bugs).",
      "Pedí explícitamente evitar `toMatchSnapshot()` en lógica de dominio.",
    ],
  },
  {
    id: "prompt-openapi-contract",
    title: "Documentación OpenAPI 3.1 y Contratos Zod",
    category: "Backend & APIs",
    useCase:
      "Derivar una especificación OpenAPI 3.1 precisa con códigos de error semánticos a partir de Route Handlers o controladores.",
    template: `Generá una especificación OpenAPI 3.1 en YAML para el endpoint descrito, alineada con nuestros esquemas Zod existentes.

Detalles del endpoint:
- Método y ruta: {{methodAndPath}}
- Requisitos de autenticación y roles permitidos: {{authPolicy}}
- Códigos HTTP esperados: 200/201, 400 (validación), 401, 403, 404, 409 (si hay conflictos) y 429 (rate limit).

Reglas:
- Incluí ejemplos realistas (no "string" o "foo").
- Documentá explícitamente cabeceras requeridas (\`Idempotency-Key\`, \`Authorization\`) y paginación por cursor si aplica.
- Marcá todos los campos \`required\` y \`additionalProperties: false\` donde corresponda.

Código o esquema fuente:
\`\`\`ts
{{handlerOrSchema}}
\`\`\``,
    variables: ["methodAndPath", "authPolicy", "handlerOrSchema"],
    tips: [
      "Exigí ejemplos realistas para detectar rápido si un tipo es ambiguo (por ejemplo, montos en centavos vs decimales).",
      "Revisá que no queden campos sensibles internos (passwordHash, tokens) en el schema de respuesta.",
    ],
  },
  {
    id: "prompt-legacy-refactor",
    title: "Refactorización Segura de Código Legacy (Strangler / Caracterización)",
    category: "Architecture & Refactoring",
    useCase:
      "Limpiar funciones acopladas o difíciles de mantener sin romper contratos públicos ni introducir regresiones.",
    template: `Actuá como Staff Software Engineer realizando una refactorización incremental y segura.

Objetivo del refactor: {{refactorGoal}}
Restricciones no negociables:
- Mantener 100% compatibilidad hacia atrás con la firma pública: {{publicSignature}}
- Cero cambios de comportamiento observables salvo corrección explícita de: {{knownBugsOrNone}}
- Eliminar \`any\`, anidamiento excesivo (> 3 niveles) y efectos secundarios ocultos.

Entregá tu respuesta en este orden exacto:
1. Lista de riesgos de regresión detectados en el código actual.
2. Tests de caracterización mínimos para fijar el comportamiento actual antes de tocar código.
3. Código refactorizado paso a paso con funciones puras pequeñas y tipos estrictos.

Código legacy:
\`\`\`ts
{{legacyCode}}
\`\`\``,
    variables: ["refactorGoal", "publicSignature", "knownBugsOrNone", "legacyCode"],
    tips: [
      "Nunca pidas 'reescribí todo mejor'; fijá la firma pública y pedí tests de caracterización primero.",
      "Limitá el alcance a un módulo o función por iteración para poder revisar el diff línea por línea.",
    ],
  },
  {
    id: "prompt-owasp-threat-model",
    title: "Modelado de Amenazas OWASP Top 10 & API Security",
    category: "Security & Audit",
    useCase:
      "Auditar un flujo nuevo (auth, pagos, webhooks, RAG o multi-tenancy) antes de llevarlo a producción.",
    template: `Realizá un Threat Model pragmático basado en OWASP Top 10 y OWASP API Security Top 10 para la siguiente arquitectura/funcionalidad.

Descripción del flujo: {{featureDescription}}
Actores y activos sensibles: {{actorsAndAssets}}
Stack técnico: {{techStack}}

Para cada amenaza relevante entregá una tabla con:
1. Vector de ataque concreto (incluyendo BOLA/IDOR, SSRF, XSS, SQLi, Race Conditions o Prompt Injection si hay IA).
2. Impacto real en el negocio (Confidencialidad, Integridad, Disponibilidad).
3. Mitigación técnica exacta en nuestro stack (archivo, middleware, constraint SQL o validación).
4. Test automatizado sugerido para verificar que la mitigación sigue vigente en CI.`,
    variables: ["featureDescription", "actorsAndAssets", "techStack"],
    tips: [
      "Incluí explícitamente el rol de un atacante autenticado de otro tenant; la mayoría de fallos graves en SaaS son BOLA/IDOR, no usuarios anónimos.",
    ],
  },
  {
    id: "prompt-sql-explain",
    title: "Análisis de Plan de Ejecución PostgreSQL (`EXPLAIN ANALYZE`)",
    category: "Database & Performance",
    useCase:
      "Diagnosticar por qué una query es lenta en PostgreSQL y diseñar índices compuestos o parciales correctos.",
    template: `Actuá como PostgreSQL Performance Engineer. Analizá esta query, su esquema e índice actual, y el output de \`EXPLAIN (ANALYZE, BUFFERS)\`.

Query SQL / Drizzle:
\`\`\`sql
{{sqlQuery}}
\`\`\`

Definición de tabla e índices actuales:
\`\`\`sql
{{tableDdl}}
\`\`\`

Salida de EXPLAIN (ANALYZE, BUFFERS):
\`\`\`text
{{explainOutput}}
\`\`\`

Entregá:
1. Diagnóstico raíz (ej. Seq Scan inesperado, sort en disco, estimación errónea de filas, índice no usado por orden de columnas o función no SARGable).
2. Índice exacto recomendado (\`CREATE INDEX CONCURRENTLY ...\`) explicando el orden de columnas (igualdad antes que rango) o condición \`WHERE\` si es parcial.
3. Reescritura de la query si hace falta (ej. keyset/cursor pagination en vez de \`OFFSET\` alto).`,
    variables: ["sqlQuery", "tableDdl", "explainOutput"],
    tips: [
      "Pegá siempre el `EXPLAIN (ANALYZE, BUFFERS)` real y el DDL de índices existentes; sin eso cualquier recomendación es especulativa.",
      "Recordá usar `CONCURRENTLY` en tablas productivas con tráfico para no bloquear escrituras.",
    ],
  },
  {
    id: "prompt-pr-description",
    title: "Redacción de Pull Request Técnico Claro y Revisable",
    category: "Team Collaboration",
    useCase:
      "Transformar un diff o lista de commits en una descripción de PR concisa que acelere el code review.",
    template: `Redactá la descripción de un Pull Request profesional en español (o inglés técnico si el repo es internacional) siguiendo estándares de equipos remotos.

Contexto del ticket / PRD: {{ticketContext}}
Resumen de cambios o \`git diff --stat\`:
\`\`\`text
{{diffSummary}}
\`\`\`

Estructura requerida:
- **Título (Conventional Commit)**: \`feat(...): ...\` o \`fix(...): ...\`
- **Qué cambia y por qué**: máximo 4 líneas enfocadas en la decisión técnica y el impacto al usuario/sistema.
- **Decisiones clave y trade-offs**: qué alternativas se descartaron.
- **Cómo probarlo localmente**: pasos reproducibles y comandos ejecutados (\`typecheck\`, \`test\`, \`e2e\`).
- **Riesgos / Migraciones / Env vars**: indicar explícitamente si hay cambios de esquema DB o variables nuevas.`,
    variables: ["ticketContext", "diffSummary"],
    tips: [
      "Un buen PR explica el *por qué* de las decisiones y qué quedó explícitamente fuera de alcance, no repite línea por línea el diff.",
    ],
  },
];
