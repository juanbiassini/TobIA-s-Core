import "server-only";
import type {
  CodeReviewIssue,
  InterviewRubric,
  LeanCanvasData,
  VentureArchetypeId,
  VentureCustomMetric,
  VentureScenarioTrack,
} from "@/db/schema";
import { fetchLiveWeather, searchDocsAndWeb } from "@/lib/ai/tools";
import {
  VENTURE_ARCHETYPES,
  buildInitialCustomMetrics,
  detectVentureArchetype,
  type VentureModuleBlueprint,
} from "@/lib/venture-archetypes";

const SPOILER_REGEX =
  /\b(haceme la tarea|hazme la tarea|dame todo el c[oó]digo|pasame la respuesta|resuelvelo todo|resolvelo todo|dame la soluci[oó]n completa|decime la opci[oó]n correcta)\b/i;

const WEATHER_REGEX = /\b(clima|tiempo|temperatura|llueve|pron[oó]stico)\b.*?(?:en\s+)?([A-ZÁÉÍÓÚÑa-záéíóúñ\s]{3,35})/i;

export async function generateAlisFallbackReply(input: {
  message: string;
  alias?: string;
  contextType?: string;
  contextTitle?: string;
}): Promise<string> {
  const name = input.alias || "estudiante";
  const text = input.message.trim();
  const lower = text.toLowerCase();

  // 1. Live weather query
  if (/(clima|temperatura|llueve|pron[oó]stico|tiempo\s+en)/i.test(text)) {
    const match = WEATHER_REGEX.exec(text);
    let city = "Montevideo";
    if (match?.[2]) {
      const candidate = match[2]
        .replace(/^(actualmente|hoy|ahora|en)\s+/gi, "")
        .replace(/[¿?.,!]+$/g, "")
        .trim();
      if (candidate.length >= 3 && !/^(actualmente|hoy|ahora)$/i.test(candidate)) {
        city = candidate;
      }
    }
    const wx = await fetchLiveWeather(city);
    if (wx.ok) {
      return `Hola, ${name}. Consulté el estado meteorológico en tiempo real para **${wx.city}${wx.country ? `, ${wx.country}` : ""}**:\n\n- **Condición:** ${wx.condition}\n- **Temperatura:** ${wx.temperatureC}°C (sensación térmica ${wx.feelsLikeC}°C)\n- **Humedad:** ${wx.humidityPct}%\n- **Viento:** ${wx.windKmh} km/h\n\n*Fuente: ${wx.source}.*`;
    }
    return `Hola, ${name}. No fue posible obtener el reporte meteorológico en tiempo real para **${city}** en este momento. Reintentá en unos segundos o indicame tu consulta técnica.`;
  }

  // 2. Socratic anti-spoiler mode
  if (SPOILER_REGEX.test(text) || (input.contextType === "lesson" && /(soluci[oó]n|respuesta|haceme)/i.test(lower))) {
    const topicLabel = input.contextTitle ? ` sobre **${input.contextTitle}**` : "";
    return `Hola, ${name}. No es buena idea entregarte la solución completa de una sola vez${topicLabel}, porque omitir el proceso de diseño y depuración reduce tu capacidad para resolver y defender problemas técnicos reales.\n\nTrabajemos **paso a paso**:\n\n1. **Contrato de datos:** ¿qué entradas exactas recibe el módulo y qué salida o error tipado debe devolver?\n2. **Flujo principal:** redactá un primer esquema o pseudocódigo del caso nominal.\n3. **Casos borde:** ¿cómo debería responder ante valores vacíos, duplicados o fallos externos?\n\nCompartime tu propuesta para el paso 1 y te daré una pista concreta para avanzar.`;
  }

  // 3. Documentation & general RAG fallback
  const search = await searchDocsAndWeb(text, 3);
  const top = search.docs[0];
  if (top && top.score > 0.12) {
    const contextLine = input.contextTitle ? ` en el contexto de **${input.contextTitle}**` : "";
    return `Hola, ${name}. A partir de la documentación técnica indexada en **TobIA's Core**${contextLine}, este es el extracto más relevante (**${top.technology} · ${top.version}**):\n\n> **${top.title}**\n> ${top.snippet}...\n\nFuente oficial: ${top.url}\n\nSi necesitás profundizar, puedo preparar un ejemplo mínimo reproducible o una comparativa técnica de alternativas. *(Podés registrar este extracto en tu Cuaderno mediante "Guardar nota").*`;
  }

  if (search.webSummary) {
    return `Hola, ${name}. Esta es la información encontrada para orientar tu consulta:\n\n${search.webSummary}\n\nIndicame si querés analizar cómo aplicarlo a tu arquitectura actual o estructurarlo como nota técnica.`;
  }

  // 4. General formal technical mentoring
  const scopeNote = input.contextTitle
    ? `Contexto activo: **${input.contextTitle}**. `
    : "";
  return `Hola, ${name}. ${scopeNote}Describime con precisión el problema técnico o decisión de diseño que estás evaluando.\n\nPara analizarlo de forma estructurada, conviene precisar tres puntos:\n- **Comportamiento actual frente al esperado.**\n- **Mensaje de error exacto** (en consola, red, SQL o compilador TypeScript).\n- **Hipótesis o prueba mínima** que ya intentaste verificar.\n\nCon esos datos avanzamos paso a paso.`;
}

