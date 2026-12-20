import "server-only";
import type {
  CodeReviewIssue,
  InterviewRubric,
  LeanCanvasData,
  VentureScenarioTrack,
} from "@/db/schema";
import { fetchLiveWeather, searchDocsAndWeb } from "@/lib/ai/tools";

const SPOILER_REGEX =
  /\b(haceme la tarea|hazme la tarea|dame todo el c[oó]digo|pasame la respuesta|resuelvelo todo|resolvelo todo|dame la soluci[oó]n completa|decime la opci[oó]n correcta)\b/i;

const WEATHER_REGEX = /\b(clima|tiempo|temperatura|llueve|pron[oó]stico)\b.*?(?:en\s+)?([A-ZÁÉÍÓÚÑa-záéíóúñ\s]{3,35})/i;

export async function generateAlisFallbackReply(input: {
  message: string;
  alias?: string;
  contextType?: string;
  contextTitle?: string;
}): Promise<string> {
  const name = input.alias || "corazón";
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
      return `¡Hola, ${name}! Consulté el clima en vivo para **${wx.city}${wx.country ? `, ${wx.country}` : ""}** 💙\n\n- **Condición:** ${wx.condition}\n- **Temperatura:** ${wx.temperatureC}°C (sensación térmica ${wx.feelsLikeC}°C)\n- **Humedad:** ${wx.humidityPct}%\n- **Viento:** ${wx.windKmh} km/h\n\n*Fuente: ${wx.source}.* Si estás por arrancar a estudiar, ¡un mate o un cafecito y a romperla!`;
    }
    return `¡Hola, ${name}! Intenté consultar el clima en tiempo real para **${city}**, pero el servicio no respondió recién. Probá de nuevo en unos segundos y mientras tanto contame en qué te puedo ayudar hoy 💙`;
  }

  // 2. Socratic anti-spoiler mode
  if (SPOILER_REGEX.test(text) || (input.contextType === "lesson" && /(soluci[oó]n|respuesta|haceme)/i.test(lower))) {
    const topicLabel = input.contextTitle ? ` sobre **${input.contextTitle}**` : "";
    return `¡Ay, ${name}! Sabés que te quiero ayudar un montón, pero **no es buena idea darte toda la solución servida de una sola vez**${topicLabel} 💙. Cuando copiás el resultado completo, tu cerebro se saltea justo el momento en que realmente aprendés a depurar y defender código en entrevistas.\n\nHagámoslo **juntos y paso a paso**, ¿te parece?\n\n1. **Primero definamos el contrato:** ¿qué entrada recibe el problema y qué salida exacta esperás?\n2. **Segundo, el caso feliz:** escribí solo la primera línea o el pseudocódigo del flujo principal.\n3. **Tercero, los casos borde:** ¿qué debería pasar si llega un dato vacío, nulo o duplicado?\n\nContame qué pensás para el paso 1 y yo te doy la siguiente pista con cariño.`;
  }

  // 3. Documentation & general RAG fallback
  const search = await searchDocsAndWeb(text, 3);
  const top = search.docs[0];
  if (top && top.score > 0.12) {
    const contextLine = input.contextTitle ? ` dentro de **${input.contextTitle}**` : "";
    return `¡Hola, ${name}! Qué buena pregunta${contextLine} 💙\n\nRevisé la documentación curada de **TobIA's Core** y esto es lo más relevante (**${top.technology} · ${top.version}**):\n\n> **${top.title}**\n> ${top.snippet}...\n\nFuente oficial: ${top.url}\n\nPara asegurarnos de que te quede clarísimo: ¿querés que lo bajemos a una analogía del mundo real, o preferís que te tire un mini reto práctico para probarlo? *(Podés guardar esta respuesta con el botón "Guardar nota").*`;
  }

  if (search.webSummary) {
    return `¡Hola, ${name}! Esto encontré para orientarte de forma clara y directa 💙\n\n${search.webSummary}\n\n¿Querés que profundicemos en cómo aplicarlo a tu proyecto o te preparo un esquema paso a paso para tu cuaderno de notas?`;
  }

  // 4. General sweet professional mentoring
  const scopeNote = input.contextTitle
    ? `Estamos viendo **${input.contextTitle}**. `
    : "";
  return `¡Hola, ${name}! Qué lindo que estés avanzando hoy 💙 ${scopeNote}Contame exactamente qué parte te genera dudas o qué estás intentando construir y lo vamos desmenuzando juntos.\n\nMientras tanto, tres preguntas rápidas para destrabar cualquier problema técnico:\n- ¿Cuál es el comportamiento actual vs. el esperado?\n- ¿Qué error exacto o síntoma ves (en consola, red o tipos)?\n- ¿Qué cambio mínimo podrías probar ahora para verificar tu hipótesis?\n\nCuando me compartas eso, avanzamos paso a paso con calma y nivel senior.`;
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
- ${mentionsTx ? "✅ Bien: contemplás transacciones para proteger invariantes." : "⚠️ **Riesgo de race condition:** no mencionaste transacciones ACID ni bloqueo optimista/pesimista (\`SELECT ... FOR UPDATE\`) en escrituras concurrentes."}

