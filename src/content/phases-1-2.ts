import type {
  SeedAssessment,
  SeedLesson,
  SeedPhase,
  SeedSkillNode,
} from "@/content/types";

export const PHASES_1_2: SeedPhase[] = [
  {
    id: "phase-1",
    slug: "fundamentos-solidos",
    number: 1,
    title: "Fundamentos Sólidos",
    subtitle:
      "Control de versiones profesional, TypeScript estricto, semántica web moderna y asincronía en el Event Loop",
    description:
      "Construí la base técnica que separa a quien copia código de quien diseña sistemas mantenibles. Vas a dominar el modelo interno de Git, el sistema de tipos estructural de TypeScript en modo estricto, arquitectura de interfaces accesibles con HTML5 y Tailwind CSS v4, y el modelo de concurrencia del Event Loop.",
    weekStart: 1,
    weekEnd: 4,
    estimatedHours: 48,
    posterUrl: "/images/phases/phase-1.jpg",
    technologies: ["Git", "GitHub", "TypeScript", "HTML5", "Tailwind CSS", "Vitest"],
    outcomes: [
      "Resolver conflictos complejos, reescribir historiales con rebase interactivo y recuperar commits perdidos mediante reflog sin perder trabajo.",
      "Modelar dominios de negocio imposibles de representar en estados inválidos usando uniones discriminadas, generics acotados y narrowing exhaustivo.",
      "Maquetar interfaces responsivas, accesibles por teclado y con design tokens nativos en CSS usando HTML5 semántico y Tailwind CSS v4.",
      "Orquestar flujos asíncronos concurrentes con cancelación vía AbortController, manejo determinista de errores y control estricto de microtasks.",
    ],
  },
  {
    id: "phase-2",
    slug: "frontend-moderno-ux",
    number: 2,
    title: "Frontend Moderno y Experiencia de Usuario",
    subtitle:
      "React 19, Server Components en Next.js App Router y estrategia de testing automatizado con Vitest y Playwright",
    description:
      "Pasá de renderizar componentes aislados a diseñar aplicaciones web resilientes de punta a punta. Vas a entender cómo React reconcilia el árbol de Fiber, cómo Next.js divide la ejecución entre servidor y cliente con streaming y caché granular, y cómo blindar flujos críticos de negocio con tests unitarios, de integración y E2E.",
    weekStart: 5,
    weekEnd: 10,
    estimatedHours: 72,
    posterUrl: "/images/phases/phase-2.jpg",
    technologies: ["React", "Next.js", "Tailwind CSS", "TypeScript", "Vitest", "Playwright"],
    outcomes: [
      "Diseñar flujos con mutaciones optimistas, Server Actions y transiciones no bloqueantes en React 19 eliminando waterfalls de useEffect.",
      "Estructurar rutas en Next.js App Router separando correctamente límites Server/Client, streaming con Suspense e invalidación de caché por tags.",
      "Implementar una pirámide de testing práctica combinando Vitest + Testing Library para lógica e interacciones y Playwright para recorridos E2E deterministas.",
      "Diagnosticar cuellos de botella de hidratación, re-renders innecesarios y regresiones visuales antes de llegar a producción.",
    ],
  },
];

export const SKILL_NODES_1_2: SeedSkillNode[] = [
  {
    id: "node-git-pro",
    slug: "git-github-pro",
    phaseId: "phase-1",
    title: "Git & GitHub Profesional",
    summary:
      "Modelo interno de objetos (blob, tree, commit), rebase interactivo, cherry-pick, bisect y flujo de Pull Requests.",
    week: 1,
    estimatedMinutes: 90,
    nodeType: "core",
    prerequisites: [],
    positionX: 0,
    positionY: 80,
    techIcon: "git",
    linkedSlug: "git-github-flujo-profesional",
  },
  {
    id: "node-ts-strict",
    slug: "typescript-estricto",
    phaseId: "phase-1",
    title: "TypeScript Estricto",
    summary:
      "Sistema de tipos estructural, uniones discriminadas, narrowing exhaustivo, satisfies y tipos utilitarios avanzados.",
    week: 2,
    estimatedMinutes: 120,
    nodeType: "core",
    prerequisites: ["node-git-pro"],
    positionX: 220,
    positionY: 20,
    techIcon: "typescript",
    linkedSlug: "typescript-estricto-desde-cero",
  },
  {
    id: "node-html-tailwind",
    slug: "html5-tailwind-v4",
    phaseId: "phase-1",
    title: "HTML5 Semántico & Tailwind v4",
    summary:
      "Árbol de accesibilidad, ARIA práctico, motor CSS-first de Tailwind v4 (@theme), container queries y diseño responsivo.",
    week: 3,
    estimatedMinutes: 110,
    nodeType: "core",
    prerequisites: ["node-git-pro"],
    positionX: 220,
    positionY: 150,
    techIcon: "tailwindcss",
    linkedSlug: "html5-semantico-y-tailwind-v4",
  },
  {
    id: "node-async-promises",
    slug: "asincronia-y-promesas",
    phaseId: "phase-1",
    title: "Event Loop & Asincronía",
    summary:
      "Call stack, microtasks vs macrotasks, concurrencia controlada, AbortController y recuperación ante fallos parciales.",
    week: 4,
    estimatedMinutes: 115,
    nodeType: "core",
    prerequisites: ["node-ts-strict"],
    positionX: 440,
    positionY: 20,
    techIcon: "typescript",
    linkedSlug: "event-loop-promesas-async-await",
  },
  {
    id: "node-exam-1",
    slug: "examen-fase-1",
    phaseId: "phase-1",
    title: "Examen Fase 1: Fundamentos",
    summary:
      "Evaluación integradora de escenarios reales: resolución de historiales Git, tipos estrictos, accesibilidad y asincronía.",
    week: 4,
    estimatedMinutes: 30,
    nodeType: "exam",
    prerequisites: ["node-async-promises", "node-html-tailwind"],
    positionX: 660,
    positionY: 80,
    techIcon: "vitest",
    linkedSlug: "examen-final-fase-1",
  },
  {
    id: "node-react-19",
    slug: "react-19-hooks-rendimiento",
    phaseId: "phase-2",
    title: "React 19: Composición y Estado",
    summary:
      "Reconciliación Fiber, composición sin prop drilling, useActionState, useOptimistic, transiciones y perfilado de renders.",
    week: 6,
    estimatedMinutes: 130,
    nodeType: "core",
    prerequisites: ["node-exam-1"],
    positionX: 900,
    positionY: 80,
    techIcon: "react",
    linkedSlug: "react-19-composicion-y-estado",
  },
  {
    id: "node-nextjs-rsc",
    slug: "nextjs-app-router-rsc",
    phaseId: "phase-2",
    title: "Next.js App Router & RSC",
    summary:
      "Arquitectura Server/Client Components, serialización en frontera RSC, streaming con Suspense, caché e invalidación.",
    week: 8,
    estimatedMinutes: 140,
    nodeType: "core",
    prerequisites: ["node-react-19"],
    positionX: 1130,
    positionY: 20,
    techIcon: "nextjs",
    linkedSlug: "nextjs-app-router-rsc-cache",
  },
  {
    id: "node-testing-fe",
    slug: "testing-vitest-playwright",
    phaseId: "phase-2",
    title: "Testing con Vitest y Playwright",
    summary:
      "Tests de componentes orientados al usuario, interceptación de red con MSW, fixtures y pruebas E2E sin flakiness.",
    week: 9,
    estimatedMinutes: 120,
    nodeType: "lab",
    prerequisites: ["node-react-19"],
    positionX: 1130,
    positionY: 150,
    techIcon: "playwright",
    linkedSlug: "testing-profesional-vitest-playwright",
  },
  {
    id: "node-exam-2",
    slug: "examen-fase-2",
    phaseId: "phase-2",
    title: "Examen Fase 2: Frontend & UX",
    summary:
      "Evaluación técnica de arquitectura React 19, límites RSC en Next.js App Router, caché y estrategia de testing.",
    week: 10,
    estimatedMinutes: 35,
    nodeType: "exam",
    prerequisites: ["node-nextjs-rsc", "node-testing-fe"],
    positionX: 1360,
    positionY: 80,
    techIcon: "nextjs",
    linkedSlug: "examen-final-fase-2",
  },
];