export function generateJustInTimeFallback(input: {
  topic: string;
  mode: "analogy" | "deep_dive" | "comparison" | "mental_model";
  experienceLevel: string;
}): { title: string; markdown: string } {
  const { topic, mode, experienceLevel } = input;
  if (mode === "analogy") {
    return {
      title: `Analogía rápida: ${topic}`,
      markdown: `### Explicación intuitiva (${experienceLevel})\n\nImaginá **${topic}** como la cocina de un restaurante profesional de alto tráfico:\n\n- **El contrato de tipos / interfaz** es la comanda estandarizada: nadie cocina sin saber qué ingredientes y porciones van.\n- **La separación de responsabilidades** evita que el mozo también maneje el horno y la caja al mismo tiempo.\n- **El manejo de errores y pruebas** es la inspección de calidad antes de que el plato salga al cliente.\n\n**Regla de oro para el trabajo real:** si tu explicación de *${topic}* no cabe en 30 segundos frente a un Tech Lead, probablemente estés mezclando dos responsabilidades en un mismo módulo.`,
    };
  }
  if (mode === "comparison") {
    return {
      title: `Comparativa técnica: ${topic}`,
      markdown: `### Cuándo usar cada enfoque en **${topic}**\n\n| Enfoque | Ventaja principal | Riesgo en producción | Cuándo elegirlo |\n| --- | --- | --- | --- |\n| **Minimalista / Nativo** | Cero dependencias y máxima velocidad | Reimplementar casos borde de seguridad | Lógica de dominio pura |\n| **Librería estándar del ecosistema** | Mantenido por la comunidad, tipado estricto | Curva de cambios entre versiones | Auth, ORM, validación, AI SDK |\n| **Sobre-arquitectura prematura** | Flexible en teoría | Costo de mantenimiento enorme | Evitar hasta tener demanda real |\n\n**Recomendación 2027:** priorizá un **monolito modular bien tipado** con pruebas automatizadas antes de partir en microservicios.`,
    };
  }
  if (mode === "mental_model") {
    return {
      title: `Modelo mental paso a paso: ${topic}`,
      markdown: `### Checklist mental para dominar **${topic}**\n\n1. **Identificá las fronteras de confianza:** ¿dónde entran datos no confiables (usuario, API externa, LLM)?\n2. **Validá en el borde:** usá esquemas estrictos (Zod / Pydantic) antes de tocar la base de datos.\n3. **Aislá los efectos secundarios:** mantené la lógica de negocio pura para testearla en milisegundos con Vitest.\n4. **Diseñá para fallos:** timeout explícito, mensaje amigable al usuario y log estructurado sin filtrar secretos.\n5. **Medí antes de optimizar:** índices en SQL y caché bien delimitada ganan a la optimización prematura.`,
    };
  }
  return {
    title: `Profundización de producción: ${topic}`,
    markdown: `### Qué evalúa un Tech Lead sobre **${topic}** (${experienceLevel})\n\nEn producción real, **${topic}** no se juzga por si "anda en tu máquina", sino por cómo se comporta bajo concurrencia, datos corruptos y despliegues frecuentes.\n\n- **Invariantes y consistencia:** protegé reglas críticas en la capa de datos (constraints, transacciones ACID, idempotencia).\n- **Observabilidad:** registrá latencia, tasa de error y correlation ID en cada frontera crítica.\n- **Evolución segura:** aplicá cambios compatibles hacia atrás (expand-and-contract) en migraciones y APIs.\n\n> Tip: agregá 1 test de caso borde (input nulo, duplicado o timeout) por cada historia de usuario crítica.`,
  };
}