### 2. Rendimiento de Base de Datos
- ${mentionsIndex ? "✅ Bien: incluiste índices/claves para evitar sequential scans." : "⚠️ **Cuello de botella probable:** definí índices compuestos en las columnas más filtradas y claves foráneas (\`user_id\`, \`created_at\`, \`status\`)."}

### 3. Seguridad y Autorización (OWASP)
- ${mentionsAuth ? "✅ Bien: considerás autorización/propiedad de recursos." : "🚨 **Riesgo IDOR:** cada endpoint mutador debe validar \`user_id\` / rol desde la sesión verificada en servidor, nunca confiar en un ID enviado por el cliente."}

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
    { id: nanoid(), externalKey: "unicode-ñáé", amountCents: 99999999, label: "Unicode 🚀 日本語 & acentos", createdAt: new Date("2026-01-01T00:00:00Z") },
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
}): {
  tagline: string;
  estimatedMonthsToLaunch: number;
  scenarios: VentureScenarioTrack[];
  leanCanvas: LeanCanvasData;
} {
  const safeHours = Math.max(2, input.weeklyHours || 6);
  const baseMonths = safeHours >= 15 ? 2 : safeHours >= 8 ? 3 : 4;

  const scenarios: VentureScenarioTrack[] = [
    {
      id: "bootstrap_zero",
      name: "Ruta Bootstrap $0",
      initialBudget: "$0 USD",
      timeToValidate: "2 a 3 semanas",
      timeToMonetize: `${baseMonths} a ${baseMonths + 1} meses`,
      weeklyHoursNeeded: `${safeHours} h/semana`,
      riskLevel: "Bajo",
      summary: "Validación manual tipo concierge, preventa antes de programar y cero costos fijos de infraestructura.",
      keyMoves: [
        "Entrevistar a 10 personas del nicho usando The Mom Test (sin vender aún).",
        "Armar landing gratuita + formulario + link de reserva/pago por transferencia.",
        "Entregar el servicio manualmente a los primeros 3 clientes pagos para aprender el proceso real.",
      ],
      firstRevenueChannel: "Venta directa por WhatsApp / LinkedIn / referidos de confianza.",
    },
    {
      id: "low_capital",
      name: "Ruta Capital Bajo",
      initialBudget: "$150 – $500 USD",
      timeToValidate: "1 a 2 semanas",
      timeToMonetize: "6 a 8 semanas",
      weeklyHoursNeeded: `${Math.max(8, safeHours)} h/semana`,
      riskLevel: "Moderado",
      summary: "Dominio propio, MVP SaaS en capa gratuita y pequeñas pruebas controladas de pauta o prospección.",
      keyMoves: [
        "Registrar dominio profesional y desplegar MVP en Vercel/Neon/Cloudflare free tier.",
        "Invertir presupuesto chico en micro-campañas de prueba para medir costo por lead (CPL).",
        "Automatizar onboarding, cobranza y seguimiento post-venta desde la primera semana.",
      ],
      firstRevenueChannel: "Landing de conversión + prospección saliente + pauta local segmentada.",
    },
    {
      id: "accelerated",
      name: "Ruta Acelerada",
      initialBudget: "$1,500+ USD",
      timeToValidate: "1 semana",
      timeToMonetize: "3 a 5 semanas",
      weeklyHoursNeeded: `${Math.max(15, safeHours)} h/semana`,
      riskLevel: "Medio-Alto",
      summary: "Alianzas B2B estratégicas, marca profesional, adquisición paga continua y automatización de entrega.",
      keyMoves: [
        "Cerrar 2–3 socios o clientes ancla B2B antes del lanzamiento público.",
        "Delegar diseño/contenido repetitivo para enfocar 100% del tiempo del fundador en ventas y producto.",
        "Implementar analítica de cohortes, retención y upsells trimestrales.",
      ],
      firstRevenueChannel: "Ventas B2B outbound + partners estratégicos + pauta multicanal.",
    },
  ];

  const leanCanvas: LeanCanvasData = {
    problem: `El segmento "${input.targetMarket}" pierde tiempo, dinero o oportunidades intentando resolver: ${input.ideaSummary.slice(0, 140)}`,
    solution: `Oferta mínima viable enfocada en entregar un resultado medible rápido para ${input.name} sin fricción innecesaria.`,
    uniqueValueProp: `${input.name}: solución práctica y confiable diseñada específicamente para ${input.targetMarket}.`,
    customerSegments: input.targetMarket,
    channels: "Mensajería directa (WhatsApp/LinkedIn), contenido educativo corto, referidos y alianzas locales.",
    revenueStreams: "Suscripción mensual recurrente, abono de implementación inicial o comisión por resultado.",
    costStructure: "Tiempo del fundador + herramientas free tier inicialmente; dominio y marketing variable solo tras validar ventas.",
    keyMetrics: "Entrevistas válidas, tasa de respuesta, primeros clientes pagos, margen bruto y retención a 30/90 días.",
    unfairAdvantage: input.founderSkills
      ? `Combinación de habilidades del fundador (${input.founderSkills.slice(0, 100)}) y cercanía real con el problema.`
      : "Velocidad de ejecución, cercanía al cliente y mejora continua guiada por evidencia real.",
  };

  return {
    tagline: `De la idea a clientes reales en ${input.targetMarket}`,
    estimatedMonthsToLaunch: baseMonths,
    scenarios,
    leanCanvas,
  };
}