export const LESSONS_1_2: SeedLesson[] = [
  {
    id: "lesson-git-pro",
    slug: "git-github-flujo-profesional",
    phaseId: "phase-1",
    skillNodeId: "node-git-pro",
    week: 1,
    orderIndex: 1,
    title: "Git y GitHub a Nivel de Ingeniería",
    subtitle:
      "Del Grafo Acíclico Dirigido (DAG) interno a rebase interactivo, bisect y Pull Requests auditables",
    estimatedMinutes: 90,
    difficulty: "Fundamental",
    technologies: ["Git", "GitHub"],
    infographicUrl: "/images/infographics/git-dag-workflow.jpg",
    contentMarkdown: `
> [!IMPORTANT] En equipos profesionales, un historial limpio con commits atómicos y Pull Requests pequeños ==reduce el tiempo de revisión y facilita rollbacks seguros==.
## 1. Cómo funciona Git por dentro (más allá de memorizar comandos)

La mayoría de los problemas con Git nacen de pensarlo como un sistema que guarda "diferencias entre archivos". **Git no guarda diffs: guarda snapshots completos comprimidos mediante un grafo acíclico dirigido (DAG) direccionado por contenido.**

Cada vez que ejecutás comandos en \`.git/objects\`, Git manipula cuatro tipos de objetos identificados por su hash criptográfico:

1. **Blob**: almacena únicamente el contenido binario de un archivo, sin nombre ni ruta. Si dos carpetas tienen el mismo archivo idéntico, comparten el mismo blob.
2. **Tree**: representa un directorio; mapea nombres de archivo y permisos hacia hashes de blobs u otros trees anidados.
3. **Commit**: apunta a un único \`tree\` raíz (el estado completo del repo en ese instante), cero o más commits padres, autor, fecha y mensaje.
4. **Tag anotado**: referencia inmutable hacia un objeto (normalmente un commit de release).

Una **rama (branch)** no es una carpeta ni una copia del código: es simplemente un archivo de 41 bytes dentro de \`.git/refs/heads/\` que contiene el hash del último commit. \`HEAD\` es, por defecto, un puntero simbólico hacia la rama activa (\`ref: refs/heads/main\`). Cuando hacés un checkout de un commit específico sin rama, entrás en **detached HEAD**; cualquier commit nuevo ahí queda huérfano en cuanto cambies de rama, salvo que lo rescates con \`git branch\` o \`git reflog\`.

### Las tres áreas y el ciclo real de cambios

- **Working Tree**: tus archivos en disco.
- **Staging Area (Index)** (\`.git/index\`): borrador binario del próximo \`tree\` que vas a confirmar. Permite hacer commits atómicos (\`git add -p\`) separando un fix urgente de un refactor en el mismo archivo.
- **Local Repository** (\`.git/objects\`): base de datos inmutable de snapshots locales.

---

## 2. Merge vs Rebase y cuándo reescribir historial

Tanto \`git merge\` como \`git rebase\` integran trabajo de otra rama, pero modifican el DAG de forma opuesta:

- **Merge (\`--no-ff\` o fast-forward)**: preserva la topología histórica exacta creando un commit de fusión con dos padres. Es seguro en ramas compartidas porque no cambia hashes existentes.
- **Rebase (\`git rebase origin/main\`)**: toma los commits exclusivos de tu rama actual, los reproduce uno por uno sobre la punta de \`main\` y genera **nuevos hashes** porque cambió el commit padre.

> [!WARNING] **Regla en equipos:** Nunca hagas rebase sobre commits que ya están en \`main\` o en una rama compartida por otras personas. En tu rama de feature personal, usá \`git rebase -i\` para compactar commits de "WIP" en unidades lógicas antes de abrir el Pull Request, y sincronizá con \`git push --force-with-lease\` (nunca \`--force\` a secas, porque \`--force-with-lease\` aborta si alguien más subió cambios remotos que no tenés).

### Limpieza quirúrgica con \`rebase -i\` y \`autosquash\`

En lugar de acumular mensajes como \`fix typo\` o \`review fix\`, podés marcar correcciones automáticas:

\`\`\`bash
git commit --fixup <hash-del-commit-original>
git rebase -i --autosquash origin/main
\`\`\`

Git reordena y fusiona automáticamente cada \`fixup!\` en el commit que corresponde, dejando un historial lineal y fácil de revisar archivo por archivo.

---

## 3. Recuperación de desastres y depuración temporal

### \`git reflog\`: tu red de seguridad local

Git no borra commits inmediatamente al hacer \`git reset --hard\` o un mal rebase. Cada movimiento de \`HEAD\` y de las ramas queda registrado localmente en \`.git/logs/\` durante al menos 30 a 90 días (hasta que corre \`git gc\`). Con \`git reflog\` ves el historial cronológico de punteros y podés restaurar cualquier estado exacto con \`git reset --hard HEAD@{3}\` o crear una rama de rescate \`git switch -c rescate HEAD@{3}\`.

### \`git bisect\`: búsqueda binaria de regresiones

Si un endpoint funcionaba hace 400 commits y hoy falla en producción, revisar commit por commit es inviable. \`git bisect\` aplica búsqueda binaria ($O(\\log n)$) sobre el DAG: en 9 pasos aisla el commit culpable entre 500 commits, e incluso puede automatizarse con \`git bisect run npm test\`.

### \`cherry-pick\` y \`worktree\` para hotfixes sin interrupciones

- \`git cherry-pick <sha>\`: aplica el delta de un commit puntual de \`main\` sobre una rama de release sin arrastrar el resto de las features.
- \`git worktree add ../hotfix-pagos main\`: abre una segunda copia de trabajo enlazada al mismo \`.git\` para atender un incidente urgente sin guardar stashes sucios ni perder tu estado de compilación actual.

---

## 4. Flujo profesional en GitHub: Pull Requests y Conventional Commits

Un Pull Request (PR) no es un depósito de código; es una **unidad de revisión de riesgo**. Un PR efectivo cumple con:

1. **Tamaño acotado (200–400 líneas)**: los PRs gigantes reciben aprobaciones superficiales ("LGTM") porque superan la capacidad cognitiva del revisor.
2. **Conventional Commits**: prefijos estandarizados (\`feat:\`, \`fix:\`, \`refactor:\`, \`chore:\`, \`perf:\`) con alcance opcional (\`feat(checkout): validar idempotencia de webhook\`) que habilitan changelogs automáticos y versionado semántico (SemVer).
3. **Branch Protection & Status Checks**: exigir CI verde, al menos una revisión aprobada y resolución de conversaciones antes de habilitar *Squash and Merge* o *Rebase and Merge*.`,
    realWorldUseCase:
      "Un viernes a las 17:30 se detecta que el cálculo de comisiones en el checkout B2B devuelve montos duplicados en producción. Hay 120 commits desde el último tag estable v2.14.0. Usando `git worktree` para no interrumpir la feature en curso, el equipo ejecuta `git bisect run vitest run tests/commissions.test.ts` entre `v2.14.0` y `main`. En 7 iteraciones (menos de 40 segundos) Git identifica el commit exacto que rompió el redondeo, se crea un fix en `hotfix/commission-rounding`, se valida en PR con CI y se aplica `cherry-pick` a la rama de producción sin revertir el trabajo de otros 6 desarrolladores.",
    productionPitfalls: [
      "Usar `git push --force` en lugar de `git push --force-with-lease`: sobrescribe silenciosamente commits que un compañero subió a la misma rama de PR minutos antes.",
      "Ejecutar `git reset --hard` sobre trabajo no stageado ni commiteado: lo que nunca pasó por `git add` no generó blobs en `.git/objects`, por lo que `git reflog` NO puede recuperarlo.",
      "Commitear archivos `.env`, llaves privadas o dumps de base de datos y limitarse a borrarlos en un commit posterior: el secreto sigue intacto en los trees históricos y requiere purga con `git filter-repo` más rotación inmediata de credenciales.",
      "Hacer merge de `main` hacia la rama de feature repetidas veces cuando la política del repo es historial limpio, generando commits de fusión ruidosos que rompen `git bisect` y complican el `cherry-pick` de hotfixes.",
    ],
    codeExamples: [
      {
        title: "Búsqueda automática de regresión con git bisect y recuperación vía reflog",
        language: "bash",
        code: `# 1. Aislar automáticamente qué commit rompió la suite de facturación
git bisect start HEAD v2.14.0
git bisect run npx vitest run src/billing/tax.test.ts
# Git imprime el hash exacto del primer commit malo
git bisect reset

# 2. Escenario de rescate: hiciste reset --hard por error tras un rebase
git reflog --date=relative
# Ejemplo de salida:
# 9a4f1c2 HEAD@{0}: reset: moving to origin/main
# e71b308 HEAD@{1}: commit: feat(auth): rotate refresh token on reuse

# Restaurar una rama segura apuntando al commit previo al accidente
git switch -c recovery/auth-token e71b308`,
        note: "Siempre ejecutá `git bisect reset` al finalizar para salir del estado detached HEAD.",
      },
      {
        title: "Hotfix paralelo con git worktree y fixup limpio antes del PR",
        language: "bash",
        code: `# Sin tocar tus cambios sin commitear en tu feature actual, abrí un worktree limpio
git fetch origin
git worktree add ../tobias-hotfix -b hotfix/webhook-signature origin/main

# ...aplicás el fix y corrés los tests dentro de ../tobias-hotfix...
git -C ../tobias-hotfix add src/webhooks/verify.ts
git -C ../tobias-hotfix commit -m "fix(webhooks): verify raw body with timingSafeEqual"
git -C ../tobias-hotfix push -u origin hotfix/webhook-signature

# Al mergear el PR, limpiás el directorio temporal
git worktree remove ../tobias-hotfix

# En tu rama de feature: compactar correcciones de review automáticamente
git commit --fixup HEAD~2
GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash origin/main
git push --force-with-lease`,
        note: "`GIT_SEQUENCE_EDITOR=:` evita abrir el editor interactivo cuando ya confiás en el orden de `--autosquash`.",
      },
    ],
  },
  {
    id: "lesson-ts-strict",
    slug: "typescript-estricto-desde-cero",
    phaseId: "phase-1",
    skillNodeId: "node-ts-strict",
    week: 2,
    orderIndex: 2,
    title: "TypeScript Estricto y Modelado de Dominio",
    subtitle:
      "Tipado estructural, narrowing exhaustivo, uniones discriminadas y erradicación de estados imposibles",
    estimatedMinutes: 120,
    difficulty: "Intermedio",
    technologies: ["TypeScript"],
    infographicUrl: "/images/infographics/typescript-type-system.jpg",
    contentMarkdown: `
> [!WARNING] TypeScript verifica contratos en ==tiempo de compilación==; para datos externos de red o formularios, combiná tipos estrictos con validación ==Zod en runtime==.
## 1. Tipado estructural vs nominal y el contrato de compilación

TypeScript utiliza un **sistema de tipos estructural (duck typing estático)**: dos tipos son compatibles si sus formas coinciden, sin importar cómo se llamen las interfaces. A diferencia de Java o C#, donde el nombre declara la identidad (tipado nominal), en TypeScript \`{ id: string }\` y \`{ id: string }\` son intercambiables salvo que introduzcas *branded types*.

Además, TypeScript **no existe en tiempo de ejecución**. \`tsc\` borra todas las anotaciones de tipos al emitir JavaScript. Por eso, cualquier dato que cruza una frontera externa (\`fetch\`, \`JSON.parse\`, \`req.body\`, \`localStorage\`) debe tratarse como \`unknown\` y validarse en runtime (por ejemplo con Zod o type guards reales), nunca silenciarse con \`as MiTipo\`.

### Flags estrictos indispensables en \`tsconfig.json\`

- \`"strict": true\`: activa \`strictNullChecks\`, \`noImplicitAny\`, \`strictFunctionTypes\`, entre otros.
- \`"noUncheckedIndexedAccess": true\`: fuerza a que \`arr[0]\` o \`record[key]\` devuelvan \`T | undefined\`, evitando \`Cannot read properties of undefined\` en producción.
- \`"exactOptionalPropertyTypes": true\`: distingue entre una propiedad ausente y una explícitamente definida como \`undefined\`.

---

## 2. \`unknown\` vs \`any\` vs \`never\`, y narrowing exhaustivo

- **\`any\`**: desactiva el type checker. Es contagioso y oculta bugs hasta que explotan en producción.
- **\`unknown\`**: el *top type* seguro. Acepta cualquier valor, pero te impide operar sobre él hasta que reduzcas (narrow) su tipo mediante \`typeof\`, \`instanceof\`, \`in\` o un *user-defined type guard* (\`val is Tipo\`).
- **\`never\`**: el *bottom type* (conjunto vacío). Representa valores imposibles o funciones que nunca retornan. Su uso más poderoso es el **chequeo de exhaustividad** en \`switch\`: si agregás una variante nueva a una unión y olvidás manejarla, el compilador falla en build time.

---

## 3. Uniones discriminadas: haciendo imposibles los estados inválidos

Un antipatrón frecuente es modelar el estado de una petición o pago con múltiples booleanos opcionales:

\`\`\`ts
// ❌ Permite { isLoading: true, error: "Falló", data: {...} } simultáneamente
interface BadState {
  isLoading: boolean;
  error?: string;
  data?: Invoice;
}
\`\`\`

La solución idiomática son las **uniones discriminadas (tagged unions)**: cada variante comparte un campo literal (discriminante, como \`status\`) que habilita un narrowing automático y exacto dentro de cada rama.

---

## 4. Generics, \`satisfies\`, \`infer\` y tipos utilitarios de producción

### El operador \`satisfies\` (TS 4.9+)

Antes de \`satisfies\`, anotar un objeto con \`const routes: Record<string, RouteConfig>\` ampliaba el tipo a cualquier \`string\`, perdiendo el autocompletado de las claves literales exactas. Con \`satisfies\`, validás que el objeto cumpla la forma sin destruir la inferencia específica de cada propiedad.

### \`keyof\`, Mapped Types y Template Literal Types

Combinando generics acotados (\`<T extends Record<string, unknown>, K extends keyof T>\`), \`Pick\`, \`Omit\`, \`Extract\`, \`Exclude\` y template literals (\`\`event:\${Entity}:\${Action}\`\`), podés construir clientes HTTP, buses de eventos y diccionarios de permisos con seguridad de extremo a extremo sin duplicar definiciones.`,
    realWorldUseCase:
      "En una pasarela de cobros multi-moneda, los webhooks de Stripe/MercadoPago y las transferencias bancarias tienen campos distintos según el método y el estado (`pending`, `settled`, `failed`, `refunded`). Modelando el ciclo de vida del pago con uniones discriminadas, `noUncheckedIndexedAccess` y verificación exhaustiva con `never`, cuando producto agrega un nuevo estado `chargeback_disputed`, TypeScript marca automáticamente los 5 switches del backend y del dashboard que necesitan lógica nueva antes de poder compilar.",
    productionPitfalls: [
      "Abusar de type assertions (`data as UserProfile`) sobre respuestas de API: le miente al compilador sin validar en runtime, provocando fallos silenciosos cuando el backend cambia un campo.",
      "Omitir `noUncheckedIndexedAccess` en proyectos con diccionarios o arrays dinámicos: `const first = items[0]; first.id` compila sin errores aunque `items` esté vacío en runtime.",
      "Declarar `enum` numéricos clásicos en TypeScript en lugar de uniones literales (`type Role = 'admin' | 'member'` o `as const`): los enums numéricos permiten asignar cualquier número arbitrario y generan código JS extra incompatible con erasableSyntaxOnly.",
      "Usar `ReturnType<typeof fn>` o `Parameters<typeof fn>` sin entender la varianza en funciones sobrecargadas: TypeScript solo extrae la última firma de la sobrecarga.",
    ],
    codeExamples: [
      {
        title: "Máquina de estados de cobro con unión discriminada y chequeo exhaustivo",
        language: "typescript",
        code: `export type Currency = "USD" | "ARS" | "UYU";

export type PaymentState =
  | { status: "idle" }
  | { status: "authorizing"; attemptId: string; startedAt: number }
  | { status: "settled"; transactionId: string; amountCents: number; currency: Currency }
  | { status: "failed"; code: "INSUFFICIENT_FUNDS" | "GATEWAY_TIMEOUT"; retryable: boolean };

function assertNever(value: never): never {
  throw new Error(\`Estado de pago no contemplado: \${JSON.stringify(value)}\`);
}

export function describePaymentBanner(state: PaymentState): { tone: string; label: string } {
  switch (state.status) {
    case "idle":
      return { tone: "neutral", label: "Listo para iniciar cobro" };
    case "authorizing":
      return { tone: "info", label: \`Autorizando intento \${state.attemptId}...\` };
    case "settled":
      return {
        tone: "success",
        label: \`Acreditado: \${(state.amountCents / 100).toFixed(2)} \${state.currency}\`,
      };
    case "failed":
      return {
        tone: state.retryable ? "warning" : "danger",
        label: state.retryable
          ? \`Error temporal (\${state.code}). Podés reintentar.\`
          : \`Pago rechazado (\${state.code}).\`,
      };
    default:
      return assertNever(state);
  }
}`,
        note: "Si alguien agrega una variante nueva a `PaymentState`, `assertNever(state)` falla en compilación.",
      },
      {
        title: "Type guard en frontera externa + satisfies para preservar claves literales",
        language: "typescript",
        code: `interface PlanPolicy {
  maxSeats: number;
  auditLogDays: number;
  ssoEnabled: boolean;
}

export const PLAN_POLICIES = {
  starter: { maxSeats: 5, auditLogDays: 7, ssoEnabled: false },
  growth: { maxSeats: 25, auditLogDays: 90, ssoEnabled: true },
  enterprise: { maxSeats: 500, auditLogDays: 365, ssoEnabled: true },
} as const satisfies Record<string, PlanPolicy>;

export type PlanTier = keyof typeof PLAN_POLICIES; // "starter" | "growth" | "enterprise"

export function isPlanTier(raw: unknown): raw is PlanTier {
  return typeof raw === "string" && Object.hasOwn(PLAN_POLICIES, raw);
}

export function getSeatsLimit(rawTier: unknown): number {
  if (!isPlanTier(rawTier)) {
    throw new Error("Plan inválido recibido desde la API externa");
  }
  // Narrowing garantizado: PLAN_POLICIES[rawTier] nunca es undefined
  return PLAN_POLICIES[rawTier].maxSeats;
}`,
        note: "`satisfies` valida cada objeto contra `PlanPolicy` sin perder los tipos literales de `PlanTier`.",
      },
    ],
  },
  {
    id: "lesson-html-tailwind",
    slug: "html5-semantico-y-tailwind-v4",
    phaseId: "phase-1",
    skillNodeId: "node-html-tailwind",
    week: 3,
    orderIndex: 3,
    title: "HTML5 Semántico, Accesibilidad y Tailwind CSS v4",
    subtitle:
      "Del Accessibility Tree y navegación por teclado al motor CSS-first con @theme, container queries y :has()",
    estimatedMinutes: 110,
    difficulty: "Intermedio",
    technologies: ["HTML5", "Tailwind CSS"],
    infographicUrl: "/images/infographics/html-aom-tailwind-v4.jpg",
    contentMarkdown: `
> [!TIP] La semántica HTML5 correcta garantiza ==accesibilidad por teclado, navegación asistida y mejor SEO== antes de aplicar estilos con Tailwind CSS v4.
## 1. Semántica HTML5 y el Accessibility Tree

El navegador no solo construye el DOM y el CSSOM; también genera el **Accessibility Tree (AOM)**, consumido por lectores de pantalla (NVDA, VoiceOver), herramientas de automatización y motores de búsqueda. Usar \`<div onClick={...}>\` en lugar de \`<button type="button">\` rompe cinco comportamientos gratuitos que el navegador ya implementa:

- Inclusión automática en el orden de tabulación (\`Tab\`).
- Activación mediante \`Enter\` y \`Space\`.
- Anuncio de rol semántico y estado (\`disabled\`, \`aria-expanded\`).
- Soporte nativo dentro de \`<form>\` (\`submit\` vs \`button\` vs \`reset\`).
- Compatibilidad con lectores de pantalla y selectores resilientes en testing.

### Landmarks y jerarquía de encabezados

Toda página de aplicación debe estructurar sus regiones mediante landmarks nativos: \`<header>\`, \`<nav aria-label="...">\`, \`<main>\`, \`<aside>\` y \`<footer>\`. Solo debe existir un \`<main>\` visible por vista, y los niveles \`<h1>\`–\`<h6>\` nunca deben saltearse por motivos visuales: el tamaño se controla con CSS, no bajando un \`<h2>\` a \`<h4>\` porque "se ve más chico".

### Regla fundamental de ARIA

**La primera regla de ARIA es no usar ARIA si existe un elemento HTML nativo equivalente.** Cuando sí necesitás construir widgets compuestos (combobox, diálogo modal, pestañas), aplicá atributos de estado sincronizados con la UI (\`aria-expanded\`, \`aria-controls\`, \`aria-live="polite"\` para notificaciones dinámicas y \`aria-invalid\` + \`aria-describedby\` para errores de formulario).

---

## 2. Tailwind CSS v4: arquitectura CSS-first sin \`tailwind.config.js\`

Tailwind CSS v4 reemplaza la configuración pesada en JavaScript por un motor compilado en Rust (Lightning CSS + Oxide) configurado directamente en tu hoja CSS mediante directivas nativas:

- **\`@import "tailwindcss";\`**: reemplaza los tres \`@tailwind base/components/utilities\`.
- **\`@theme { ... }\`**: define tus design tokens como CSS Custom Properties reales (\`--color-brand-500\`, \`--font-display\`, \`--spacing-sidebar\`), generando automáticamente utilidades como \`bg-brand-500\` y exponiendo las variables para usarlas en cualquier regla CSS o librería de gráficos.
- **Detección automática de contenido**: escanea archivos del proyecto respetando \`.gitignore\` sin declarar globs manuales (aunque podés sumar fuentes externas con \`@source\`).
- **Cascade Layers nativas (\`@layer theme, base, components, utilities\`)**: elimina guerras de especificidad sin depender de \`!important\`.

---

## 3. Layout moderno: Grid, Flexbox, Container Queries y \`:has()\`

### Cuándo usar Flexbox vs CSS Grid

- **Flexbox**: distribución unidimensional (barras de navegación, alineación ícono + texto, grupos de botones con \`gap\`).
- **CSS Grid**: grillas bidimensionales donde filas y columnas importan al mismo tiempo (\`grid-template-columns: repeat(auto-fit, minmax(280px, 1fr))\` para grillas adaptables sin media queries frágiles).

### Container Queries (\`@container\`)

Un componente reutilizable (como una tarjeta de métrica) no sabe si va a vivir en el área principal de 900px o en un sidebar de 300px. Las media queries miran el viewport; las **Container Queries** (\`@container\` en el padre y \`@md:grid-cols-2\` en el hijo) permiten que el componente se adapte al tamaño real de su contenedor padre.

### Selectores padre reactivos con \`:has()\` y \`group-\`

Con \`has-[input:invalid]:border-red-500\` o \`has-[:checked]:bg-emerald-950/30\`, podés estilizar contenedores padres en CSS puro según el estado de sus hijos, sin JavaScript ni estados de React extra.`,
    realWorldUseCase:
      "En un panel de facturación empresarial con sidebar colapsable, las tarjetas de resumen de facturas deben mostrarse en fila horizontal cuando el panel está expandido, pero apilarse verticalmente si el usuario abre un drawer lateral de auditoría que reduce el ancho del contenedor principal. Con `@container` en Tailwind v4 y controles nativos con `<fieldset>`, `<legend>` y `aria-describedby`, las tarjetas se adaptan sin escuchar eventos `resize` en JS y pasan auditorías WCAG AA de teclado y lector de pantalla.",
    productionPitfalls: [
      "Omitir `type=\"button\"` en botones dentro de un `<form>`: por especificación HTML, un `<button>` sin atributo `type` actúa como `type=\"submit\"` y envía el formulario accidentalmente.",
      "Eliminar el anillo de foco con `outline-none` sin proveer `focus-visible:ring-2`: vuelve imposible navegar la aplicación usando únicamente teclado.",
      "Construir clases dinámicas de Tailwind por concatenación de strings (`bg-${color}-500`): el scanner estático de Tailwind no ejecuta JS y no generará esas utilidades en el CSS final; deben mapearse objetos completos.",
      "Usar media queries globales (`md:flex-row`) dentro de componentes embebibles que cambian de ancho según un sidebar o panel dividido en lugar de usar `@container`.",
    ],
    codeExamples: [
      {
        title: "Configuración CSS-first de Tailwind CSS v4 con tokens semánticos",
        language: "css",
        code: `@import "tailwindcss";

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;

  --color-surface-950: oklch(0.14 0.015 260);
  --color-surface-900: oklch(0.19 0.018 260);
  --color-accent-500: oklch(0.68 0.17 162);
  --color-danger-500: oklch(0.63 0.21 25);

  --radius-card: 0.875rem;
}

@layer base {
  :focus-visible {
    outline: 2px solid var(--color-accent-500);
    outline-offset: 2px;
  }
}`,
        note: "Los tokens definidos en `@theme` generan automáticamente utilidades como `bg-surface-900` y `rounded-card`.",
      },
      {
        title: "Tarjeta adaptable con Container Queries, :has() y accesibilidad real",
        language: "html",
        code: `<section aria-labelledby="billing-heading" class="@container">
  <h2 id="billing-heading" class="sr-only">Métodos de cobro disponibles</h2>

  <label
    class="group flex flex-col @md:flex-row @md:items-center justify-between gap-4 rounded-card border border-white/10 bg-surface-900 p-5 cursor-pointer transition-colors has-[:checked]:border-accent-500 has-[:checked]:bg-accent-500/10"
  >
    <div class="flex items-start gap-3">
      <input
        type="radio"
        name="settlement_method"
        value="wire"
        class="mt-1 size-4 accent-emerald-400"
        aria-describedby="wire-desc"
      />
      <div>
        <span class="block font-medium text-white">Transferencia Bancaria Instantánea</span>
        <span id="wire-desc" class="text-sm text-zinc-400">
          Liquidación T+0 sin comisión de intermediarios para montos superiores a USD 1.000.
        </span>
      </div>
    </div>

    <span class="inline-flex w-fit items-center rounded-full bg-white/5 px-3 py-1 font-mono text-xs text-zinc-300 group-has-[:checked]:text-emerald-300">
      0.0% FEE
    </span>
  </label>
</section>`,
        note: "Notá cómo `has-[:checked]` y `group-has-[:checked]` reaccionan al radio button sin JavaScript ni estados de React.",
      },
    ],
  },
  {
    id: "lesson-async-promises",
    slug: "event-loop-promesas-async-await",
    phaseId: "phase-1",
    skillNodeId: "node-async-promises",
    week: 4,
    orderIndex: 4,
    title: "Event Loop, Promesas y Concurrencia Segura",
    subtitle:
      "Internals de Call Stack, Microtasks vs Macrotasks, Promise combinators y cancelación determinista con AbortController",
    estimatedMinutes: 115,
    difficulty: "Avanzado",
    technologies: ["TypeScript"],
    infographicUrl: "/images/infographics/event-loop-async.jpg",
    contentMarkdown: `
> [!IMPORTANT] No bloquees el hilo principal con trabajo síncrono intensivo; ==las microtareas (Promises) siempre se ejecutan antes que setTimeout o I/O==.
## 1. Arquitectura del Event Loop: por qué el orden importa

JavaScript ejecuta código de aplicación en un **único hilo principal** (salvo Web Workers o Worker Threads), pero delega I/O, timers y red al entorno (libuv en Node.js o APIs del navegador). Para entender bugs de timing y bloqueos de UI, tenés que distinguir cuatro estructuras:

1. **Call Stack**: pila LIFO de marcos de ejecución síncronos. Mientras haya código en el Call Stack, ni el navegador puede repintar frames (60/120fps) ni Node puede responder otra request.
2. **Microtask Queue**: cola de prioridad alta donde entran callbacks de \`Promise.then/catch/finally\`, \`queueMicrotask\` y la continuación tras cada \`await\`.
3. **Macrotask (Task) Queue**: timers (\`setTimeout\`, \`setInterval\`), eventos de DOM y callbacks de I/O.
4. **Render Queue (en navegadores)**: el navegador solo puede recalcular estilos, layout y paint **entre macrotasks**, una vez que la Microtask Queue quedó completamente vacía.

### La regla crítica de drenado de Microtasks

Cuando el Call Stack queda vacío, el Event Loop ejecuta **todas** las microtasks pendientes (incluidas nuevas microtasks encoladas por otras microtasks) antes de pasar a la siguiente macrotask o al render. Un bucle recursivo de \`Promise.resolve().then(loop)\` congela la pestaña aunque no use \`while(true)\`.

---

## 2. Anatomía interna de \`Promise\` y \`async/await\`

Una \`Promise\` es una máquina de estados de una sola transición: nace en \`pending\` y pasa de forma inmutable a \`fulfilled\` (con un valor) o \`rejected\` (con una razón).

\`async/await\` es azúcar sintáctico sobre Promesas y generadores:

- Toda función \`async\` envuelve su retorno en \`Promise.resolve(...)\`.
- El código antes del primer \`await\` se ejecuta **síncronamente**.
- Al encontrar \`await expr\`, la ejecución de esa función se suspende y el resto de su cuerpo se agenda como una **microtask** cuando \`expr\` se resuelva.

---

## 3. Patrones de concurrencia: evitando waterfalls secuenciales

Escribir dos \`await\` seguidos para llamadas independientes duplica la latencia total:

\`\`\`ts
// ❌ Waterfall secuencial: 400ms + 400ms = 800ms
const user = await fetchUser(id);
const invoices = await fetchInvoices(id);
\`\`\`

Elegí el combinador correcto según la tolerancia a fallos de tu caso de uso:

- **\`Promise.all([p1, p2])\`**: falla rápido (*fail-fast*) en cuanto una promesa rechaza. Ideal cuando todos los datos son obligatorios.
- **\`Promise.allSettled([p1, p2])\`**: espera a todas y devuelve \`{ status: "fulfilled", value } | { status: "rejected", reason }\`. Fundamental en dashboards o envíos batch donde un fallo parcial no debe tirar el resto.
- **\`Promise.race([p1, timeout])\`**: resuelve o rechaza con la primera que termine. Útil para timeouts, aunque siempre conviene cancelar la operación perdedora.
- **\`Promise.any([p1, p2])\`**: resuelve con la primera exitosa e ignora rechazos salvo que fallen todas (\`AggregateError\`). Ideal para consultar réplicas redundantes.

---

## 4. Cancelación, Timeouts y Concurrencia Acotada

En producción, una promesa que ya no te interesa (porque el usuario navegó a otra vista o venció un SLA de 3 segundos) sigue consumiendo sockets, CPU o cuotas de API si no la cancelás.

\`AbortController\` y \`AbortSignal\` son el estándar nativo tanto en browsers como en Node.js:

- \`AbortSignal.timeout(3000)\` crea una señal que aborta automáticamente por timeout sin boilerplate de \`setTimeout\`.
- \`AbortSignal.any([userSignal, AbortSignal.timeout(5000)])\` combina cancelación manual y timeout en una sola señal.
- **Concurrencia acotada (Semaphore / Pool)**: si tenés 2.000 URLs o registros que procesar contra una API externa, lanzar \`Promise.all\` sobre los 2.000 elementos satura los file descriptors y dispara rate limits (HTTP 429). Debés limitar el paralelismo a un pool fijo (por ejemplo, 5–10 workers concurrentes).`,
    realWorldUseCase:
      "Un servicio de conciliación bancaria necesita consultar 3 proveedores externos en paralelo al abrir el detalle de un cliente, con un presupuesto máximo de latencia de 2.5 segundos, cancelación inmediata si el operador cierra el modal y degradación elegante si uno de los proveedores secundarios está caído. Combinando `AbortSignal.any`, `Promise.allSettled` y una utilidad de retry exponencial con jitter solo para errores transitorios (429/503), la pantalla renderiza siempre bajo SLA sin dejar requests colgados.",
    productionPitfalls: [
      "Usar `async` dentro de `Array.prototype.forEach`: `forEach` ignora las promesas devueltas, no espera las iteraciones y deja rechazos sin capturar; debe usarse `for...of` (secuencial) o `Promise.all(items.map(...))` (paralelo).",
      "Olvidar `clearTimeout` o no propagar `signal` al hacer timeout con `Promise.race`: el `fetch` subyacente sigue abierto en memoria y puede completar efectos secundarios tardíos.",
      "Lanzar `Promise.all` sin límite de concurrencia sobre arrays de cientos o miles de ítems: provoca agotamiento de conexiones TCP, errores `ECONNRESET` y bloqueos por rate-limiting.",
      "Dejar promesas rechazadas sin handler (`unhandledRejection`): en Node.js moderno termina el proceso entero con exit code 1.",
    ],
    codeExamples: [
      {
        title: "Fetch resiliente con AbortSignal.any, validación HTTP y retries con jitter",
        language: "typescript",
        code: `export interface FetchJsonOptions {
  timeoutMs?: number;
  maxRetries?: number;
  signal?: AbortSignal;
}

export async function fetchJsonWithRetry<T>(
  url: string,
  validate: (data: unknown) => T,
  options: FetchJsonOptions = {},
): Promise<T> {
  const { timeoutMs = 4000, maxRetries = 2, signal } = options;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const combinedSignal = signal
      ? AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)])
      : AbortSignal.timeout(timeoutMs);

    try {
      const response = await fetch(url, { signal: combinedSignal });

      if (!response.ok) {
        const retryable = response.status === 429 || response.status >= 500;
        if (retryable && attempt < maxRetries) {
          const backoffMs = 200 * 2 ** attempt + Math.random() * 100;
          await new Promise((res) => setTimeout(res, backoffMs));
          continue;
        }
        throw new Error(\`HTTP \${response.status} al consultar \${url}\`);
      }

      const raw: unknown = await response.json();
      return validate(raw);
    } catch (error) {
      if (signal?.aborted) throw error; // Cancelación explícita del llamador: no reintentar
      if (attempt === maxRetries) throw error;
      const backoffMs = 200 * 2 ** attempt + Math.random() * 100;
      await new Promise((res) => setTimeout(res, backoffMs));
    }
  }

  throw new Error("Inalcanzable");
}`,
        note: "Nunca reintentes si el `AbortSignal` del usuario fue abortado; solo reintentá fallos transitorios o de red.",
      },
      {
        title: "Worker pool de concurrencia acotada para procesar lotes sin saturar APIs",
        language: "typescript",
        code: `export async function mapWithConcurrency<TInput, TOutput>(
  items: readonly TInput[],
  concurrency: number,
  worker: (item: TInput, index: number) => Promise<TOutput>,
): Promise<PromiseSettledResult<TOutput>[]> {
  if (concurrency < 1) {
    throw new RangeError("La concurrencia mínima debe ser 1");
  }

  const results: PromiseSettledResult<TOutput>[] = new Array(items.length);
  let nextIndex = 0;

  async function runWorker(): Promise<void> {
    while (nextIndex < items.length) {
      const currentIndex = nextIndex++;
      const item = items[currentIndex]!;
      try {
        const value = await worker(item, currentIndex);
        results[currentIndex] = { status: "fulfilled", value };
      } catch (reason) {
        results[currentIndex] = { status: "rejected", reason };
      }
    }
  }

  const workerCount = Math.min(concurrency, items.length);
  await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
  return results;
}`,
        note: "Devuelve `PromiseSettledResult` preservando el orden original del array sin abortar todo el lote si un ítem falla.",
      },
    ],
  },
  {
    id: "lesson-react-19",
    slug: "react-19-composicion-y-estado",
    phaseId: "phase-2",
    skillNodeId: "node-react-19",
    week: 6,
    orderIndex: 5,
    title: "React 19: Composición, Reconciliación y Estado Moderno",
    subtitle:
      "Motor Fiber, composición sin prop drilling, useActionState, useOptimistic y eliminación de waterfalls de useEffect",
    estimatedMinutes: 130,
    difficulty: "Intermedio",
    technologies: ["React", "TypeScript"],
    infographicUrl: "/images/infographics/react-fiber-actions.jpg",
    contentMarkdown: `
> [!TIP] Priorizá ==estado derivado en render== y Server Components antes de recurrir a useEffect o librerías externas de estado global.
## 1. Modelo mental de React 19 y reconciliación Fiber

Un componente de React es una función que transforma estado y props actuales en una descripción de UI (elementos React). React mantiene un árbol paralelo en memoria llamado **árbol de Fiber**, donde cada nodo guarda el estado local, referencias al DOM y prioridad de renderizado.

Cuando actualizás estado, React no muta el DOM de inmediato:

1. **Render phase (pura e interrumpible)**: React invoca tus componentes para calcular el nuevo árbol virtual y hacer *diffing* comparando \`type\` y \`key\`. Por eso los componentes deben ser puros respecto a sus props y estado.
2. **Commit phase (síncrona)**: aplica los cambios mínimos necesarios al DOM real y luego ejecuta los efectos.

### Por qué \`key\` define la identidad de estado

Si cambiás la prop \`key\` de un componente (por ejemplo, \`key={invoiceId}\` en un formulario de edición), React **destruye la instancia anterior y monta una nueva** desde cero, reseteando todo su estado interno sin necesidad de usar un \`useEffect\` para limpiar campos.

---

## 2. El antipatrón de \`useEffect\` y estado derivado

La gran mayoría de los bugs de sincronización en React vienen de usar \`useEffect\` para calcular datos que ya existen durante el render o para responder a eventos de usuario:

- **Estado derivado**: si tenés \`items\` y \`searchQuery\`, **no** crees un estado \`filteredItems\` sincronizado con \`useEffect\`. Calculalo directo en el render (\`const filtered = items.filter(...)\`), evitando un doble render innecesario y estados desfasados.
- **Eventos de usuario**: si un usuario hace click en "Guardar", la lógica pertenece al event handler o a una Action, no a un \`useEffect\` observando un booleano \`shouldSave\`.
- **Cuándo sí usar \`useEffect\`**: únicamente para sincronizar React con sistemas externos (WebSockets, \`IntersectionObserver\`, suscripciones a APIs del navegador), siempre devolviendo una función de limpieza (*cleanup*) que cancele o desuscriba el recurso.

---

## 3. Novedades clave de React 19 en producción

React 19 integra primitivas pensadas para formularios, latencia percibida y código asíncrono:

- **Actions y \`useActionState\`**: encapsula una transición asíncrona (\`form action={submitAction}\`), entregando \`[state, formAction, isPending]\` sin gestionar manualmente \`isLoading\`, \`try/catch\` ni resets repetitivos.
- **\`useOptimistic\`**: permite mostrar el resultado esperado en la UI al instante (por ejemplo, marcar una factura como aprobada o publicar un comentario) y **revierte automáticamente** al estado confirmado si la mutación del servidor falla.
- **\`use(promise | context)\`**: a diferencia de los hooks tradicionales, \`use()\` puede llamarse dentro de condicionales y bucles, y suspende el componente integrándose con \`<Suspense>\` al leer una promesa estable o un Context.
- **\`ref\` como prop directa**: ya no hace falta envolver componentes de diseño con \`forwardRef\`; \`ref\` llega directamente en las props.

---

## 4. Composición vs Context y rendimiento real

Antes de llevar todo a Context o a un store global, aplicá **composición de componentes** (pasar \`children\` o slots tipados como \`sidebar={<Filters />}\`). Si un padre con estado frecuente envuelve a un \`children\` pesado recibido por prop, ese \`children\` no se re-renderiza cuando el padre actualiza su estado porque la referencia del elemento React no cambió.

Cuando uses Context para datos dinámicos, separá el Context de lectura del Context de dispatch/acciones, o mantené el estado lo más cerca posible de donde se consume (*colocation*).`,
    realWorldUseCase:
      "En un tablero de moderación y aprobación de órdenes de compra, los analistas aprueban decenas de órdenes seguidas sobre conexiones móviles inestables. Usando `useActionState` junto con `useOptimistic`, cada aprobación actualiza la badge y el contador pendiente en 0ms, deshabilita solo la fila afectada durante el envío y revierte con un mensaje accesible (`aria-live`) si el backend responde conflicto (HTTP 409) porque otro analista ya procesó esa orden.",
    productionPitfalls: [
      "Usar el índice del array (`index`) como `key` en listas mutables, ordenables o filtrables: provoca que el estado interno de inputs o checkboxes quede pegado al ítem equivocado.",
      "Crear promesas inline dentro del render y pasárselas a `use(fetchSomething())`: en cada render se crea una promesa nueva que dispara un bucle infinito de Suspense.",
      "Guardar valores derivados en `useState` sincronizados con `useEffect`: duplica renders por cada interacción y abre ventanas donde la UI muestra datos inconsistentes.",
      "Colocar objetos recién creados como `value={{ user, setUser }}` en un `Context.Provider` de nivel raíz: fuerza a re-renderizar a todos los consumidores en cualquier cambio del padre.",
    ],
    codeExamples: [
      {
        title: "Mutación optimista con React 19 (useActionState + useOptimistic)",
        language: "tsx",
        code: `"use client";

import { useActionState, useOptimistic } from "react";

interface PurchaseOrder {
  id: string;
  vendor: string;
  amountUsd: number;
  status: "pending" | "approved";
}

interface ActionState {
  error: string | null;
  lastUpdatedId: string | null;
}

export function OrderApprovalRow({
  order,
  onApprove,
}: {
  order: PurchaseOrder;
  onApprove: (orderId: string) => Promise<void>;
}) {
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(
    order.status,
    (_current, nextStatus: PurchaseOrder["status"]) => nextStatus,
  );

  const [actionState, submitAction, isPending] = useActionState<ActionState, FormData>(
    async (_prev, formData) => {
      const id = String(formData.get("orderId") ?? "");
      setOptimisticStatus("approved");
      try {
        await onApprove(id);
        return { error: null, lastUpdatedId: id };
      } catch (err) {
        return {
          error: err instanceof Error ? err.message : "No se pudo aprobar la orden",
          lastUpdatedId: null,
        };
      }
    },
    { error: null, lastUpdatedId: null },
  );

  return (
    <form action={submitAction} className="flex items-center justify-between gap-4 rounded-lg border border-white/10 p-4">
      <input type="hidden" name="orderId" value={order.id} />
      <div>
        <p className="font-medium text-white">{order.vendor}</p>
        <p className="text-sm text-zinc-400">USD {order.amountUsd.toLocaleString("es-UY")}</p>
        {actionState.error && (
          <p role="alert" className="mt-1 text-xs text-rose-400">
            {actionState.error}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending || optimisticStatus === "approved"}
        className="rounded-md bg-emerald-500 px-3 py-1.5 text-sm font-medium text-zinc-950 disabled:opacity-50"
      >
        {optimisticStatus === "approved" ? "Aprobada" : isPending ? "Guardando..." : "Aprobar"}
      </button>
    </form>
  );
}`,
        note: "Si `onApprove` lanza un error, React revierte automáticamente `optimisticStatus` al valor real de `order.status`.",
      },
      {
        title: "Composición por slots para aislar re-renders sin memoización prematura",
        language: "tsx",
        code: `import { useState, type ReactNode } from "react";

interface SplitWorkspaceProps {
  heavyReportView: ReactNode;
}

export function SplitWorkspace({ heavyReportView }: SplitWorkspaceProps) {
  const [filterText, setFilterText] = useState("");

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
      <aside className="rounded-xl border border-white/10 p-4">
        <label htmlFor="quick-note" className="block text-sm font-medium text-zinc-200">
          Nota rápida del analista
        </label>
        <input
          id="quick-note"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          className="mt-2 w-full rounded-md border border-white/15 bg-zinc-900 px-3 py-2 text-sm text-white"
        />
      </aside>

      {/* Al llegar como prop ReactNode desde el padre, heavyReportView mantiene su referencia
          y NO se re-renderiza cuando cambia filterText */}
      <section>{heavyReportView}</section>
    </div>
  );
}`,
        note: "La composición con `children` o props `ReactNode` evita `React.memo` innecesario y mantiene los Server Components intactos dentro de Client wrappers.",
      },
    ],
  },
  {
    id: "lesson-nextjs-rsc",
    slug: "nextjs-app-router-rsc-cache",
    phaseId: "phase-2",
    skillNodeId: "node-nextjs-rsc",
    week: 8,
    orderIndex: 6,
    title: "Next.js App Router, RSC y Arquitectura de Caché",
    subtitle:
      "Frontera Server/Client, serialización del RSC Payload, Streaming con Suspense y modelo de caché explícito",
    estimatedMinutes: 140,
    difficulty: "Avanzado",
    technologies: ["Next.js", "React", "TypeScript"],
    infographicUrl: "/images/infographics/rsc-architecture.jpg",
    contentMarkdown: `
> [!WARNING] Toda mutación mediante Server Actions o Route Handlers debe validar ==sesión verificada, permisos RBAC y esquema Zod en servidor==.
## 1. React Server Components (RSC): qué corre dónde

En Next.js App Router, **todos los componentes son Server Components por defecto**. Su código nunca viaja en el bundle JavaScript del navegador: se ejecuta en el servidor (con acceso directo a Drizzle, PostgreSQL, secretos y SDKs privados) y produce un flujo binario/JSON llamado **RSC Payload**.

La directiva \`"use client"\` **no** significa "esto solo corre en el cliente" (los Client Components igual se pre-renderizan en SSR como HTML inicial para el primer paint). Significa: **acá empieza la frontera de hidratación hacia el navegador**. Todo módulo importado desde un archivo con \`"use client"\` entra al bundle del cliente.

### Reglas estrictas de la frontera Server ↔ Client

1. **Solo datos serializables**: las props que pasás desde un Server Component a un Client Component deben poder serializarse (strings, numbers, arrays, objetos planos, \`Date\`, Promesas). **No** podés pasar funciones/callbacks (salvo Server Actions marcadas con \`"use server"\`), instancias de clases ni conexiones de DB.
2. **El patrón Donut (Composición)**: un Client Component no puede *importar* directamente un Server Component (lo convertiría en Client Component), pero **sí puede recibir un Server Component ya renderizado como \`children\` o prop \`ReactNode\`**.

---

## 2. Streaming, \`loading.tsx\` y \`<Suspense>\` granular

En un layout clásico de SSR, si una página hace 3 queries (una de 20ms, otra de 50ms y un reporte analítico de 1.800ms), el usuario espera 1.800ms viendo pantalla en blanco hasta que el servidor envía el primer byte.

Con **Streaming SSR** en App Router:

- Envolvé únicamente la sección lenta en \`<Suspense fallback={<Skeleton />} >\` y mové el \`await\` dentro de ese subcomponente asíncrono.
- El shell de navegación y los datos rápidos llegan inmediatamente al navegador; el bloque lento hace *streaming* en el mismo request HTTP apenas resuelve, sin disparar peticiones extra desde el cliente.
- En Next.js 15/16, las APIs dinámicas de request (\`params\`, \`searchParams\`, \`cookies()\`, \`headers()\`) son **asíncronas** (\`await params\`), habilitando detección precisa de rutas dinámicas.

---

## 3. Las 4 capas de caché y el cambio de paradigma moderno

Para depurar datos obsoletos (*stale data*) en Next.js, necesitás conocer las 4 capas involucradas:

1. **Request Memoization (por request)**: deduplica llamadas idénticas a \`fetch\` o funciones envueltas en \`React.cache()\` durante el render de un mismo árbol de servidor (por ejemplo, leer la sesión del usuario en \`layout.tsx\` y en \`page.tsx\` ejecuta una sola query).
2. **Data Cache / \`use cache\` (persistente entre requests)**: almacena resultados en el servidor hasta que expiran o son invalidados mediante \`revalidateTag("orders", "max")\` o \`revalidatePath("/dashboard")\`. En Next.js modernos, \`fetch\` y los Route Handlers \`GET\` **no cachean por defecto**; el caché es *opt-in* explícito.
3. **Full Route Cache (en build o revalidación)**: guarda el HTML y el RSC Payload de rutas estáticas. Cualquier lectura de \`cookies()\`, \`headers()\` o \`searchParams\` convierte la ruta en dinámica por request.
4. **Router Cache (en memoria del navegador)**: guarda segmentos visitados durante la navegación client-side (\`<Link>\`). Al ejecutar una mutación en una Server Action, llamá a \`revalidateTag\` o \`revalidatePath\` para purgar tanto el servidor como el Router Cache del cliente.

---

## 4. Server Actions y seguridad real

Una \`"use server"\` function compila a un endpoint HTTP \`POST\` público accesible por cualquier cliente HTTP (como \`curl\`). **Nunca asumas que solo puede llamarse desde tu botón de UI.** Toda Server Action debe:

1. Verificar autenticación y autorización (rol / ownership) en su primera línea.
2. Validar el payload con Zod (tratándolo como \`unknown\`).
3. Devolver errores estructurados de dominio para validaciones esperadas, en lugar de lanzar excepciones genéricas que en producción Next.js ofusca por seguridad.`,
    realWorldUseCase:
      "En el portal de clientes de TobIA's Core, la página de detalle de proyecto necesita mostrar el header del proyecto (15ms), el árbol de entregables (40ms) y la evaluación generada por IA o métricas históricas pesadas (900ms). Moviendo el fetch pesado a un Server Component envuelto en `<Suspense>` y usando `React.cache()` para `getCurrentSession()`, el usuario ve la interfaz interactiva en menos de 80ms, y al aprobar un entregable vía Server Action se ejecuta `revalidateTag('project-' + id)` actualizando únicamente las vistas afectadas.",
    productionPitfalls: [
      "Colocar `\"use client\"` en el `layout.tsx` raíz o en un wrapper superior innecesariamente: arrastra librerías pesadas al bundle del navegador e impide usar queries directas en los hijos importados.",
      "Confiar en parámetros de formulario o `userId` pasados por props ocultas a una Server Action sin re-verificar la sesión en el servidor: cualquier atacante puede invocar el POST de la Server Action con un `userId` ajeno.",
      "Llamar a `redirect()` dentro de un bloque `try/catch` en Server Components o Actions: Next.js implementa `redirect` lanzando un error interno especial (`NEXT_REDIRECT`), por lo que el `catch` lo captura y rompe la redirección.",
      "Olvidar `await` en `params`, `searchParams`, `cookies()` o `headers()` en Next.js 15/16, o leer datos dinámicos fuera de `<Suspense>` bloqueando la generación estática parcial.",
    ],
    codeExamples: [
      {
        title: "Server Component con Streaming granular, React.cache y params asíncronos",
        language: "tsx",
        code: `import { Suspense, cache } from "react";
import { notFound } from "next/navigation";
import { InteractiveFilters } from "./interactive-filters";

// Deduplicado automáticamente durante todo el render de una misma request
const getProjectSummary = cache(async (slug: string) => {
  const res = await fetch(\`\${process.env.INTERNAL_API_URL}/projects/\${slug}\`, {
    next: { tags: [\`project-\${slug}\`] },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Error cargando resumen de proyecto");
  return res.json() as Promise<{ id: string; name: string; status: string }>;
});

async function HeavyMetricsPanel({ projectId }: { projectId: string }) {
  // Query lenta aislada: no bloquea el resto de la página
  const res = await fetch(\`\${process.env.INTERNAL_API_URL}/projects/\${projectId}/metrics\`, {
    cache: "no-store",
  });
  const metrics = (await res.json()) as { p95Ms: number; errorRate: number };

  return (
    <div className="grid grid-cols-2 gap-4 rounded-xl border border-white/10 p-4">
      <div>
        <span className="text-xs text-zinc-400">Latencia P95</span>
        <p className="font-mono text-2xl text-white">{metrics.p95Ms} ms</p>
      </div>
      <div>
        <span className="text-xs text-zinc-400">Tasa de error</span>
        <p className="font-mono text-2xl text-emerald-400">{metrics.errorRate}%</p>
      </div>
    </div>
  );
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectSummary(slug);
  if (!project) notFound();

  return (
    <main className="space-y-6 p-6">
      <header>
        <h1 className="text-2xl font-semibold text-white">{project.name}</h1>
      </header>

      {/* Patrón Donut: Client Component envuelve contenido Server mediante children */}
      <InteractiveFilters projectId={project.id}>
        <Suspense fallback={<div className="h-24 animate-pulse rounded-xl bg-white/5" />}>
          <HeavyMetricsPanel projectId={project.id} />
        </Suspense>
      </InteractiveFilters>
    </main>
  );
}`,
        note: "En Next.js 15+, `params` es una `Promise` que debe esperarse con `await`.",
      },
      {
        title: "Server Action segura con autorización, validación e invalidación por tag",
        language: "ts",
        code: `"use server";

import { revalidateTag } from "next/cache";
import { z } from "zod";
import { getAuthenticatedSession } from "@/lib/auth";
import { db } from "@/db";

const UpdateStatusSchema = z.object({
  projectId: z.string().min(1),
  slug: z.string().min(1),
  status: z.enum(["active", "paused", "archived"]),
});

export async function updateProjectStatusAction(input: unknown) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return { ok: false as const, error: "Sesión expirada. Iniciá sesión nuevamente." };
  }

  const parsed = UpdateStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: "Datos inválidos para actualizar el proyecto." };
  }

  const { projectId, slug, status } = parsed.data;
  const updated = await db.updateProjectIfOwner(projectId, session.userId, status);
  if (!updated) {
    return { ok: false as const, error: "No tenés permisos sobre este proyecto." };
  }

  revalidateTag(\`project-\${slug}\`, "max");
  return { ok: true as const };
}`,
        note: "El ownership se valida dentro de la consulta en servidor (`session.userId`), nunca confiando en el cliente.",
      },
    ],
  },
  {
    id: "lesson-testing-fe",
    slug: "testing-profesional-vitest-playwright",
    phaseId: "phase-2",
    skillNodeId: "node-testing-fe",
    week: 9,
    orderIndex: 7,
    title: "Testing Profesional: Vitest, Testing Library y Playwright",
    subtitle:
      "Pirámide de testing moderna, pruebas centradas en accesibilidad, mocking de red con MSW y E2E sin flakiness",
    estimatedMinutes: 120,
    difficulty: "Avanzado",
    technologies: ["Vitest", "Playwright", "TypeScript", "React"],
    infographicUrl: "/images/infographics/testing-pyramid-e2e.jpg",
    contentMarkdown: `
> [!IMPORTANT] Priorizá pruebas sobre ==contratos observables del usuario y reglas de dominio== en lugar de detalles internos de implementación.
## 1. Qué testear y cómo evitar suites frágiles

Un test que se rompe cada vez que renombrás una clase de CSS o refactorizás un hook interno tiene **valor negativo**: frena los refactors y destruye la confianza del equipo. La regla fundamental del testing moderno es: **cuanto más se parezcan tus tests a cómo un usuario real usa tu software, mayor confianza entregan.**

### El Trofeo de Testing en Frontend

1. **Estático (TypeScript + ESLint)**: elimina errores de forma, nulls e imports rotos en 0ms.
2. **Unitario puro (Vitest)**: funciones puras de dominio (cálculo de impuestos, parsers, máquinas de estado, esquemas Zod). Corren en milisegundos sin DOM.
3. **Integración de UI (Vitest + Testing Library + MSW)**: renderiza un flujo de componentes real, simula clicks/teclado con \`userEvent\` e intercepta requests HTTP a nivel de red con Mock Service Worker en lugar de mockear \`fetch\` o hooks internos.
4. **End-to-End (Playwright)**: levanta la aplicación real en navegadores reales (Chromium, Firefox, WebKit) verificando rutas críticas (autenticación, checkout, persistencia en DB).

---

## 2. Vitest + Testing Library: consultas por rol y asincronía limpia

En Testing Library, la jerarquía de queries es al mismo tiempo un test de accesibilidad:

- **Prioridad 1**: \`getByRole('button', { name: /guardar/i })\`, \`getByLabelText\`, \`getByText\`. Si no podés encontrar un botón por su rol y nombre accesible, un usuario con lector de pantalla tampoco puede.
- **Evitá**: \`getByTestId\` como primera opción y selectores por clase CSS (\`.btn-primary\`).
- **Esperas asíncronas**: usá \`findBy*\` (que reintenta hasta timeout) o \`await waitFor(...)\` cuando esperás efectos de red; nunca pongas \`setTimeout(500)\` en un test.
- **Fake Timers**: para debounces, reintentos con backoff o expiración de sesiones, usá \`vi.useFakeTimers()\` y \`vi.advanceTimersByTimeAsync(...)\` para que el test corra instantáneamente sin esperar segundos reales.

---

## 3. Playwright: determinismo, auto-waiting y cero \`waitForTimeout\`

Playwright supera a herramientas antiguas porque cada acción (\`locator.click()\`, \`expect(locator).toBeVisible()\`) ejecuta **auto-waiting** y reintentos automáticos contra el estado del DOM y la visibilidad real del elemento.

### Reglas para eliminar la flakiness (tests intermitentes)

1. **Prohibido \`page.waitForTimeout(2000)\`**: es la causa #1 de suites lentas y frágiles en CI. Usá aserciones web-first (\`await expect(page.getByRole("status")).toHaveText("Guardado")\`) o \`page.waitForResponse()\`.
2. **Aislamiento por BrowserContext**: cada test arranca en un contexto limpio con cookies y \`localStorage\` aislados, permitiendo ejecución paralela real.
3. **Storage State reutilizable**: autenticá una sola vez en un proyecto \`setup\` de Playwright guardando el estado en un archivo JSON temporal, y reutilizalo en los tests autenticados para ahorrar minutos en CI.
4. **Trace Viewer en fallos**: configurá \`trace: 'on-first-retry'\` en \`playwright.config.ts\` para inspeccionar timeline de red, DOM snapshots y consola exactamente en el milisegundo en que falló un test en CI.`,
    realWorldUseCase:
      "Un flujo de creación de presupuesto con debounce de búsqueda de clientes (300ms) y cálculo de IVA se prueba en dos niveles: en Vitest con `vi.useFakeTimers()` y MSW validamos que al tipear rápido solo se dispare 1 request y que el cálculo muestre errores accesibles (`role=\"alert\"`) ante un 422; luego en Playwright validamos el recorrido completo desde login hasta la generación persistida en Postgres con `trace: 'on-first-retry'` activo en GitHub Actions.",
    productionPitfalls: [
      "Mockear hooks internos o implementaciones (`vi.mock('./useOrders')`) en tests de UI: el test pasa incluso cuando la integración real entre el componente y la API está completamente rota.",
      "Usar `fireEvent.click()` en lugar de `await userEvent.setup().click()`: `fireEvent` no dispara la secuencia completa de foco, `keydown`, `pointerdown` y validaciones de accesibilidad.",
      "Hardcodear `await page.waitForTimeout(1500)` en Playwright para esperar respuestas de red: falla aleatoriamente cuando los runners de CI están cargados.",
      "Compartir el mismo registro de base de datos mutable entre tests paralelos de Playwright sin aislar por usuario/tenant o fixture: genera race conditions donde el test B borra lo que el test A está validando.",
    ],
    codeExamples: [
      {
        title: "Test de integración en Vitest con userEvent y timers falsos sin esperas reales",
        language: "tsx",
        code: `import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SearchClientInput } from "./SearchClientInput";

describe("SearchClientInput", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("aplica debounce de 300ms antes de consultar y anuncia resultados", async () => {
    const onSearch = vi.fn().mockResolvedValue(["Acme Corp S.A."]);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(<SearchClientInput onSearch={onSearch} />);

    const input = screen.getByRole("searchbox", { name: /buscar cliente/i });
    await user.type(input, "Acme");

    // Antes de los 300ms no debe haber disparado búsquedas por cada tecla
    expect(onSearch).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(300);

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith("Acme");
    expect(await screen.findByText("Acme Corp S.A.")).toBeInTheDocument();
  });
});`,
        note: "Pasar `advanceTimers: vi.advanceTimersByTime` a `userEvent.setup` evita deadlocks entre `userEvent` y `vi.useFakeTimers()`.",
      },
      {
        title: "Test E2E determinista en Playwright con interceptación de red y aserciones web-first",
        language: "typescript",
        code: `import { test, expect } from "@playwright/test";

test.describe("Flujo de aprobación de factura", () => {
  test("muestra alerta accesible ante error 409 y permite reintentar tras éxito", async ({ page }) => {
    let callCount = 0;

    await page.route("**/api/invoices/inv-42/approve", async (route) => {
      callCount += 1;
      if (callCount === 1) {
        await route.fulfill({
          status: 409,
          contentType: "application/json",
          body: JSON.stringify({ error: "La factura fue modificada por otro usuario" }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ id: "inv-42", status: "approved" }),
      });
    });

    await page.goto("/billing/inv-42");

    const approveButton = page.getByRole("button", { name: /aprobar factura/i });
    await approveButton.click();

    await expect(page.getByRole("alert")).toContainText("modificada por otro usuario");

    // Segundo intento exitoso: auto-waiting verifica el cambio de estado sin sleep
    await approveButton.click();
    await expect(page.getByRole("status")).toContainText("Aprobada");
    await expect(approveButton).toBeDisabled();
  });
});`,
        note: "Usar `getByRole` y `expect(locator).toBeDisabled()` garantiza resiliencia ante cambios de estilos CSS.",
      },
    ],
  },
];