export function reviewCodeFallback(input: {
  title: string;
  language: string;
  code: string;
}): { score: number; summary: string; issues: CodeReviewIssue[]; positives: string[] } {
  const code = input.code;
  const issues: CodeReviewIssue[] = [];
  const positives: string[] = [];

  if (/\bany\b/.test(code)) {
    issues.push({
      severity: "warning",
      category: "typing",
      title: "Uso de tipo `any` detectado",
      detail: "El uso de `any` desactiva la verificación estática de TypeScript y oculta errores en tiempo de ejecución.",
      recommendation: "Reemplazá `any` por `unknown` con type narrowing o un esquema Zod estricto.",
    });
  } else if (/interface\s+|type\s+|z\.object/.test(code)) {
    positives.push("Buen uso de contratos explícitos de tipos o validación de esquemas.");
  }

  if (/dangerouslySetInnerHTML|innerHTML\s*=/.test(code)) {
    issues.push({
      severity: "critical",
      category: "security",
      title: "Riesgo crítico de XSS",
      detail: "Se inyecta HTML sin sanitización explícita, lo que permite ejecución de scripts arbitrarios (OWASP A03).",
      recommendation: "Renderizá texto plano o sanitizá con DOMPurify antes de insertar HTML.",
    });
  }

  if (/(SELECT|INSERT|UPDATE|DELETE)[\s\S]*(\$\{|\+\s*\w+)/i.test(code)) {
    issues.push({
      severity: "critical",
      category: "security",
      title: "Posible inyección SQL (concatenación directa)",
      detail: "Construir consultas SQL interpolando variables de entrada abre la puerta a SQL Injection.",
      recommendation: "Usá consultas parametrizadas o Drizzle ORM (`eq`, `and`, `sql` tagged template).",
    });
  }

  if (/eval\(|new Function\(/.test(code)) {
    issues.push({
      severity: "critical",
      category: "security",
      title: "Ejecución dinámica insegura (`eval`/`Function`)",
      detail: "Evaluar cadenas como código permite ejecución remota o escalada de privilegios.",
      recommendation: "Reemplazalo por mapeos explícitos, parsers declarativos o tablas de despacho.",
    });
  }

  if (/for\s*\([^)]*\)\s*\{[^}]*await\s+(db|fetch|prisma)/i.test(code)) {
    issues.push({
      severity: "warning",
      category: "performance",
      title: "Posible patrón N+1 / I/O secuencial en bucle",
      detail: "Ejecutar consultas o requests con `await` dentro de un loop degrada severamente la latencia.",
      recommendation: "Usá consultas en lote (`inArray` / JOIN) o `Promise.all` con control de concurrencia.",
    });
  }

  if (/console\.log\(/.test(code)) {
    issues.push({
      severity: "suggestion",
      category: "readability",
      title: "Logs de depuración residuales (`console.log`)",
      detail: "En producción conviene usar logging estructurado y evitar filtrar datos sensibles en consola.",
      recommendation: "Eliminá los `console.log` de debug o reemplazalos por un logger estructurado (pino).",
    });
  }

  if (/password|secret|apikey|token/i.test(code) && /["'`][A-Za-z0-9_\-]{16,}["'`]/.test(code)) {
    issues.push({
      severity: "critical",
      category: "security",
      title: "Posible secreto hardcodeado en el código fuente",
      detail: "Guardar claves o tokens literales expone credenciales en el historial de Git.",
      recommendation: "Mové todos los secretos a variables de entorno (`.env.local` / Secret Manager) y rotá la clave.",
    });
  }

  if (/try\s*\{[\s\S]*catch/.test(code)) {
    positives.push("Incluye manejo explícito de errores con `try/catch`.");
  } else {
    issues.push({
      severity: "suggestion",
      category: "architecture",
      title: "Sin manejo explícito de fallos visibles",
      detail: "No se observa control de errores para operaciones asíncronas o entradas inesperadas.",
      recommendation: "Definí errores tipados de dominio y devolvé mensajes genéricos seguros al cliente.",
    });
  }

  if (/async\s+|await\s+/.test(code) && positives.length < 3) {
    positives.push("Uso limpio de asincronía moderna con `async/await`.");
  }
  if (positives.length === 0) {
    positives.push("El fragmento tiene una estructura clara y legible para comenzar a iterar.");
  }

  const penalty = issues.reduce(
    (sum, i) => sum + (i.severity === "critical" ? 22 : i.severity === "warning" ? 10 : 4),
    0,
  );
  const score = Math.max(25, Math.min(98, 96 - penalty));

  return {
    score,
    summary:
      issues.some((i) => i.severity === "critical")
        ? `Revisión completada para "${input.title}": se detectaron riesgos críticos de seguridad que bloquean un merge a producción. Corregilos antes de aprobar el PR.`
        : issues.length > 0
          ? `Buena base para "${input.title}" (${input.language}), con oportunidades concretas de mejora en tipado, rendimiento y resiliencia.`
          : `Excelente trabajo en "${input.title}": el código está limpio, seguro y bien estructurado.`,
    issues,
    positives,
  };
}

export function generateProjectToolFallback(input: {
  mode: "prd" | "architect" | "seed";
  projectTitle: string;
  businessProblem: string;
  stack: string[];
  userProposal?: string;
}): { title: string; output: string } {
  const stackLine = input.stack.join(", ");
  if (input.mode === "prd") {
    return {
      title: `PRD — ${input.projectTitle}`,
      output: `# Product Requirements Document (PRD): ${input.projectTitle}

## 1. Problema de negocio
${input.businessProblem}

## 2. Objetivos medibles (KPIs)
- **Latencia p95 en operaciones críticas:** < 250 ms.
- **Consistencia:** 0 duplicaciones o condiciones de carrera bajo 50 requests concurrentes.
- **Cobertura de tests:** >= 80% en reglas de dominio y flujos E2E críticos.

## 3. Historias de usuario prioritarias
1. **Como usuario autenticado**, quiero ejecutar la operación principal de forma idempotente para no duplicar registros ante reintentos de red.
2. **Como administrador**, quiero auditar quién creó/modificó cada registro crítico con sello temporal y control de acceso RBAC.
3. **Como cliente**, quiero ver estados de carga, errores claros y validación instantánea en móvil y escritorio.

## 4. Casos borde obligatorios
- Dos usuarios intentando modificar o reservar el mismo recurso en el mismo milisegundo (usar transacción + \`SELECT ... FOR UPDATE\` o constraint \`UNIQUE\`).
- Payloads malformados, unicode extremo, montos negativos o cero.
- Timeout o caída temporal de un servicio externo (fallback + retry exponencial limitado).

## 5. Stack sugerido
${stackLine}

## 6. Criterios de aceptación para el Portafolio
- README profesional con diagrama de arquitectura, decisiones técnicas (ADRs) y comandos reproducibles.
- Suite Vitest + Playwright pasando en GitHub Actions.`,
    };
  }

  if (input.mode === "architect") {
    const proposal = (input.userProposal ?? "").trim();
    const mentionsIndex = /index|índice|unique|primary key/i.test(proposal);
    const mentionsTx = /transac|for update|serializable|atomic/i.test(proposal);
    const mentionsAuth = /rbac|owner|userid|user_id|role|jwt|session|auth/i.test(proposal);
    return {
      title: `Crítica de Arquitectura — ${input.projectTitle}`,
      output: `## Revisión del Tech Lead sobre tu propuesta de arquitectura

${proposal ? `> Analicé tu diseño (${proposal.length} caracteres).` : "> Revisión base para iniciar tu diseño SQL + API."}

### 1. Integridad y Concurrencia
- ${mentionsTx ? "[OK] Contemplás transacciones para proteger invariantes." : "[ADVERTENCIA] **Riesgo de race condition:** no mencionaste transacciones ACID ni bloqueo optimista/pesimista (\`SELECT ... FOR UPDATE\`) en escrituras concurrentes."}

### 2. Rendimiento de Base de Datos
- ${mentionsIndex ? "[OK] Incluiste índices/claves para evitar sequential scans." : "[ADVERTENCIA] **Cuello de botella probable:** definí índices compuestos en las columnas más filtradas y claves foráneas (\`user_id\`, \`created_at\`, \`status\`)."}

### 3. Seguridad y Autorización (OWASP)
- ${mentionsAuth ? "[OK] Considerás autorización/propiedad de recursos." : "[CRÍTICO] **Riesgo IDOR:** cada endpoint mutador debe validar \`user_id\` / rol desde la sesión verificada en servidor, nunca confiar en un ID enviado por el cliente."}

### 4. Próximo paso recomendado
Escribí un diagrama ER mínimo (tablas, PK, FK, UNIQUE) y listá los 3 endpoints críticos con sus códigos HTTP (\`200/201/400/401/403/409/429\`).`,
    };
  }

  return {
    title: `Script de Seeding y Casos Borde — ${input.projectTitle}`,
    output: `\`\`\`ts
// scripts/seed-edge-cases.ts — Generador de carga y datos borde para ${input.projectTitle}
import { nanoid } from "nanoid";

export interface EdgeRecord {
  id: string;
  externalKey: string;
  amountCents: number;
  label: string;
  createdAt: Date;
}

export function buildTestDataset(count = 1000): EdgeRecord[] {
  const edgeCases: EdgeRecord[] = [
    { id: nanoid(), externalKey: "dup-key-001", amountCents: 0, label: "Monto cero límite", createdAt: new Date() },
    { id: nanoid(), externalKey: "unicode-ñáé", amountCents: 99999999, label: "Unicode Internacional 日本語 & acentos", createdAt: new Date("2026-01-01T00:00:00Z") },
    { id: nanoid(), externalKey: "xss-probe", amountCents: 100, label: "<script>alert('test')</script>", createdAt: new Date() },
  ];

  const bulk = Array.from({ length: count }, (_, idx) => ({
    id: nanoid(),
    externalKey: \`seed-\${idx.toString().padStart(5, "0")}\`,
    amountCents: ((idx * 173) % 50000) + 100,
    label: \`Registro de carga #\${idx + 1}\`,
    createdAt: new Date(Date.now() - idx * 60_000),
  }));

  return [...edgeCases, ...bulk];
}
\`\`\`

### Escenarios de prueba sugeridos
1. **Concurrencia:** dispará 20 \`Promise.all\` intentando insertar la misma \`externalKey\` y verificá que solo 1 gane (\`409 Conflict\` en el resto).
2. **Carga:** insertá 5.000 filas y corré \`EXPLAIN ANALYZE\` sobre tu consulta principal para confirmar *Index Scan* y no *Seq Scan*.`,
  };
}

export function evaluateInterviewFallback(input: {
  role: string;
  candidateAnswers: string[];
  liveCode: string;
}): InterviewRubric {
  const combined = input.candidateAnswers.join(" ").toLowerCase();
  const hasArch = /(transac|índice|index|cache|caché|escal|modular|api|rest|sql|rsc|server component|rag|vector)/.test(combined);
  const hasSec = /(segur|auth|owasp|xss|sql injection|csrf|rate limit|rbac|jwt|sesion|sesión|zod|valid)/.test(combined);
  const hasTest = /(test|vitest|playwright|e2e|unit|integraci)/.test(combined);
  const hasTradeoff = /(depende|trade-off|latencia|costo|complejidad|mantener|riesgo)/.test(combined);
  const codeScore = input.liveCode.trim().length > 40 ? 78 : 58;

  const tech = Math.min(95, 62 + (hasArch ? 16 : 0) + (hasSec ? 10 : 0) + Math.min(7, input.candidateAnswers.length * 2));
  const arch = Math.min(94, 58 + (hasArch ? 18 : 0) + (hasTradeoff ? 12 : 0));
  const clarity = Math.min(94, 65 + Math.min(20, Math.floor(combined.length / 60)));
  const problem = Math.min(94, Math.round((codeScore + (hasTest ? 12 : 0) + (hasTradeoff ? 8 : 0)) / 1.1));
  const overall = Math.round((tech + arch + clarity + problem) / 4);

  const strengths: string[] = [];
  if (hasArch) strengths.push("Conectaste las respuestas con decisiones reales de arquitectura y datos.");
  if (hasSec) strengths.push("Demostraste conciencia de seguridad y validación en servidor.");
  if (hasTest) strengths.push("Mencionaste pruebas automatizadas como parte de la definición de terminado.");
  if (hasTradeoff) strengths.push("Pensamiento senior al evaluar trade-offs en lugar de dar respuestas absolutas.");
  if (strengths.length === 0) strengths.push("Buena disposición para estructurar tus respuestas con claridad.");

  const missingConcepts: string[] = [];
  if (!hasSec) missingConcepts.push("Mencionar controles de seguridad concretos (autorización RBAC/owner, validación Zod, OWASP).");
  if (!hasTest) missingConcepts.push("Incluir estrategia de testing (Vitest para lógica crítica, Playwright para flujos E2E).");
  if (!hasTradeoff) missingConcepts.push("Explicitar trade-offs de costo, latencia y mantenibilidad.");
  if (input.liveCode.trim().length <= 40) missingConcepts.push("Completar el bloque de Live Coding con manejo de casos borde.");

  return {
    overallScore: overall,
    technicalAccuracy: tech,
    architectureDepth: arch,
    communicationClarity: clarity,
    problemSolving: problem,
    strengths,
    missingConcepts: missingConcepts.length > 0 ? missingConcepts : ["Profundizar en métricas de observabilidad y SLAs."],
    actionPlan: [
      `Repasá los fundamentos clave del rol **${input.role}** explicándolos en voz alta en menos de 60 segundos.`,
      "Practicá responder con el formato **Contexto -> Decisión -> Trade-off -> Resultado medible**.",
      "Defendé las decisiones de esquema SQL y pruebas de al menos uno de tus proyectos del portafolio.",
    ],
    summary: `Desempeño sólido para **${input.role}** con puntaje global **${overall}/100**. Tenés bases claras; reforzar los conceptos faltantes te va a diferenciar rápido en entrevistas técnicas.`,
  };
}

export function generateVenturePlanFallback(input: {
  name: string;
  ideaSummary: string;
  targetMarket: string;
  founderSkills: string;
  capitalAvailable: string;
  weeklyHours: number;
  archetype?: VentureArchetypeId | "auto";
  intakeAnswers?: Record<string, string>;
}): {
  archetype: VentureArchetypeId;
  tagline: string;
  estimatedMonthsToLaunch: number;
  scenarios: VentureScenarioTrack[];
  leanCanvas: LeanCanvasData;
  canvasLabels: Record<keyof LeanCanvasData, string>;
  customMetrics: VentureCustomMetric[];
  modules: VentureModuleBlueprint[];
} {
  const resolvedArchetype = detectVentureArchetype({
    explicit: input.archetype,
    name: input.name,
    ideaSummary: input.ideaSummary,
    targetMarket: input.targetMarket,
  });
  const bp = VENTURE_ARCHETYPES[resolvedArchetype];
  const answers = input.intakeAnswers ?? {};
  const safeHours = Math.max(2, input.weeklyHours || 6);
  const estimatedMonthsToLaunch = safeHours >= 15 ? 2 : safeHours >= 8 ? 3 : 4;

  const scenarios = bp.buildScenarios({
    name: input.name,
    targetMarket: input.targetMarket,
    weeklyHours: safeHours,
    intakeAnswers: answers,
  });

  const leanCanvas = bp.buildCanvas({
    name: input.name,
    ideaSummary: input.ideaSummary,
    targetMarket: input.targetMarket,
    founderSkills: input.founderSkills,
    intakeAnswers: answers,
  });

  const modules = bp.buildModules({
    name: input.name,
    ideaSummary: input.ideaSummary,
    targetMarket: input.targetMarket,
    intakeAnswers: answers,
  });

  const tagline =
    resolvedArchetype === "creator_media"
      ? `Canal y audiencia en ${input.targetMarket} (${bp.shortLabel})`
      : `${bp.shortLabel} orientado a ${input.targetMarket}`;

  return {
    archetype: resolvedArchetype,
    tagline,
    estimatedMonthsToLaunch,
    scenarios,
    leanCanvas,
    canvasLabels: bp.canvasLabels,
    customMetrics: buildInitialCustomMetrics(resolvedArchetype),
    modules,
  };
}

export function auditVentureEvidenceFallback(input: {
  moduleTitle: string;
  evidenceType: string;
  content: string;
  hasAttachment: boolean;
  archetype?: string;
}): { verdict: "on_track" | "iterate" | "pivot"; score: number; critique: string; nextActions: string[] } {
  const len = input.content.trim().length;
  const hasNumbers = /\d+/.test(input.content);
  const hasDomainSignal =
    /"[^"]+"|dijo|coment[oó]|pidi[oó]|pag[oó]|entrevist|ctr|retenci[oó]n|avd|vistas|views|suscriptor|short|video|episodio|comunidad|pedido|venta/i.test(
      input.content,
    );

  let score = 58;
  if (len > 80) score += 12;
  if (len > 220) score += 8;
  if (hasNumbers) score += 10;
  if (hasDomainSignal) score += 8;
  if (input.hasAttachment) score += 6;
  score = Math.min(96, score);

  const verdict: "on_track" | "iterate" | "pivot" = score >= 80 ? "on_track" : score >= 62 ? "iterate" : "pivot";
  const arch = input.archetype ?? "saas_software";

  let critique = "";
  let nextActions: string[] = [];

  if (arch === "creator_media") {
    critique =
      verdict === "on_track"
        ? `Evidencia editorial sólida en **${input.moduleTitle}**. Los datos de rendimiento (retención, CTR o comentarios de audiencia) permiten iterar con criterio objetivo.`
        : verdict === "iterate"
          ? `Avance parcial en **${input.moduleTitle}**. Sumá métricas verificables del canal (CTR de miniatura, retención a 30 segundos, AVD o comentarios concretos) para validar qué formato funciona.`
          : `Atención en **${input.moduleTitle}**: la evidencia todavía es demasiado general. Antes de invertir más horas en edición, publicá una prueba corta con título/miniatura claros y medí la retención real.`;
    nextActions = [
      hasNumbers
        ? "Compará el CTR de miniatura y la retención en los primeros 30 segundos contra tus últimos 3 videos o Shorts."
        : "Registrá al menos 3 métricas de YouTube/plataforma (impresiones, CTR %, retención media AVD o suscriptores ganados).",
      hasDomainSignal
        ? "Agrupá las preguntas repetidas en los comentarios para convertirlas en guiones de próximos episodios."
        : "Copiá 3 comentarios o dudas textuales de espectadores para ajustar el ángulo del próximo video.",
      "Definí una mejora puntual de gancho inicial, ritmo de edición o cadencia semanal antes de tu siguiente entrega.",
    ];
  } else if (arch === "ecommerce_d2c") {
    critique =
      verdict === "on_track"
        ? `Evidencia comercial consistente en **${input.moduleTitle}**. Tu catálogo y márgenes muestran tracción verificable.`
        : verdict === "iterate"
          ? `Buen progreso en **${input.moduleTitle}**, pero necesitás precisiones sobre conversión de tienda, margen unitario con envío y ticket promedio (AOV).`
          : `En **${input.moduleTitle}** faltan señales reales de compra. Validá demanda y costos logísticos antes de ampliar inventario.`;
    nextActions = [
      "Verificá el margen neto real por pedido descontando comisiones, empaque y costo de envío.",
      "Analizá la tasa de conversión de la ficha de producto y consultas frecuentes de envío.",
      "Ejecutá una prueba de 7 días sobre tu producto principal recopilando reseñas de compradores.",
    ];
  } else if (arch === "education_community") {
    critique =
      verdict === "on_track"
        ? `Evidencia educativa sólida en **${input.moduleTitle}**. La participación y claridad del programa validan el formato.`
        : verdict === "iterate"
          ? `Progreso inicial en **${input.moduleTitle}**. Detallá tasa de finalización, dudas recurrentes y feedback directo de participantes.`
          : `En **${input.moduleTitle}** conviene validar primero un módulo piloto corto con retroalimentación verificable.`;
    nextActions = [
      "Medí qué porcentaje de participantes completó el primer ejercicio práctico o sesión en vivo.",
      "Reuní 3 testimonios concretos sobre claridad del temario y resultado obtenido.",
      "Simplificá el bloque con mayor abandono antes de abrir la siguiente cohorte.",
    ];
  } else if (arch === "local_physical") {
    critique =
      verdict === "on_track"
        ? `Evidencia operativa sólida en **${input.moduleTitle}**. Los datos de afluencia y reservas respaldan la ejecución.`
        : verdict === "iterate"
          ? `Avance parcial en **${input.moduleTitle}**. Registrá reservas semanales, margen por turno/servicio y reseñas locales.`
          : `En **${input.moduleTitle}** se requiere evidencia tangible de demanda local antes de asumir mayores costos fijos.`;
    nextActions = [
      "Documentá ocupación/reservas por franja horaria y costo fijo cubierto por semana.",
      "Solicitá reseñas verificadas en Google Maps tras cada atención completada.",
      "Probá una promoción local acotada de 7 días y medí cuántas personas repiten.",
    ];
  } else if (arch === "mobile_gaming") {
    critique =
      verdict === "on_track"
        ? `Evidencia sólida de producto interactivo en **${input.moduleTitle}**. Los datos de playtest, retención o wishlists permiten iterar el core loop con precisión.`
        : verdict === "iterate"
          ? `Avance parcial en **${input.moduleTitle}**. Sumá métricas de retención D1/D7, duración de sesión, wishlists/descargas o feedback directo de playtesters.`
          : `En **${input.moduleTitle}** faltan pruebas jugables reales. Antes de producir más contenido, grabá una sesión de playtest de 5 minutos y registrá fricciones.`;
    nextActions = [
      "Medí retención temprana (primeros 2 minutos / Día 1 / Día 7) con usuarios que no hayan visto el proyecto antes.",
      "Registrá valoraciones, comentarios de Discord/Steam o puntos exactos donde abandonan el flujo.",
      "Aplicá un ajuste puntual de game feel/UX o claridad de tienda antes del siguiente ciclo.",
    ];
  } else if (arch === "marketplace_platform") {
    critique =
      verdict === "on_track"
        ? `Evidencia consistente de liquidez en **${input.moduleTitle}**. Se observan señales reales en ambas puntas de la plataforma.`
        : verdict === "iterate"
          ? `Avance parcial en **${input.moduleTitle}**. Detallá cantidad de proveedores activos, solicitudes recibidas, tasa de match y fricciones de confianza.`
          : `En **${input.moduleTitle}** conviene concentrarse en un único micro-mercado y cerrar al menos 3–5 matches asistidos antes de escalar tráfico.`;
    nextActions = [
      "Separá métricas de oferta activa vs demanda real para detectar qué lado frena la liquidez.",
      "Documentá objeciones de pago o intentos de desintermediación observados.",
      "Simplificá un paso del proceso de reserva/match para elevar la tasa de cierre.",
    ];
  } else if (arch === "hardware_industrial") {
    critique =
      verdict === "on_track"
        ? `Evidencia técnica sólida en **${input.moduleTitle}**. Los datos de prototipo, BOM y pruebas en campo reducen el riesgo de manufactura.`
        : verdict === "iterate"
          ? `Avance parcial en **${input.moduleTitle}**. Especificá costo BOM unitario, resultados de pruebas físicas/eléctricas y confirmación de usuarios piloto.`
          : `En **${input.moduleTitle}** no conviene encargar series mayores sin antes validar un prototipo funcional en campo y cartas de intención/preventas.`;
    nextActions = [
      "Actualizá la tabla BOM con cotizaciones reales de al menos 2 proveedores incluyendo empaque y merma.",
      "Documentá incidencias de campo, autonomía/tolerancias y tiempo de ensamblaje por unidad.",
      "Validá disposición de pago con una preventa acotada o piloto B2B firmado.",
    ];
  } else if (arch === "health_wellness") {
    critique =
      verdict === "on_track"
        ? `Evidencia consistente en **${input.moduleTitle}**. La adherencia y evolución documentada respaldan la calidad del acompañamiento.`
        : verdict === "iterate"
          ? `Buen avance en **${input.moduleTitle}**. Agregá tasas de asistencia/adherencia, feedback anonimizado y tasa de renovación mensual.`
          : `En **${input.moduleTitle}** validá un grupo piloto pequeño con seguimiento semanal antes de ampliar agenda o infraestructura.`;
    nextActions = [
      "Registrá el porcentaje de alumnos/pacientes que completaron las pautas de la semana.",
      "Recopilá obstáculos frecuentes de tiempo/adherencia para ajustar el plan.",
      "Asegurá consentimiento y límites éticos/profesionales claros en tu onboarding.",
    ];
  } else if (arch === "arts_events") {
    critique =
      verdict === "on_track"
        ? `Evidencia sólida de producción en **${input.moduleTitle}**. Los números de asistencia/preventa y recepción del público validan la propuesta.`
        : verdict === "iterate"
          ? `Avance parcial en **${input.moduleTitle}**. Precisá ventas/entradas, costos reales frente al punto de equilibrio y tamaño de lista propia.`
          : `En **${input.moduleTitle}** conviene probar un formato íntimo o preventa anticipada para cuidar el presupuesto antes de escalar la producción.`;
    nextActions = [
      "Compará entradas/unidades vendidas contra tu punto de equilibrio incluyendo el buffer de imprevistos.",
      "Capturá fotos, clips y contactos propios (mailing/WhatsApp) para la próxima edición.",
      "Armá o actualizá tu dosier/media kit con resultados verificables para sponsors o venues.",
    ];
  } else if (arch === "nonprofit_impact") {
    critique =
      verdict === "on_track"
        ? `Evidencia de impacto sólida en **${input.moduleTitle}**. Los datos cuantitativos y testimonios respaldan la sostenibilidad y transparencia del proyecto.`
        : verdict === "iterate"
          ? `Buen avance en **${input.moduleTitle}**. Incluí indicadores antes/después (línea base), cantidad de beneficiarios y detalle de costos cubiertos.`
          : `En **${input.moduleTitle}** se requiere un piloto acotado en territorio con medición objetiva antes de solicitar fondos mayores.`;
    nextActions = [
      "Documentá la variación entre línea base y resultado del piloto en una métrica simple.",
      "Publicá un resumen de transparencia de 1 página con recursos usados e impacto logrado.",
      "Identificá al menos 1 aliado institucional o fuente recurrente para sostener el próximo ciclo.",
    ];
  } else {
    critique =
      verdict === "on_track"
        ? `Evidencia sólida en **${input.moduleTitle}**. Aportás datos concretos y verificables que reducen el riesgo antes de invertir más recursos.`
        : verdict === "iterate"
          ? `Buen avance en **${input.moduleTitle}**, pero todavía falta evidencia cuantitativa más precisa (métricas reales, citas textuales o señales de adopción) para consolidar este hito.`
          : `Atención en **${input.moduleTitle}**: la evidencia actual es demasiado general. Conviene ejecutar una prueba directa con usuarios reales antes de continuar construyendo.`;
    nextActions = [
      hasNumbers
        ? "Documentá la tasa de conversión o retención exacta entre cada etapa del flujo."
        : "Agregá al menos 3 métricas concretas (interacciones, respuestas, registros o tiempo invertido).",
      hasDomainSignal
        ? "Agrupá las fricciones o dudas repetidas para priorizar el ajuste de producto o propuesta."
        : "Incluí 3 frases textuales recogidas de usuarios o participantes reales sin reinterpretarlas.",
      "Definí un único experimento acotado para los próximos 7 días y volvé a auditar el resultado.",
    ];
  }

  return {
    verdict,
    score,
    critique,
    nextActions,
  };
}