export function auditVentureEvidenceFallback(input: {
  moduleTitle: string;
  evidenceType: string;
  content: string;
  hasAttachment: boolean;
}): { verdict: "on_track" | "iterate" | "pivot"; score: number; critique: string; nextActions: string[] } {
  const len = input.content.trim().length;
  const hasNumbers = /\d+/.test(input.content);
  const hasCustomerQuote = /"[^"]+"|dijo|coment[oó]|pidi[oó]|pag[oó]|entrevist/i.test(input.content);

  let score = 58;
  if (len > 80) score += 12;
  if (len > 220) score += 8;
  if (hasNumbers) score += 10;
  if (hasCustomerQuote) score += 8;
  if (input.hasAttachment) score += 6;
  score = Math.min(96, score);

  const verdict: "on_track" | "iterate" | "pivot" = score >= 80 ? "on_track" : score >= 62 ? "iterate" : "pivot";

  return {
    verdict,
    score,
    critique:
      verdict === "on_track"
        ? `Evidencia sólida en **${input.moduleTitle}**. Aportás señales concretas y verificables que reducen el riesgo antes de invertir más tiempo o dinero.`
        : verdict === "iterate"
          ? `Buen avance en **${input.moduleTitle}**, pero todavía falta evidencia cuantitativa más dura (números reales, citas textuales o compromiso de pago) para dar el hito por blindado.`
          : `Atención en **${input.moduleTitle}**: la evidencia actual es demasiado vaga o basada en supuestos. Antes de construir más, validá el problema con personas reales que tengan el dolor hoy.`,
    nextActions: [
      hasNumbers
        ? "Documentá la tasa de conversión exacta entre cada paso del embudo."
        : "Agregá al menos 3 métricas concretas (contactos, respuestas, ventas o horas invertidas).",
      hasCustomerQuote
        ? "Agrupá las objeciones repetidas y convertilas en preguntas frecuentes de tu oferta."
        : "Incluí 3 frases textuales que hayan dicho tus clientes potenciales (sin interpretarlas).",
      "Definí un único experimento pequeño para ejecutar en los próximos 7 días y volver a auditar.",
    ],
  };
}