export const ASSESSMENTS_1_2: SeedAssessment[] = [
  // =========================================================================
  // MINI QUIZZES - FASE 1
  // =========================================================================
  {
    id: "quiz-git-pro",
    slug: "quiz-git-pro",
    phaseId: "phase-1",
    lessonId: "lesson-git-pro",
    skillNodeId: "node-git-pro",
    kind: "mini_quiz",
    title: "Mini Quiz: Git y GitHub Profesional",
    description:
      "Evaluá tu dominio sobre objetos internos de Git, rebase seguro, reflog y bisect.",
    estimatedMinutes: 10,
    passingScore: 75,
    questions: [
      {
        id: "q-git-1",
        topic: "Git Internals",
        prompt:
          "¿Qué ocurre internamente en `.git` cuando ejecutás `git branch feature/pagos` sobre un commit existente?",
        options: [
          "Git duplica todos los archivos del Working Tree en una subcarpeta oculta dentro de `.git/branches`.",
          "Git crea un puntero de texto liviano en `.git/refs/heads/feature/pagos` con el hash del commit actual.",
          "Git genera un nuevo objeto `tree` vacío y un commit de bifurcación sin padres.",
          "Git comprime un archivo `.pack` independiente para aislar los deltas de la nueva rama.",
        ],
        correctIndex: 1,
        explanation:
          "Las ramas en Git son únicamente referencias mutables (archivos de texto con el SHA-1/SHA-256 del commit punta). Por eso crear y cambiar de rama es prácticamente instantáneo.",
        hints: [
          "Pensá en por qué crear una rama en un repo de 50.000 archivos toma milisegundos.",
          "Recordá qué contiene exactamente un archivo dentro de `.git/refs/heads/`.",
          "Una rama en Git no copia archivos ni crea commits nuevos: solo es un puntero hacia un commit.",
        ],
      },
      {
        id: "q-git-2",
        topic: "Rebase & Remote Sync",
        prompt:
          "Reescribiste el historial local de tu rama de PR con `git rebase -i origin/main`. ¿Cuál es la forma segura de actualizar la rama remota sin pisar trabajo que otra persona haya podido subir?",
        options: [
          "`git push --force` para garantizar que tu historial local gane siempre.",
          "`git pull --rebase` seguido de `git push` estándar sin flags.",
          "`git push --force-with-lease` para abortar si el puntero remoto cambió desde tu último fetch.",
          "`git merge origin/main` y luego `git push -u origin HEAD`.",
        ],
        correctIndex: 2,
        explanation:
          "`--force-with-lease` verifica que el commit remoto actual coincida con la referencia que tenés en `origin/<rama>`. Si alguien subió un commit nuevo entretanto, Git rechaza el push evitando pérdida de trabajo.",
        hints: [
          "Después de un rebase los hashes cambiaron, así que un `git push` normal será rechazado (non-fast-forward).",
          "Necesitás forzar el push, pero con una guarda optimista que compare el estado remoto esperado.",
          "La bandera incluye la palabra `lease`.",
        ],
      },
      {
        id: "q-git-3",
        topic: "Recuperación de desastres",
        prompt:
          "Hiciste un `git commit` hace 10 minutos, luego ejecutaste por accidente `git reset --hard HEAD~2` y el commit desapareció de `git log`. ¿Cómo lo recuperás?",
        options: [
          "No se puede recuperar porque `reset --hard` destruye los blobs del disco inmediatamente.",
          "Buscando el hash previo en `git reflog` y creando una rama o haciendo `git reset --hard` a esa entrada.",
          "Ejecutando `git checkout -- .` para restaurar el último estado del Working Tree.",
          "Corriendo `git fsck --prune` para reconstruir los commits huérfanos.",
        ],
        correctIndex: 1,
        explanation:
          "Todo lo que ya fue commiteado permanece en `.git/objects` hasta que corre el garbage collector. `git reflog` registra los movimientos de `HEAD` permitiendo recuperar el hash exacto.",
        hints: [
          "El commit ya existía en la base de datos de objetos de Git antes del reset.",
          "Existe un registro local que guarda cada movimiento de `HEAD` aunque el commit ya no sea alcanzable desde ninguna rama.",
          "El comando empieza con `git ref...`.",
        ],
      },
      {
        id: "q-git-4",
        topic: "Depuración temporal",
        prompt:
          "Entre el tag `v1.8.0` y `HEAD` hay 512 commits y un test unitario empezó a fallar en algún punto intermedio. ¿Cuál es la herramienta óptima y cuántas iteraciones aproximadas requiere?",
        options: [
          "`git blame` sobre el archivo de test; requiere 512 revisiones.",
          "`git bisect` con `git bisect run`; requiere alrededor de 9 pasos (log2 de 512).",
          "`git cherry-pick` iterativo desde `v1.8.0`; requiere 256 pasos en promedio.",
          "`git log -p` filtrando por fecha; requiere revisar los últimos 100 commits.",
        ],
        correctIndex: 1,
        explanation:
          "`git bisect` implementa búsqueda binaria sobre el rango de commits entre bueno y malo. Para $N = 512$, $\\log_2(512) = 9$ pruebas automatizadas con `git bisect run` encuentran el commit culpable exacto.",
        hints: [
          "Buscás un método de búsqueda binaria sobre el historial de commits.",
          "El comando permite automatizar el veredicto bueno/malo pasando un script o comando de test.",
          "Se llama `git bisect` y reduce 512 candidatos a la mitad en cada paso.",
        ],
      },
    ],
  },
  {
    id: "quiz-ts-strict",
    slug: "quiz-ts-strict",
    phaseId: "phase-1",
    lessonId: "lesson-ts-strict",
    skillNodeId: "node-ts-strict",
    kind: "mini_quiz",
    title: "Mini Quiz: TypeScript Estricto",
    description:
      "Comprobá tu criterio con narrowing, `noUncheckedIndexedAccess`, `satisfies` y chequeos exhaustivos.",
    estimatedMinutes: 10,
    passingScore: 75,
    questions: [
      {
        id: "q-ts-1",
        topic: "Compiler Flags",
        prompt:
          "¿Qué previene específicamente activar `\"noUncheckedIndexedAccess\": true` en `tsconfig.json`?",
        codeSnippet: `const dict: Record<string, { role: string }> = { admin: { role: "owner" } };
const entry = dict["guest"];
console.log(entry.role);`,
        options: [
          "Prohíbe el uso de `Record<string, T>` obligando a usar `Map`.",
          "Agrega `| undefined` al tipo inferido de `entry`, marcando un error en `entry.role` hasta validar que existe.",
          "Convierte el diccionario en `readonly` automáticamente en tiempo de compilación.",
          "Valida en runtime que la clave `\"guest\"` exista antes de compilar.",
        ],
        correctIndex: 1,
        explanation:
          "Por defecto en TypeScript, `dict[key]` se tipa como `T` aunque la clave pueda no existir. `noUncheckedIndexedAccess` corrige esto tipando el acceso indexado como `T | undefined`.",
        hints: [
          "Pensá en qué pasa en runtime cuando leés `dict[\"guest\"]` en el snippet.",
          "Sin este flag, TypeScript asume optimistamente que toda clave indexada existe.",
          "Al activarlo, obliga a comprobar `if (entry)` antes de acceder a `.role`.",
        ],
      },
      {
        id: "q-ts-2",
        topic: "satisfies vs type annotation",
        prompt:
          "¿Cuál es la ventaja principal de escribir `const config = { dev: 3000, prod: 8080 } satisfies Record<string, number>` frente a `const config: Record<string, number> = { dev: 3000, prod: 8080 }`?",
        options: [
          "`satisfies` valida los tipos también en runtime lanzando un `TypeError` si un puerto es string.",
          "`satisfies` verifica que el objeto cumpla `Record<string, number>` sin ensanchar el tipo, preservando que las claves exactas son `'dev' | 'prod'`.",
          "`satisfies` congela el objeto como `Object.freeze` automáticamente.",
          "`satisfies` permite agregar propiedades de tipo `string` más adelante aunque no cumplan `number`.",
        ],
        correctIndex: 1,
        explanation:
          "Una anotación explícita `: Record<string, number>` descarta la forma específica del literal y permite acceder a `config.cualquierCosa` sin error. `satisfies` valida la restricción y conserva el tipo literal exacto.",
        hints: [
          "Compará el tipo inferido de `keyof typeof config` en ambos casos.",
          "Con `: Record<string, number>`, TypeScript olvida que solo existen `dev` y `prod`.",
          "`satisfies` chequea compatibilidad estructural pero mantiene la inferencia más estrecha posible.",
        ],
      },
      {
        id: "q-ts-3",
        topic: "Fronteras externas y unknown",
        prompt:
          "Recibís un payload desde `await response.json()`. ¿Cuál es la práctica más segura en TypeScript estricto?",
        options: [
          "Castear inmediatamente con `as ApiResponse` para evitar errores del compilador.",
          "Tiparlo como `any` porque viene de red y no se puede predecir.",
          "Asignarlo a `unknown` y validarlo en runtime con un esquema (ej. Zod) o type guard antes de usarlo.",
          "Usar `@ts-expect-error` encima de cada acceso a propiedad.",
        ],
        correctIndex: 2,
        explanation:
          "TypeScript desaparece al compilar. Solo `unknown` + validación en runtime garantiza que la forma real del JSON coincida con el tipo en tiempo de ejecución.",
        hints: [
          "Recordá que `as` no genera ninguna verificación en el JavaScript emitido.",
          "Necesitás un tipo que te obligue a inspeccionar la forma antes de leer propiedades.",
          "`unknown` combinado con un type guard o validador de esquema protege tanto compile-time como runtime.",
        ],
      },
      {
        id: "q-ts-4",
        topic: "Uniones discriminadas y never",
        prompt:
          "En un `switch (event.type)` sobre una unión discriminada, ¿para qué sirve asignar `event` a un parámetro de tipo `never` en la rama `default`?",
        options: [
          "Para silenciar warnings de ESLint cuando falta el `break`.",
          "Para que el compilador falle si en el futuro se agrega una nueva variante al tipo `event` y olvidás manejarla en el `switch`.",
          "Para convertir excepciones síncronas en promesas rechazadas.",
          "Para optimizar el tree-shaking eliminando el bloque `default` del bundle.",
        ],
        correctIndex: 1,
        explanation:
          "Cuando todas las variantes posibles fueron manejadas en los `case`, `event` se reduce a `never`. Si aparece un nuevo miembro en la unión, en `default` `event` deja de ser `never` y TypeScript reporta un error inmediato.",
        hints: [
          "¿Qué tipo tiene `event` en `default` cuando ya cubriste todos los casos del `switch`?",
          "Pensá en qué ocurre 6 meses después cuando un compañero agrega un nuevo `event.type`.",
          "Es la técnica estándar de chequeo de exhaustividad en tiempo de compilación.",
        ],
      },
    ],
  },
  {
    id: "quiz-html-tailwind",
    slug: "quiz-html-tailwind",
    phaseId: "phase-1",
    lessonId: "lesson-html-tailwind",
    skillNodeId: "node-html-tailwind",
    kind: "mini_quiz",
    title: "Mini Quiz: HTML5 Semántico y Tailwind v4",
    description:
      "Validá tus conocimientos sobre accesibilidad nativa, `@theme` en Tailwind v4, Container Queries y `:has()`.",
    estimatedMinutes: 10,
    passingScore: 75,
    questions: [
      {
        id: "q-ht-1",
        topic: "HTML5 & Accesibilidad",
        prompt:
          "Tenés un botón secundario \"Previsualizar PDF\" dentro de un `<form>` de facturación. Si escribís `<button onClick={openPreview}>Previsualizar PDF</button>` sin `type`, ¿qué pasa al presionarlo?",
        options: [
          "No hace nada porque falta `role=\"button\"`.",
          "El navegador lo trata como `type=\"submit\"` por defecto y envía el formulario.",
          "Tailwind v4 bloquea el evento por defecto en capas base.",
          "Solo ejecuta `openPreview` si el foco vino por mouse y no por teclado.",
        ],
        correctIndex: 1,
        explanation:
          "Según la especificación HTML, el valor por defecto del atributo `type` en `<button>` es `submit`. Todo botón que no deba enviar el formulario necesita `type=\"button\"` explícito.",
        hints: [
          "Revisá cuál es el comportamiento estándar de `<button>` dentro de un `<form>` en HTML.",
          "No se necesita `role=\"button\"` en un elemento `<button>` nativo.",
          "Sin `type=\"button\"`, un click dispara el evento `submit` del formulario padre.",
        ],
      },
      {
        id: "q-ht-2",
        topic: "Tailwind CSS v4",
        prompt:
          "En Tailwind CSS v4, ¿cuál es el propósito de la directiva `@theme` en tu archivo CSS principal?",
        options: [
          "Importar un archivo `tailwind.config.js` heredado para compatibilidad con v2.",
          "Declarar tokens de diseño como CSS Custom Properties que generan automáticamente clases utilitarias y variables disponibles en runtime.",
          "Deshabilitar las Cascade Layers del navegador para aumentar la especificidad.",
          "Compilar estilos exclusivamente para modo oscuro ignorando breakpoints.",
        ],
        correctIndex: 1,
        explanation:
          "Tailwind v4 adopta configuración CSS-first: lo que definís en `@theme` (como `--color-brand-500`) se convierte tanto en variable CSS nativa como en utilidades (`bg-brand-500`, `text-brand-500`).",
        hints: [
          "Tailwind v4 elimina la dependencia obligatoria de `tailwind.config.js`.",
          "Pensá en cómo se conectan las CSS variables con las clases utilitarias generadas.",
          "`@theme` define tokens que alimentan tanto variables CSS como clases utilitarias.",
        ],
      },
      {
        id: "q-ht-3",
        topic: "Container Queries",
        prompt:
          "Querés que una tarjeta de métricas cambie de columna a fila cuando su panel padre supere 500px de ancho (incluso si el viewport mide 1440px porque hay un sidebar abierto). ¿Qué enfoque es el correcto?",
        options: [
          "Usar `md:flex-row` directamente sobre la tarjeta.",
          "Marcar el contenedor padre con `@container` y usar variantes `@md:flex-row` en la tarjeta hija.",
          "Agregar un `useEffect` midiendo `window.innerWidth`.",
          "Usar `@layer utilities` con `!important` en el layout.",
        ],
        correctIndex: 1,
        explanation:
          "Las media queries (`md:`) evalúan el ancho total del viewport, no del contenedor disponible. `@container` + `@md:` responde al tamaño real del componente padre.",
        hints: [
          "El viewport puede ser ancho mientras el panel donde vive la tarjeta es angosto.",
          "Necesitás una consulta relativa al contenedor padre, no a la ventana.",
          "Tailwind soporta `@container` en el padre y prefijos `@sm:`, `@md:` en los hijos.",
        ],
      },
      {
        id: "q-ht-4",
        topic: "Scanner estático de Tailwind",
        prompt:
          "¿Por qué `<div className={`text-${statusColor}-400`}>` suele fallar en el build de producción de Tailwind?",
        options: [
          "Porque los template literals están prohibidos en JSX estricto.",
          "Porque el scanner estático busca nombres de clases completos en el código fuente y no evalúa interpolaciones dinámicas de JavaScript.",
          "Porque Tailwind v4 no incluye escala numérica `-400` en sus colores.",
          "Porque las variables CSS no admiten colores con opacidad.",
        ],
        correctIndex: 1,
        explanation:
          "Tailwind analiza archivos como texto estático para generar solo las utilidades presentes. Si construís el nombre concatenando strings, la clase completa nunca aparece literalmente y no se emite en el CSS. Debés usar un diccionario con strings completos.",
        hints: [
          "El compilador de CSS corre en build time sin ejecutar tu código React.",
          "¿Puede el analizador estático saber qué valores tendrá `statusColor` si no están escritos completos?",
          "Mapeá `{ ok: 'text-emerald-400', error: 'text-rose-400' }` con nombres íntegros.",
        ],
      },
    ],
  },
  {
    id: "quiz-async-promises",
    slug: "quiz-async-promises",
    phaseId: "phase-1",
    lessonId: "lesson-async-promises",
    skillNodeId: "node-async-promises",
    kind: "mini_quiz",
    title: "Mini Quiz: Event Loop y Asincronía",
    description:
      "Poné a prueba tu entendimiento de Microtasks vs Macrotasks, combinadores de Promesas y `AbortController`.",
    estimatedMinutes: 10,
    passingScore: 75,
    questions: [
      {
        id: "q-as-1",
        topic: "Event Loop Ordering",
        prompt: "¿Qué orden exacto imprime este snippet en consola?",
        codeSnippet: `console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");`,
        options: [
          "`1, 2, 3, 4`",
          "`1, 4, 2, 3`",
          "`1, 4, 3, 2`",
          "`1, 3, 4, 2`",
        ],
        correctIndex: 2,
        explanation:
          "Primero corre todo el código síncrono del Call Stack (`1`, `4`). Luego se drena por completo la Microtask Queue (`3`, callback de `.then`). Recién después el Event Loop toma la siguiente Macrotask (`2`, `setTimeout`).",
        hints: [
          "Identificá qué líneas son síncronas y cuáles entran a colas asíncronas.",
          "Recordá qué cola tiene prioridad absoluta apenas se vacía el Call Stack.",
          "Las Promesas (microtasks) siempre corren antes que `setTimeout(..., 0)` (macrotask).",
        ],
      },
      {
        id: "q-as-2",
        topic: "Promise Combinators",
        prompt:
          "Consultás 4 microservicios en paralelo para armar un dashboard. Si el servicio de recomendaciones falla, igual querés renderizar perfil, saldo y notificaciones. ¿Qué combinador corresponde?",
        options: [
          "`Promise.all`",
          "`Promise.allSettled`",
          "`Promise.race`",
          "`Promise.any`",
        ],
        correctIndex: 1,
        explanation:
          "`Promise.all` rechazaría todo el lote apenas falle uno. `Promise.allSettled` espera a las 4 promesas y te entrega el resultado individual (`fulfilled` o `rejected`) de cada una para degradar elegantemente.",
        hints: [
          "`Promise.all` es fail-fast: un fallo oculta los otros 3 éxitos.",
          "`Promise.race` y `Promise.any` solo te devuelven un único resultado ganador.",
          "Necesitás el estado final de todas las promesas, hayan resuelto o rechazado.",
        ],
      },
      {
        id: "q-as-3",
        topic: "Async Iteration Pitfall",
        prompt:
          "¿Qué problema grave tiene ejecutar `items.forEach(async (item) => { await saveItem(item); })` antes de retornar una respuesta HTTP?",
        options: [
          "`forEach` lanza un `SyntaxError` cuando recibe una función `async`.",
          "`forEach` no espera las promesas devueltas: la función padre continúa y responde HTTP 200 antes de que `saveItem` termine (y sin capturar rechazos).",
          "`forEach` ejecuta cada elemento secuencialmente bloqueando el Event Loop.",
          "`forEach` convierte todas las promesas en macrotasks con 100ms de retraso.",
        ],
        correctIndex: 1,
        explanation:
          "`Array.prototype.forEach` ignora el valor de retorno de su callback. Lanza todas las promesas al aire sin esperarlas ni encadenarlas. Debe usarse `Promise.all(items.map(...))` o un pool de concurrencia o `for...of`.",
        hints: [
          "Pensá en qué hace internamente `forEach` con lo que retorna el callback en cada iteración.",
          "¿El bloque que sigue a `forEach` espera a que terminen los `await` internos?",
          "Nunca esperará; necesitas `Promise.all(items.map(...))` o `for...of`.",
        ],
      },
      {
        id: "q-as-4",
        topic: "AbortController",
        prompt:
          "Querés cancelar un `fetch` automáticamente si tarda más de 3 segundos O si el usuario cierra el panel (representado por `panelAbortController.signal`). ¿Qué API nativa lo resuelve de forma limpia?",
        options: [
          "`Promise.race` pasando dos `setTimeout` sin pasar `signal` al `fetch`.",
          "`AbortSignal.any([panelAbortController.signal, AbortSignal.timeout(3000)])` pasado en `{ signal }` del `fetch`.",
          "`new AbortController().abort(3000)` dentro de un bloque `finally`.",
          "`queueMicrotask` verificando una bandera booleana cada 100ms.",
        ],
        correctIndex: 1,
        explanation:
          "`AbortSignal.any` compone múltiples señales y aborta en cuanto cualquiera de ellas se dispare, propagando la cancelación real hasta el socket HTTP de `fetch`.",
        hints: [
          "No alcanza con ignorar la promesa con `Promise.race`; hay que abortar el request subyacente.",
          "Existe un método estático moderno en `AbortSignal` para combinar varias señales.",
          "`AbortSignal.any` combina señales manuales y `AbortSignal.timeout`.",
        ],
      },
    ],
  },

  // =========================================================================
  // PHASE EXAM - FASE 1
  // =========================================================================
  {
    id: "exam-phase-1",
    slug: "examen-final-fase-1",
    phaseId: "phase-1",
    lessonId: null,
    skillNodeId: "node-exam-1",
    kind: "phase_exam",
    title: "Examen Final Fase 1: Fundamentos Sólidos",
    description:
      "Evaluación integradora sobre Git interno, TypeScript estricto, semántica HTML5/Tailwind v4 y concurrencia en el Event Loop.",
    estimatedMinutes: 30,
    passingScore: 75,
    questions: [
      {
        id: "ex1-q1",
        topic: "Git DAG & Rebase",
        prompt:
          "Trabajaste 3 días en `feat/invoicing` (4 commits). Mientras tanto, `main` avanzó con 5 commits nuevos. Tu equipo exige historial lineal sin commits de merge en PRs, y vos ya habías pusheado `feat/invoicing` ayer (solo vos trabajás en esa rama). ¿Cuál es la secuencia correcta?",
        options: [
          "`git merge origin/main` y luego `git push`.",
          "`git fetch origin && git rebase origin/main`, resolver conflictos si hubiera y `git push --force-with-lease`.",
          "`git reset --hard origin/main` y luego `git push --force`.",
          "`git checkout main && git rebase feat/invoicing && git push --force`.",
        ],
        correctIndex: 1,
        explanation:
          "Rebasear `feat/invoicing` sobre `origin/main` mantiene el historial lineal reescribiendo solo tus 4 commits locales; luego `--force-with-lease` actualiza tu rama de PR remota de forma segura.",
        hints: [
          "El equipo prohíbe commits de merge en el PR, así que descartá `git merge`.",
          "Nunca debés reescribir `main`; debés mover tus commits encima de `origin/main`.",
          "Como los hashes de tu rama cambiaron, necesitás sincronizar el remoto con `--force-with-lease`.",
        ],
      },
      {
        id: "ex1-q2",
        topic: "TypeScript Narrowing & Runtime Safety",
        prompt:
          "Analizá el siguiente código con `\"strict\": true` y `\"noUncheckedIndexedAccess\": true`. ¿Qué ocurre al compilar y qué riesgo existe si forzaras el tipo con `!`?",
        codeSnippet: `function getFirstEmail(users: { email: string }[]): string {
  return users[0].email;
}`,
        options: [
          "Compila sin errores porque `users` es un array tipado de objetos con `email: string`.",
          "Falla en compilación porque `users[0]` tiene tipo `{ email: string } | undefined`; usar `users[0]!.email` compilaría pero lanzaría `TypeError` en runtime si `users` viene vacío.",
          "Falla en compilación porque `email` debe marcarse como `readonly`.",
          "Compila y devuelve `\"\"` automáticamente si el array está vacío.",
        ],
        correctIndex: 1,
        explanation:
          "`noUncheckedIndexedAccess` añade `undefined` a todo acceso por índice porque TypeScript no sabe la longitud de un array dinámico en compilación. Silenciarlo con `!` (non-null assertion) traslada el bug directo a producción.",
        hints: [
          "Recordá qué hace `noUncheckedIndexedAccess` cuando accedés a `users[0]`.",
          "¿Qué pasa en JavaScript si `users` es `[]` y hacés `users[0].email`?",
          "El operador `!` solo apaga la advertencia del compilador, no protege el runtime.",
        ],
      },
      {
        id: "ex1-q3",
        topic: "Event Loop Starvation",
        prompt:
          "Un desarrollador escribió una función recursiva que se re-agenda con `Promise.resolve().then(tick)` para hacer polling de una condición 100.000 veces. ¿Qué efecto tiene sobre la interfaz del navegador?",
        options: [
          "Ninguno, porque al ser asíncrona libera el hilo para que el navegador dibuje frames a 60fps.",
          "Bloquea por completo el render y los eventos de usuario porque la Microtask Queue debe vaciarse totalmente antes de permitir el siguiente repaint o macrotask.",
          "Lanza inmediatamente un `Maximum call stack size exceeded` en la segunda iteración.",
          "Se ejecuta automáticamente en un Web Worker separado por optimización de V8.",
        ],
        correctIndex: 1,
        explanation:
          "No satura el Call Stack (por eso no da StackOverflow), pero sí produce inanición (*starvation*) del Event Loop: el navegador solo pinta después de vaciar por completo la Microtask Queue.",
        hints: [
          "Cada `.then` encola una microtask, no una macrotask.",
          "¿Cuándo puede el navegador ejecutar la fase de render (paint) dentro de un ciclo del Event Loop?",
          "Si cada microtask agenda otra microtask sin parar, la cola nunca queda vacía.",
        ],
      },
      {
        id: "ex1-q4",
        topic: "HTML5 & Tailwind v4",
        prompt:
          "Estás implementando un filtro interactivo en Tailwind v4 donde el borde de una tarjeta debe volverse verde cuando el `<input type=\"checkbox\">` interno esté marcado, sin agregar estado de React. ¿Qué combinación es correcta?",
        options: [
          "Usar un `<div onClick>` como checkbox y agregar la clase `active:border-emerald-500`.",
          "Envolver en `<label>` con `<input type=\"checkbox\" />` y aplicar `has-[:checked]:border-emerald-500` en la tarjeta contenedora.",
          "Aplicar `checked:border-emerald-500` en el `<div>` padre.",
          "Definir un `@keyframes` en `@theme` para detectar el click.",
        ],
        correctIndex: 1,
        explanation:
          "La variante `has-[:checked]:` compila al selector CSS nativo `:has(:checked)`, permitiendo estilizar el padre según el estado del checkbox hijo nativo sin JS, mientras `<label>` garantiza accesibilidad y área de click completa.",
        hints: [
          "`checked:` en el padre no funciona porque el padre no tiene estado `:checked`.",
          "Necesitás un selector padre CSS moderno soportado por Tailwind.",
          "`has-[:checked]:` consulta si algún descendiente está marcado.",
        ],
      },
      {
        id: "ex1-q5",
        topic: "Concurrencia Acotada",
        prompt:
          "Debés migrar 5.000 documentos llamando a un endpoint externo que admite como máximo 10 requests simultáneas por IP. ¿Qué patrón es el adecuado?",
        options: [
          "`await Promise.all(docs.map(uploadDoc))` para maximizar la velocidad.",
          "Un `forEach(async ...)` para que cada documento corra en segundo plano.",
          "Un worker pool con límite de concurrencia = 5–8 usando un índice compartido o semáforo, retornando `PromiseSettledResult` por documento.",
          "Encadenar 5.000 `setTimeout` con intervalos fijos de 50ms.",
        ],
        correctIndex: 2,
        explanation:
          "Lanzar los 5.000 con `Promise.all` dispara HTTP 429 y agota sockets; `forEach` pierde el control de finalización y errores. Un pool de N workers concurrentes maximiza el throughput respetando el límite del proveedor.",
        hints: [
          "Descartá `Promise.all` directo sobre 5.000 ítems por límite de 10 conexiones simultáneas.",
          "Hacerlo de 1 en 1 sería 8x más lento de lo necesario.",
          "Un patrón de workers compartiendo una cola/índice mantiene exactamente N operaciones en vuelo.",
        ],
      },
      {
        id: "ex1-q6",
        topic: "TypeScript Avanzado & Generics",
        prompt:
          "Querés escribir una función `pick(obj, keys)` 100% tipada donde `keys` solo acepte claves válidas de `obj` y el tipo de retorno sea exactamente el subconjunto elegido. ¿Qué firma es correcta?",
        options: [
          "`function pick(obj: object, keys: string[]): object`",
          "`function pick<T extends object, K extends keyof T>(obj: T, keys: readonly K[]): Pick<T, K>`",
          "`function pick<T>(obj: T, keys: any[]): Partial<T>`",
          "`function pick<T, K>(obj: Record<string, T>, keys: K[]): Record<string, T>`",
        ],
        correctIndex: 1,
        explanation:
          "`K extends keyof T` restringe el array de claves a las propiedades reales de `T`, y el tipo utilitario `Pick<T, K>` construye el objeto resultante con los tipos exactos únicamente de esas claves.",
        hints: [
          "Necesitás vincular el segundo parámetro genérico `K` a las claves del primer genérico `T`.",
          "`Partial<T>` haría todas las propiedades opcionales en lugar de seleccionar solo `K`.",
          "Combiná `K extends keyof T` con el utility type `Pick<T, K>`.",
        ],
      },
    ],
  },

  // =========================================================================
  // MINI QUIZZES - FASE 2
  // =========================================================================
  {
    id: "quiz-react-19",
    slug: "quiz-react-19",
    phaseId: "phase-2",
    lessonId: "lesson-react-19",
    skillNodeId: "node-react-19",
    kind: "mini_quiz",
    title: "Mini Quiz: React 19 y Estado Moderno",
    description:
      "Evaluá tu criterio sobre Fiber, keys, eliminación de useEffect innecesarios, useOptimistic y composición.",
    estimatedMinutes: 10,
    passingScore: 75,
    questions: [
      {
        id: "q-r19-1",
        topic: "Estado derivado vs useEffect",
        prompt:
          "Tenés `orders` (prop) y `search` (state). ¿Cómo debés obtener `visibleOrders` dentro del componente?",
        options: [
          "Crear un `const [visibleOrders, setVisibleOrders] = useState(orders)` y actualizarlo dentro de `useEffect`.",
          "Calcular `const visibleOrders = orders.filter(...)` directamente durante el render (y usar `useMemo` solo si el cálculo es realmente costoso).",
          "Guardar `visibleOrders` en `useRef` y mutarlo dentro de un `useLayoutEffect`.",
          "Usar `useOptimistic` para recalcular el filtro en el servidor.",
        ],
        correctIndex: 1,
        explanation:
          "Sincronizar estado derivado con `useEffect` provoca un render con datos viejos seguido de un segundo render inmediato. Calcularlo en el cuerpo del render mantiene la UI consistente en una sola pasada.",
        hints: [
          "Si un valor se puede calcular a partir de props y state existentes, no es estado independiente.",
          "Usar `useEffect` + `setState` causa un doble render innecesario.",
          "Calculalo directo en el render.",
        ],
      },
      {
        id: "q-r19-2",
        topic: "Reconciliación y keys",
        prompt:
          "Renderizás `<InvoiceEditor invoice={selectedInvoice} />`. Al cambiar `selectedInvoice`, el input de notas internas mantiene el texto escrito en la factura anterior. ¿Cuál es la solución más idiomática en React?",
        options: [
          "Agregar un `useEffect` con 6 `setState` para limpiar cada campo cuando cambie `invoice.id`.",
          "Pasarle `key={selectedInvoice.id}` a `<InvoiceEditor />` para que React reinicie su árbol de Fiber al cambiar de factura.",
          "Llamar a `document.querySelectorAll('input')` para limpiar los valores del DOM manualmente.",
          "Desactivar el Strict Mode en `next.config.ts`.",
        ],
        correctIndex: 1,
        explanation:
          "Cuando cambia la `key`, React desmonta la instancia anterior y monta una nueva limpia, reseteando todo estado interno de forma declarativa y sin efectos secundarios.",
        hints: [
          "React identifica si reutiliza o recrea la instancia de un componente por su `type` y su `key`.",
          "No necesitás efectos imperativos para resetear estado local al cambiar de entidad.",
          "Usá el identificador único de la factura como `key`.",
        ],
      },
      {
        id: "q-r19-3",
        topic: "React 19 useOptimistic",
        prompt:
          "¿Qué sucede con el valor devuelto por `useOptimistic` si la acción asíncrona (Action) lanzada dentro del form falla y no actualiza la prop base?",
        options: [
          "El estado optimista queda congelado permanentemente mostrando un dato falso al usuario.",
          "Al terminar la transición de la Action, React revierte automáticamente al valor real de la prop/estado fuente.",
          "React recarga toda la pestaña del navegador (`window.location.reload()`).",
          "Debés llamar manualmente a `revertOptimistic()` en un bloque `catch`.",
        ],
        correctIndex: 1,
        explanation:
          "El estado optimista solo vive mientras dura la transición/Action en curso. Cuando finaliza, React vuelve a proyectar automáticamente el estado verdadero recibido como primer argumento.",
        hints: [
          "`useOptimistic` está diseñado específicamente para evitar limpieza manual ante fallos.",
          "Su valor temporal solo se muestra mientras la Action está pendiente.",
          "Al finalizar la transición sin cambios en la fuente de verdad, se descarta automáticamente.",
        ],
      },
      {
        id: "q-r19-4",
        topic: "Composición y Rendimiento",
        prompt:
          "Un wrapper interactivo (`<SidebarToggle>`) tiene un `useState` que cambia cada vez que hacés hover o clic, y envuelve una grilla pesada. Si pasás la grilla vía `children` desde el padre en lugar de instanciarla adentro de `<SidebarToggle>`, ¿qué ocurre cuando cambia el estado del toggle?",
        options: [
          "La grilla se destruye y se vuelve a montar desde cero.",
          "React salta el re-render de `children` porque la referencia del elemento React creada por el padre no cambió.",
          "React lanza un error porque `children` no puede contener componentes con estado.",
          "Se ejecuta un `useEffect` automático en todos los hijos.",
        ],
        correctIndex: 1,
        explanation:
          "Durante la fase de reconciliación, si `props.children === prevProps.children` por referencia de objeto, React reutiliza el Fiber subyacente sin re-ejecutar el componente hijo.",
        hints: [
          "¿Quién ejecutó `<HeavyGrid />` creando el objeto ReactElement: el padre o `<SidebarToggle>`?",
          "Cuando `<SidebarToggle>` se re-renderiza por su propio `useState`, su prop `children` sigue siendo el mismo objeto en memoria.",
          "Misma referencia de ReactElement = React omite bajar por ese subárbol.",
        ],
      },
    ],
  },
  {
    id: "quiz-nextjs-rsc",
    slug: "quiz-nextjs-rsc",
    phaseId: "phase-2",
    lessonId: "lesson-nextjs-rsc",
    skillNodeId: "node-nextjs-rsc",
    kind: "mini_quiz",
    title: "Mini Quiz: Next.js App Router y RSC",
    description:
      "Comprobá tu dominio de fronteras Server/Client, streaming, React.cache, Server Actions e invalidación.",
    estimatedMinutes: 10,
    passingScore: 75,
    questions: [
      {
        id: "q-nx-1",
        topic: "Frontera Server/Client",
        prompt:
          "Necesitás que un componente modal interactivo (`\"use client\"`) muestre adentro un bloque con datos sensibles consultados directamente con Drizzle en el servidor. ¿Cuál es la forma correcta?",
        options: [
          "Importar el Server Component directamente dentro del archivo `\"use client\"`.",
          "Pasar el Server Component ya renderizado desde un padre Server como `children` o prop `ReactNode` hacia el modal Client.",
          "Pasar la instancia `db` de Drizzle por props al modal Client.",
          "Poner `\"use server\"` arriba del modal para que corra solo en servidor.",
        ],
        correctIndex: 1,
        explanation:
          "Importar un módulo desde un archivo `\"use client\"` lo arrastra al bundle del cliente. En cambio, pasarlo como `children` permite que el servidor renderice ese subárbol al RSC Payload y el Client Component solo lo ubique en su slot.",
        hints: [
          "Recordá qué pasa con todo archivo importado dentro de un módulo `\"use client\"`.",
          "No podés serializar una conexión a base de datos como `db` hacia el cliente.",
          "El patrón Donut consiste en pasar contenido Server como `children`.",
        ],
      },
      {
        id: "q-nx-2",
        topic: "Streaming con Suspense",
        prompt:
          "Una `page.tsx` hace `await getFastUser()` (15ms) y `await getSlowReport()` (2000ms) al inicio de la función antes del `return`. ¿Cómo hacés para que el usuario vea el perfil a los 15ms sin esperar el reporte?",
        options: [
          "Envolver el JSX del reporte en `<Suspense>` dejando los dos `await` arriba de `page.tsx`.",
          "Mover `await getSlowReport()` dentro de un subcomponente `async` dedicado y envolver ese subcomponente en `<Suspense fallback={<Skeleton />}>`.",
          "Agregar `\"use client\"` a `page.tsx` para desactivar el SSR.",
          "Cambiar `await getSlowReport()` por `setTimeout`.",
        ],
        correctIndex: 1,
        explanation:
          "Si el `await` está en el nivel superior de `page.tsx`, la función se bloquea antes de devolver el árbol con `<Suspense>`. Al mover el `await` al componente hijo, el padre puede emitir inmediatamente el shell y el fallback.",
        hints: [
          "Mientras `page.tsx` esté pausada en un `await`, todavía no retornó ningún JSX.",
          "`<Suspense>` solo puede mostrar su `fallback` si el `await` ocurre debajo de él en el árbol.",
          "Mové el `await` lento a su propio Server Component hijo.",
        ],
      },
      {
        id: "q-nx-3",
        topic: "Seguridad en Server Actions",
        prompt:
          "¿Por qué debés validar sesión, permisos y payload con Zod dentro de cada Server Action (`\"use server\"`) aunque el botón en la UI solo sea visible para admins?",
        options: [
          "Porque TypeScript no compila archivos `\"use server\"` sin Zod.",
          "Porque cada Server Action se expone como un endpoint HTTP POST público invocable directamente con `curl` o Postman manipulando argumentos.",
          "Porque Next.js cachea las Server Actions en el CDN si no tienen validación.",
          "Porque los Server Components no pueden leer cookies.",
        ],
        correctIndex: 1,
        explanation:
          "Ocultar un botón en React es UX, no seguridad. Una Server Action es un endpoint RPC accesible vía HTTP POST; cualquiera puede enviarle payloads arbitrarios saltándose el navegador.",
        hints: [
          "¿Cómo ejecuta el navegador una función marcada con `\"use server\"`?",
          "Por debajo es una petición HTTP POST con un Action ID.",
          "Toda frontera HTTP pública puede recibir requests directos fuera de tu UI.",
        ],
      },
      {
        id: "q-nx-4",
        topic: "Caché e Invalidación",
        prompt:
          "En un mismo render de App Router, tanto `layout.tsx` como `page.tsx` y un componente hijo llaman a `getCurrentOrg(orgId)` (consulta SQL con Drizzle). ¿Qué herramienta evita ejecutar 3 queries idénticas sin mezclar datos entre distintos usuarios?",
        options: [
          "Guardar el resultado en una variable global `let cachedOrg` fuera de la función.",
          "Envolver `getCurrentOrg` con `React.cache(...)`.",
          "Usar `localStorage` desde el Server Component.",
          "Llamar a `revalidatePath('/')` antes de cada consulta.",
        ],
        correctIndex: 1,
        explanation:
          "`React.cache()` memoiza por argumentos **únicamente durante el ciclo de vida de una request** y se descarta al terminar el render, evitando fugas de datos entre usuarios (a diferencia de una variable global) y eliminando queries duplicadas.",
        hints: [
          "Una variable global a nivel de módulo compartiría datos entre distintas requests y usuarios (riesgo grave de seguridad).",
          "Necesitás memoización acotada estrictamente al request actual.",
          "React provee una función específica llamada `cache` para Server Components.",
        ],
      },
    ],
  },
  {
    id: "quiz-testing-fe",
    slug: "quiz-testing-fe",
    phaseId: "phase-2",
    lessonId: "lesson-testing-fe",
    skillNodeId: "node-testing-fe",
    kind: "mini_quiz",
    title: "Mini Quiz: Testing con Vitest y Playwright",
    description:
      "Evaluá tus prácticas para escribir tests de integración y E2E confiables, rápidos y sin flakiness.",
    estimatedMinutes: 10,
    passingScore: 75,
    questions: [
      {
        id: "q-tf-1",
        topic: "Testing Library Queries",
        prompt:
          "Necesitás seleccionar un botón que envía un formulario de pago en un test de Vitest + Testing Library. ¿Cuál es la query recomendada?",
        options: [
          "`container.querySelector('.bg-emerald-500')`",
          "`screen.getByTestId('submit-payment-btn')` como primera opción siempre.",
          "`screen.getByRole('button', { name: /confirmar pago/i })`",
          "`screen.getByPlaceholderText('confirmar')`",
        ],
        correctIndex: 2,
        explanation:
          "`getByRole` con el nombre accesible valida simultáneamente que el elemento sea un `<button>` real, que esté habilitado/accesible y que su texto o `aria-label` sea comprensible para usuarios y lectores de pantalla.",
        hints: [
          "Las queries de Testing Library siguen una prioridad basada en accesibilidad.",
          "Seleccionar por clase CSS rompe el test ante cualquier cambio visual.",
          "`getByRole` verifica semántica + texto visible en una sola línea.",
        ],
      },
      {
        id: "q-tf-2",
        topic: "Playwright Determinismo",
        prompt:
          "En CI un test de Playwright falla de forma intermitente tras hacer click en \"Guardar\" porque la respuesta HTTP a veces demora 900ms y el test tenía `await page.waitForTimeout(500)`. ¿Cómo se corrige?",
        options: [
          "Subir `waitForTimeout` a `5000` milisegundos.",
          "Eliminar `waitForTimeout` y usar una aserción web-first con auto-waiting como `await expect(page.getByRole('status')).toHaveText(/guardado/i)`.",
          "Desactivar la ejecución en paralelo con `workers: 1` y repetir el test 10 veces.",
          "Envolver el click en un `try/catch` que ignore el timeout.",
        ],
        correctIndex: 1,
        explanation:
          "Las esperas fijas (`waitForTimeout`) ralentizan toda la suite cuando todo anda rápido y fallan cuando el CI anda lento. Las aserciones `expect(locator)` de Playwright hacen polling automático hasta que se cumple la condición o vence el timeout.",
        hints: [
          "Aumentar sleeps fijos solo maquilla el problema y vuelve lento el CI.",
          "Playwright tiene aserciones que reintentan automáticamente contra el DOM.",
          "Esperá el resultado observable en la UI con `await expect(locator)...`.",
        ],
      },
      {
        id: "q-tf-3",
        topic: "Estrategia de Mocking",
        prompt:
          "¿Por qué es preferible interceptar peticiones HTTP con MSW (en Vitest) o `page.route()` (en Playwright) en lugar de hacer `vi.mock('../api/fetchOrders')` en un test de integración?",
        options: [
          "Porque `vi.mock` no funciona con TypeScript.",
          "Porque interceptar a nivel de red prueba toda la cadena real (headers, serialización JSON, manejo de códigos HTTP 4xx/5xx y estado del componente) sin acoplarse a nombres de funciones internas.",
          "Porque MSW compila el backend completo en WebAssembly.",
          "Porque `page.route()` ejecuta los tests sin abrir ningún navegador.",
        ],
        correctIndex: 1,
        explanation:
          "Si mockeás tu propia función cliente, nunca verificás si olvidaste `JSON.stringify`, un header `Content-Type` o el parsing de errores HTTP. Interceptar en red mantiene el código de aplicación intacto.",
        hints: [
          "Pensá en qué parte de tu código queda sin testear cuando hacés `vi.mock` sobre tu propio cliente HTTP.",
          "Si renombrás `fetchOrders` a `loadOrders`, un test acoplado a `vi.mock` falla aunque la app funcione.",
          "Interceptar la capa HTTP valida tu cliente real y el manejo de status codes.",
        ],
      },
      {
        id: "q-tf-4",
        topic: "Fake Timers & userEvent",
        prompt:
          "Estás testeando en Vitest un input con debounce de 400ms usando `vi.useFakeTimers()` y `userEvent`. El test se queda colgado indefinidamente en `await user.type(...)`. ¿Cuál es la causa más común?",
        options: [
          "`userEvent` internamente usa timers para simular tipeo y necesita configurarse con `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`.",
          "Vitest no soporta `async/await` cuando hay fake timers activos.",
          "`vi.useFakeTimers()` solo funciona en tests de Playwright.",
          "El input necesita `autoFocus` para recibir eventos en JSDOM.",
        ],
        correctIndex: 0,
        explanation:
          "`userEvent` programa pequeños delays internos con `setTimeout`. Con el reloj congelado por `vi.useFakeTimers()`, esos timers nunca avanzan a menos que le pases `advanceTimers: vi.advanceTimersByTime` en `userEvent.setup()`.",
        hints: [
          "¿Cómo simula `userEvent` el paso del tiempo entre tecla y tecla?",
          "Si el reloj está congelado, cualquier `setTimeout` interno queda esperando para siempre.",
          "Revisá la opción `advanceTimers` dentro de `userEvent.setup(...)`.",
        ],
      },
    ],
  },

  // =========================================================================
  // PHASE EXAM - FASE 2
  // =========================================================================
  {
    id: "exam-phase-2",
    slug: "examen-final-fase-2",
    phaseId: "phase-2",
    lessonId: null,
    skillNodeId: "node-exam-2",
    kind: "phase_exam",
    title: "Examen Final Fase 2: Frontend Moderno y UX",
    description:
      "Evaluación integradora de arquitectura React 19, límites RSC en Next.js App Router, caché y estrategia de testing.",
    estimatedMinutes: 35,
    passingScore: 75,
    questions: [
      {
        id: "ex2-q1",
        topic: "Next.js RSC & redirect()",
        prompt:
          "Un desarrollador escribió una Server Action que guarda un formulario y al final llama a `redirect('/dashboard')` dentro de un `try { ... } catch (e) { return { error: 'Error inesperado' }; }`. En producción, nunca redirige y siempre muestra `'Error inesperado'`. ¿Por qué?",
        options: [
          "`redirect()` solo puede usarse en archivos `\"use client\"`.",
          "`redirect()` funciona lanzando un error interno especial (`NEXT_REDIRECT`); el `catch` lo intercepta y evita que Next.js procese la redirección.",
          "`redirect()` requiere `await` antes de ejecutarse en Server Actions.",
          "Porque falta llamar a `router.refresh()` antes de `redirect()`.",
        ],
        correctIndex: 1,
        explanation:
          "Next.js usa excepciones de control de flujo (`NEXT_REDIRECT`, `NEXT_HTTP_ERROR_FALLBACK`) para `redirect()` y `notFound()`. Siempre debés llamar a `redirect()` fuera del bloque `try/catch`, o re-lanzar el error si `isRedirectError(err)`.",
        hints: [
          "Pensá en cómo Next.js aborta la ejecución actual al llamar `redirect()` sin usar `return`.",
          "¿Qué pasa cuando un `try/catch` genérico envuelve una función que lanza una excepción interna del framework?",
          "`redirect()` lanza un error especial; nunca debe quedar atrapado en un `catch` genérico.",
        ],
      },
      {
        id: "ex2-q2",
        topic: "React 19 & Suspense",
        prompt:
          "En un componente Client usás `use(fetchUserPromise())` llamando a `fetchUserPromise()` directamente en el cuerpo del componente. ¿Qué bug grave produce?",
        options: [
          "La promesa se resuelve una sola vez y queda en memoria global.",
          "Cada intento de re-render tras suspender crea una promesa nueva y sin resolver, provocando un bucle infinito de `<Suspense>`.",
          "`use()` convierte el componente en un Server Component automáticamente.",
          "Ignora los Error Boundaries cercanos.",
        ],
        correctIndex: 1,
        explanation:
          "`use()` requiere una promesa estable (creada en un Server Component padre, cacheada o guardada fuera del render). Si la creás en cada ejecución del render, nunca converge.",
        hints: [
          "Cuando una promesa suspende, React vuelve a intentar renderizar ese componente al resolverse.",
          "Si el render vuelve a ejecutar `fetchUserPromise()`, genera una nueva promesa `pending`.",
          "Nueva promesa `pending` → vuelve a suspender → bucle infinito.",
        ],
      },
      {
        id: "ex2-q3",
        topic: "Bundle Size & RSC Boundary",
        prompt:
          "Auditás el bundle de cliente de tu app Next.js y ves que una librería pesada de parsing de Markdown/SQL (450 KB) se está enviando al navegador aunque solo querías usarla en la vista de detalle. ¿Cuál es la causa más probable?",
        options: [
          "La importaste en un archivo sin directiva porque Next.js mete todo `node_modules` en el bundle cliente.",
          "La importaste dentro de un archivo marcado con `\"use client\"` (o importado transitivamente desde un módulo `\"use client\"`).",
          "Usaste `<Suspense>` alrededor del componente que renderiza el Markdown.",
          "Definiste variables CSS en `@theme` de Tailwind v4.",
        ],
        correctIndex: 1,
        explanation:
          "El grafo de dependencias del bundle cliente incluye todo archivo con `\"use client\"` y cualquier módulo que éste importe. Si parseás el Markdown en un Server Component y pasás el HTML/JSX resultante o `children`, los 450 KB jamás salen del servidor.",
        hints: [
          "Por defecto en App Router, los módulos no entran al bundle cliente.",
          "Solo una directiva cruza módulos hacia el grafo del navegador.",
          "Si un Client Component importa directa o indirectamente la librería, el bundler la empaqueta para el cliente.",
        ],
      },
      {
        id: "ex2-q4",
        topic: "React 19 Actions & Errores",
        prompt:
          "En un formulario con `useActionState` y `useOptimistic`, ¿qué ventaja clave ofrece ejecutar la mutación mediante la `formAction` frente a un `onSubmit` clásico con múltiples `useState`?",
        options: [
          "Elimina la necesidad de validar datos en el backend.",
          "React coordina la transición asíncrona, expone `isPending`, soporta mejora progresiva de formularios y revierte `useOptimistic` automáticamente si falla o finaliza.",
          "Guarda automáticamente todos los inputs en `sessionStorage`.",
          "Evita que el navegador envíe peticiones HTTP al servidor.",
        ],
        correctIndex: 1,
        explanation:
          "`useActionState` envuelve la ejecución en una transición de React 19, gestiona el ciclo pendiente (`isPending`), encadena el estado devuelto y se coordina nativamente con `useOptimistic` y `<form action={...}>`.",
        hints: [
          "Pensá en los 3 valores que devuelve `useActionState`: `[state, formAction, isPending]`.",
          "¿Cómo interactúan las transiciones de Actions con `useOptimistic`?",
          "Reduce boilerplate de estados manuales y coordina reversiones optimistas.",
        ],
      },
      {
        id: "ex2-q5",
        topic: "Estrategia de Caché en Next.js",
        prompt:
          "Tenés una ruta `/pricing` cacheadísima con `revalidateTag('pricing-plans', 'max')`. Un admin actualiza el precio de un plan en PostgreSQL mediante una Server Action, pero el usuario al navegar sigue viendo el precio viejo. ¿Qué faltó?",
        options: [
          "Faltó reiniciar el servidor de Node.js en producción.",
          "Faltó llamar a `revalidateTag('pricing-plans', 'max')` (o `revalidatePath('/pricing')`) al finalizar la mutación en la Server Action.",
          "Faltó agregar `\"use client\"` en `/pricing/page.tsx`.",
          "Faltó envolver `/pricing` en `React.memo`.",
        ],
        correctIndex: 1,
        explanation:
          "Actualizar la base de datos no notifica automáticamente al Data Cache ni al Full Route Cache de Next.js. Toda mutación que afecta datos cacheados debe invalidar explícitamente sus tags o rutas asociadas.",
        hints: [
          "Next.js no observa los cambios internos de PostgreSQL por sí solo.",
          "Al mutar datos, debés purgar la etiqueta de caché correspondiente.",
          "`revalidateTag` invalida el caché del servidor y refresca el Router Cache en la respuesta de la Action.",
        ],
      },
      {
        id: "ex2-q6",
        topic: "Testing Pyramid & CI",
        prompt:
          "Un equipo escribe 120 tests de Playwright E2E para probar cada combinación de validación de campos de un formulario, y la suite tarda 28 minutos en CI con fallos frecuentes. ¿Cómo refactorizás la estrategia?",
        options: [
          "Agregar `waitForTimeout(2000)` antes de cada aserción para estabilizar los 120 tests E2E.",
          "Mover las validaciones de reglas y estados del formulario a tests unitarios/integración rápidos en Vitest (+ Testing Library/MSW) y dejar en Playwright pocos recorridos E2E críticos end-to-end.",
          "Desactivar los tests en PRs y correrlos solo una vez al mes.",
          "Reemplazar todos los asserts por `console.log`.",
        ],
        correctIndex: 1,
        explanation:
          "Validar decenas de permutaciones de inputs en un navegador real desperdicia tiempo y multiplica la superficie de flakiness. La combinatoria de reglas va en Vitest (milisegundos); Playwright valida los flujos completos críticos integrados con el backend real.",
        hints: [
          "Recordá el costo de levantar un navegador real frente a evaluar lógica en Vitest.",
          "¿Necesitás Chromium completo para probar que un email sin `@` muestra un error de validación?",
          "Reservá Playwright para flujos E2E clave y mové la combinatoria a Vitest.",
        ],
      },
    ],
  },
];
