import type {
  LeanCanvasData,
  VentureArchetypeId,
  VentureCustomMetric,
  VentureScenarioTrack,
} from "@/db/schema/ventures";

export interface ArchetypeIntakeField {
  key: string;
  label: string;
  placeholder: string;
  options?: string[];
}

export interface VentureModuleBlueprint {
  orderIndex: number;
  title: string;
  objective: string;
  estimatedHours: number;
  deliverablePrompt: string;
  steps: string[];
}

export interface VentureArchetypeBlueprint {
  id: VentureArchetypeId;
  label: string;
  shortLabel: string;
  description: string;
  iconName: string;
  accentClass: string;
  keywords: string[];
  intakeFields: ArchetypeIntakeField[];
  canvasLabels: Record<keyof LeanCanvasData, string>;
  defaultMetrics: Array<{ key: string; label: string; unit?: string }>;
  examples: {
    name: string;
    idea: string;
    market: string;
  };
  buildModules: (ctx: {
    name: string;
    ideaSummary: string;
    targetMarket: string;
    intakeAnswers: Record<string, string>;
  }) => VentureModuleBlueprint[];
  buildScenarios: (ctx: {
    name: string;
    targetMarket: string;
    weeklyHours: number;
    intakeAnswers: Record<string, string>;
  }) => VentureScenarioTrack[];
  buildCanvas: (ctx: {
    name: string;
    ideaSummary: string;
    targetMarket: string;
    founderSkills: string;
    intakeAnswers: Record<string, string>;
  }) => LeanCanvasData;
  buildEvolutionSteps: (cycle: number) => string[];
  evolutionObjective: string;
  evolutionDeliverablePrompt: string;
}

const pick = (answers: Record<string, string>, key: string, fallback: string) => {
  const v = answers[key]?.trim();
  return v && v.length > 0 ? v : fallback;
};

export const VENTURE_ARCHETYPES: Record<VentureArchetypeId, VentureArchetypeBlueprint> = {
  creator_media: {
    id: "creator_media",
    label: "Canal de Contenido, YouTube o Streaming",
    shortLabel: "Creador / Media",
    description: "YouTube, Twitch, Podcast, TikTok, Newsletter o medios digitales basados en audiencia.",
    iconName: "youtube",
    accentClass: "border-rose-500/35 bg-rose-500/10 text-rose-400",
    keywords: [
      "youtube",
      "youtuber",
      "canal",
      "video",
      "videos",
      "stream",
      "streamer",
      "streaming",
      "twitch",
      "tiktok",
      "podcast",
      "creador",
      "contenido",
      "audiencia",
      "suscriptor",
      "instagram",
      "newsletter",
      "reels",
      "shorts",
    ],
    intakeFields: [
      {
        key: "platform",
        label: "Plataforma principal",
        placeholder: "Ej: YouTube (videos largos + Shorts)",
        options: ["YouTube (largo + Shorts)", "Twitch / Streaming en vivo", "Podcast (Spotify / YouTube)", "TikTok / Reels", "Newsletter / Substack"],
      },
      {
        key: "format",
        label: "Formato y cadencia deseada",
        placeholder: "Ej: 1 video tutorial/semana de 12 min",
        options: ["1 video largo/semana", "2 videos/semana + clips", "Directos 3 veces/semana", "Episodio quincenal en profundidad", "Contenido diario corto"],
      },
      {
        key: "monetization",
        label: "Vía principal de monetización esperada",
        placeholder: "Ej: Patrocinios, AdSense, productos digitales",
        options: ["Programa de socios / AdSense", "Patrocinios de marcas", "Productos digitales / plantillas", "Membresías / Patreon / comunidad", "Afiliados y herramientas"],
      },
    ],
    canvasLabels: {
      problem: "Brecha de Contenido / Necesidad de la Audiencia",
      solution: "Formato y Concepto del Canal",
      uniqueValueProp: "Diferencial Editorial Único",
      customerSegments: "Audiencia y Nicho de Espectadores",
      channels: "Motores de Descubrimiento (Search, Suggested, Shorts)",
      unfairAdvantage: "Ventaja Creativa y Credibilidad Personal",
      keyMetrics: "Métricas Clave (CTR, Retención, AVD, Suscriptores)",
      costStructure: "Costos de Producción, Audio y Herramientas",
      revenueStreams: "Vías de Monetización (YPP, Sponsors, Productos)",
    },
    defaultMetrics: [
      { key: "videos_published", label: "Piezas publicadas", unit: "videos" },
      { key: "subscribers", label: "Suscriptores / Seguidores", unit: "subs" },
      { key: "avg_ctr_pct", label: "CTR promedio", unit: "%" },
      { key: "avg_retention_pct", label: "Retención media", unit: "%" },
      { key: "monthly_revenue_usd", label: "Ingresos del canal", unit: "USD/mes" },
    ],
    examples: {
      name: "Canal YouTube DevLab",
      idea: "Ser youtuber enseñando arquitectura de software, proyectos reales y herramientas de IA en español.",
      market: "Estudiantes de programación y desarrolladores hispanohablantes",
    },
    buildModules: ({ name, targetMarket, intakeAnswers }) => {
      const platform = pick(intakeAnswers, "platform", "YouTube");
      const format = pick(intakeAnswers, "format", "1 video semanal");
      const monetization = pick(intakeAnswers, "monetization", "AdSense, patrocinios y productos propios");
      return [
        {
          orderIndex: 1,
          title: "1. Posicionamiento Editorial, Nicho y Promesa del Canal",
          objective: `Definir exactamente por qué un espectador de "${targetMarket}" debería suscribirse a ${name} y no a un canal genérico.`,
          estimatedHours: 5,
          deliverablePrompt: "Compartí tu frase de posicionamiento, análisis de 5 canales referentes y lista de 15 ideas de episodios con alta demanda.",
          steps: [
            `Documentar el perfil exacto del espectador ideal en ${platform} (qué busca, qué nivel tiene y qué problema intenta resolver).`,
            "Analizar 5 canales referentes: sus 3 videos con más vistas, patrones de títulos y vacíos de contenido sin cubrir.",
            "Definir 3 pilares temáticos claros y una lista priorizada de 15 títulos atractivos antes de encender la cámara.",
          ],
        },
        {
          orderIndex: 2,
          title: "2. Packaging (Título + Miniatura) y Guionización por Retención",
          objective: "Dominar el empaquetado previo a grabar y estructurar guiones que sostengan el interés durante los primeros 30 segundos y todo el episodio.",
          estimatedHours: 6,
          deliverablePrompt: "Subí 3 pares de (título + boceto/captura de miniatura) y el guion estructurado del episodio piloto.",
          steps: [
            "Diseñar título y concepto de miniatura ANTES de redactar el guion (máximo 3–4 palabras visuales en miniatura, alto contraste).",
            "Redactar gancho inicial (hook) de 15–30 segundos que confirme la promesa del título sin intros largas ni rellenos.",
            "Estructurar el cuerpo en bloques con re-enganches y un cierre con puente directo hacia otro video relacionado del canal.",
          ],
        },
        {
          orderIndex: 3,
          title: "3. Setup Técnico Mínimo y Flujo de Producción Sostenible",
          objective: `Establecer un entorno de grabación y edición repetible que permita sostener ${format} sin agotamiento ni gastos prematuros.`,
          estimatedHours: 5,
          deliverablePrompt: "Adjuntá una captura de tu espacio/audio de prueba o diagrama de tu pipeline de grabación y edición.",
          steps: [
            "Priorizar audio limpio (micrófono actual con tratamiento básico/filtros EQ/compresión) y buena iluminación frontal.",
            "Configurar plantillas reutilizables de edición (OBS, DaVinci Resolve o CapCut), tipografía de subtítulos y carpeta ordenada de assets.",
            "Grabar un video de prueba de 3 minutos para medir cuánto tiempo real lleva cada etapa: guion, grabación, edición y miniatura.",
          ],
        },
        {
          orderIndex: 4,
          title: "4. Publicación del Lote Fundacional y Análisis de Retención",
          objective: "Publicar los primeros episodios reales en público para obtener datos objetivos de CTR y retención de audiencia.",
          estimatedHours: 10,
          deliverablePrompt: "Compartí enlaces a tus primeros 3 videos publicados junto con capturas de CTR y gráfica de retención (primeros 30s y media).",
          steps: [
            `Publicar 3 episodios fundacionales siguiendo la cadencia (${format}) con descripción SEO, capítulos y tarjetas finales.`,
            "Revisar en Studio los puntos exactos donde cae la retención para identificar introducciones lentas o explicaciones densas.",
            "Testear al menos una variante de título/miniatura en los episodios con CTR inferior al promedio del nicho.",
          ],
        },
        {
          orderIndex: 5,
          title: "5. Motor de Descubrimiento y Distribución Multi-Formato",
          objective: "Construir tráfico constante combinando contenido de búsqueda, recomendados y clips cortos que alimenten el canal principal.",
          estimatedHours: 7,
          deliverablePrompt: "Compartí métricas de fuentes de tráfico (Exploración, Sugeridos, Búsqueda) y rendimiento de tus clips de distribución.",
          steps: [
            "Extraer 2–3 clips cortos (Shorts/Reels/TikTok) de cada pieza larga enlazados al episodio principal.",
            "Crear series temáticas o playlists continuas para aumentar la duración promedio por sesión de cada espectador.",
            "Establecer una comunidad mínima (newsletter, Discord o comentarios fijados) para detectar temas pedidos por la audiencia.",
          ],
        },
        {
          orderIndex: 6,
          title: "6. Monetización Diversificada, Media Kit y Alianzas",
          objective: `Preparar y activar ${monetization} sin depender únicamente de ingresos por impresiones publicitarias.`,
          estimatedHours: 6,
          deliverablePrompt: "Subí tu media kit de 1 página, mapa de sponsors/productos alineados al nicho y registro de ingresos o conversiones.",
          steps: [
            "Definir requisitos y hoja de ruta hacia el programa de socios de la plataforma principal.",
            "Armar un Media Kit conciso de 1 página con demografía real, vistas promedio de los últimos 90 días y formatos integrables.",
            "Diseñar una fuente propia de ingreso (guía, plantilla, membresía o afiliados honestos) útil para tu audiencia.",
          ],
        },
        {
          orderIndex: 7,
          title: "7. Sistematización, Delegación y Escalado Editorial",
          objective: "Convertir el canal en una operación predecible que mejore calidad episodio tras episodio.",
          estimatedHours: 6,
          deliverablePrompt: "Presentá tu tablero de métricas trimestral, SOP de producción y experimento editorial para el siguiente ciclo.",
          steps: [
            "Documentar SOPs simples (checklists de investigación, grabación, edición, publicación y QA de miniatura).",
            "Identificar qué tarea repetitiva consume más horas (edición de cortes o diseño de miniaturas) para estandarizar o delegar cuando haya caja.",
            "Iniciar el Ciclo 2 de Evolución Continua con un formato insignia basado en los 3 episodios con mejor rendimiento.",
          ],
        },
      ];
    },
    buildScenarios: ({ targetMarket, weeklyHours, intakeAnswers }) => {
      const safeHours = Math.max(2, weeklyHours || 6);
      const platform = pick(intakeAnswers, "platform", "YouTube");
      return [
        {
          id: "bootstrap_zero",
          name: "Ruta Bootstrap $0",
          initialBudget: "$0 USD",
          timeToValidate: "2 a 4 semanas",
          timeToMonetize: safeHours >= 12 ? "4 a 6 meses" : "6 a 9 meses",
          weeklyHoursNeeded: `${safeHours} h/semana`,
          riskLevel: "Bajo",
          summary: `Producción en ${platform} con el equipo actual, software gratuito (OBS, DaVinci Resolve, Canva free) y crecimiento orgánico enfocado en packaging y retención.`,
          keyMoves: [
            "Definir nicho preciso y validar 15 títulos antes de comprar cualquier equipo nuevo.",
            "Publicar lote inicial de 4 episodios priorizando claridad de guion, audio limpio y miniaturas simples de alto contraste.",
            "Analizar retención a los 30s y CTR en cada entrega para mejorar iteración tras iteración.",
          ],
          firstRevenueChannel: "Afiliados honestos de herramientas / producto digital propio antes de llegar a requisitos de AdSense.",
        },
        {
          id: "low_capital",
          name: "Ruta Capital Bajo",
          initialBudget: "$150 – $500 USD",
          timeToValidate: "2 a 3 semanas",
          timeToMonetize: "3 a 6 meses",
          weeklyHoursNeeded: `${Math.max(8, safeHours)} h/semana`,
          riskLevel: "Moderado",
          summary: "Mejora puntual en audio dinámico, iluminación clave, identidad visual del canal y herramientas de investigación de temas.",
          keyMoves: [
            "Invertir primero en micrófono decente y luz suave (el audio retiene más que la cámara 4K).",
            "Crear sistema gráfico consistente para miniaturas y plantillas de edición ágiles.",
            "Producir clips cortos multicanal desde cada video largo para acelerar descubrimiento.",
          ],
          firstRevenueChannel: "Patrocinios micro de nicho + membresías/productos digitales + camino rápido a YPP.",
        },
        {
          id: "accelerated",
          name: "Ruta Acelerada",
          initialBudget: "$1,500+ USD",
          timeToValidate: "1 a 2 semanas",
          timeToMonetize: "2 a 4 meses",
          weeklyHoursNeeded: `${Math.max(12, safeHours)} h/semana`,
          riskLevel: "Medio-Alto",
          summary: `Delegación de edición y diseño de miniaturas para enfocarte en investigación, guion y cámara frente a "${targetMarket}".`,
          keyMoves: [
            "Contratar editor freelance por paquete y diseñador de miniaturas con pruebas A/B.",
            "Duplicar cadencia de publicación y coordinar colaboraciones con creadores complementarios.",
            "Activar embudo hacia newsletter, comunidad paga o acuerdos trimestrales con marcas.",
          ],
          firstRevenueChannel: "Acuerdos de patrocinio recurrentes + producto educativo/comunidad de alto margen.",
        },
      ];
    },
    buildCanvas: ({ name, ideaSummary, targetMarket, founderSkills, intakeAnswers }) => {
      const platform = pick(intakeAnswers, "platform", "YouTube (videos largos + Shorts)");
      const format = pick(intakeAnswers, "format", "1 episodio semanal");
      const monetization = pick(intakeAnswers, "monetization", "AdSense, patrocinios y productos propios");
      return {
        problem: `La audiencia "${targetMarket}" carece de contenido claro, actualizado y aplicable sobre: ${ideaSummary.slice(0, 140)}`,
        solution: `Canal editorial "${name}" en ${platform} con cadencia de ${format}, enfocado en claridad visual y retención real.`,
        uniqueValueProp: `${name}: contenido directo, bien estructurado y práctico para ${targetMarket}.`,
        customerSegments: targetMarket,
        channels: `Motor de búsqueda y sugeridos de ${platform}, Shorts/Reels/TikTok derivados, comunidad y colaboraciones.`,
        revenueStreams: monetization,
        costStructure: "Tiempo creativo del creador y software gratuito al inicio; audio, luz y edición delegada solo tras validar tracción.",
        keyMetrics: "CTR de miniatura, retención a los 30s, duración media de visualización (AVD), suscriptores netos y vistas por episodio.",
        unfairAdvantage: founderSkills
          ? `Experiencia práctica y estilo propio del creador (${founderSkills.slice(0, 100)}).`
          : "Criterio propio, constancia editorial y capacidad de explicar temas complejos con claridad.",
      };
    },
    evolutionObjective: "Auditar CTR, retención por minuto y temas ganadores para escalar alcance, calidad editorial y monetización del canal.",
    evolutionDeliverablePrompt: "Subí capturas de Analytics de los últimos 90 días (videos top, CTR, retención media y fuentes de tráfico).",
    buildEvolutionSteps: (cycle) => [
      `Revisar los 5 episodios con mejor y peor rendimiento en los últimos 90 días (Ciclo #${cycle}).`,
      "Ejecutar un experimento de packaging (2 variantes de miniatura y estructura de hook).",
      "Fortalecer una línea de monetización directa (sponsor, afiliados o recurso propio) alineada a la audiencia.",
    ],
  },

  saas_software: {
    id: "saas_software",
    label: "Producto Digital, SaaS, App o IA",
    shortLabel: "SaaS / Software",
    description: "Aplicaciones web, herramientas B2B/B2C, micro-SaaS, APIs o productos basados en IA.",
    iconName: "nextjs",
    accentClass: "border-blue-500/35 bg-blue-500/10 text-sky-400",
    keywords: [
      "saas",
      "software",
      "app",
      "aplicacion",
      "aplicación",
      "plataforma",
      "web",
      "api",
      "ia",
      "ai",
      "bot",
      "automatizacion",
      "automatización",
      "dashboard",
      "b2b",
      "plugin",
      "extension",
    ],
    intakeFields: [
      {
        key: "deliveryModel",
        label: "Tipo de producto",
        placeholder: "Ej: Web app SaaS B2B",
        options: ["Web app SaaS B2B", "Micro-SaaS de nicho", "App móvil / PWA", "API / herramienta dev", "Agente o copiloto de IA"],
      },
      {
        key: "pricingModel",
        label: "Modelo de cobro previsto",
        placeholder: "Ej: Suscripción mensual USD 19–49",
        options: ["Suscripción mensual / anual", "Freemium + plan Pro", "Pago por uso / créditos", "Licencia única", "Plan piloto / implementación + abono"],
      },
      {
        key: "stage",
        label: "Estado técnico actual",
        placeholder: "Ej: Idea validándose",
        options: ["Solo idea en papel", "Diseño / prototipo Figma", "MVP en desarrollo", "En producción sin pagos", "Ya tiene usuarios pagos"],
      },
    ],
    canvasLabels: {
      problem: "Problema Operativo / Dolor del Usuario",
      solution: "Producto Mínimo Viable (MVP)",
      uniqueValueProp: "Propuesta de Valor Única",
      customerSegments: "Usuarios Objetivo (ICP / Early Adopters)",
      channels: "Canales de Adquisición y Distribución",
      unfairAdvantage: "Ventaja Técnica o de Datos",
      keyMetrics: "Métricas SaaS (Activación, Retención, MRR, Churn)",
      costStructure: "Infraestructura Cloud, APIs y Costos Variables",
      revenueStreams: "Modelo de Suscripción y Pricing",
    },
    defaultMetrics: [
      { key: "waitlist_signups", label: "Registros / Waitlist", unit: "usuarios" },
      { key: "active_users", label: "Usuarios activos (WAU/MAU)", unit: "activos" },
      { key: "paying_accounts", label: "Cuentas pagas", unit: "clientes" },
      { key: "mrr_usd", label: "MRR mensual", unit: "USD/mes" },
      { key: "infra_costs_usd", label: "Costos infra / APIs", unit: "USD/mes" },
    ],
    examples: {
      name: "EcoStock UY",
      idea: "Control simple de inventario con alertas automáticas por WhatsApp para comercios pequeños.",
      market: "Almacenes y comercios minoristas en Latinoamérica",
    },
    buildModules: ({ targetMarket, intakeAnswers }) => {
      const productType = pick(intakeAnswers, "deliveryModel", "SaaS Web");
      const pricing = pick(intakeAnswers, "pricingModel", "Suscripción mensual");
      return [
        {
          orderIndex: 1,
          title: "1. Descubrimiento de Problema y Flujo Actual",
          objective: `Confirmar cómo resuelve hoy este problema "${targetMarket}" antes de escribir código de producción.`,
          estimatedHours: 6,
          deliverablePrompt: "Subí notas de al menos 5 entrevistas sin sesgo (qué proceso usan hoy, cuánto tiempo pierden y qué intentaron antes).",
          steps: [
            "Definir el perfil de usuario temprano (ICP) y el evento exacto que dispara la necesidad.",
            "Ejecutar 5–10 entrevistas breves enfocadas en comportamientos pasados reales (no opiniones hipotéticas).",
            "Resumir los 3 dolores repetidos con citas textuales y priorizar un único caso de uso núcleo.",
          ],
        },
        {
          orderIndex: 2,
          title: "2. Especificación MVP, Pricing y Unit Economics",
          objective: `Acotar el alcance mínimo del ${productType} y asegurar márgenes positivos considerando costos de servidor e IA.`,
          estimatedHours: 5,
          deliverablePrompt: "Compartí tu tabla de alcance MVP (adentro / afuera), pricing propuesto y costo estimado por usuario activo.",
          steps: [
            `Estructurar precios (${pricing}) con una propuesta simple de entrada.`,
            "Calcular costo marginal mensual por usuario (hosting, base de datos, storage, tokens LLM si aplica).",
            "Recortar funcionalidades secundarias para lanzar una primera versión útil en 2–4 semanas.",
          ],
        },
        {
          orderIndex: 3,
          title: "3. Arquitectura y Construcción del MVP Funcional",
          objective: "Desplegar una versión funcional end-to-end que entregue valor real al primer usuario en menos de 5 minutos.",
          estimatedHours: 14,
          deliverablePrompt: "Subí URL de demo/staging, capturas del flujo principal y estado de seguridad/tests básicos.",
          steps: [
            "Implementar autenticación segura, esquema relacional limpio y el flujo principal de valor.",
            "Instrumentar manejo de errores, validación estricta y métricas mínimas de activación.",
            "Probar el recorrido completo con un usuario externo observando dónde se traba sin intervenir.",
          ],
        },
        {
          orderIndex: 4,
          title: "4. Onboarding, Primeros Usuarios Activos y Conversión",
          objective: "Lograr que usuarios reales adopten la herramienta en su rutina y validar disposición real de pago.",
          estimatedHours: 8,
          deliverablePrompt: "Compartí métricas de registros, tasa de activación del flujo clave y primeros feedbacks o pagos piloto.",
          steps: [
            "Incorporar de 5 a 15 usuarios piloto mediante demos cortas o acceso anticipado.",
            "Ajustar copy y fricciones del onboarding hasta que completen la acción núcleo sin ayuda manual.",
            "Activar pasarela de cobro o acuerdos piloto fundadores y documentar objeciones.",
          ],
        },
        {
          orderIndex: 5,
          title: "5. Canal de Adquisición Repetible (Producto / Contenido)",
          objective: "Establecer un canal escalable de llegada de usuarios calificados cada semana.",
          estimatedHours: 7,
          deliverablePrompt: "Subí métricas de tráfico, registros por canal y costo/esfuerzo de adquisición.",
          steps: [
            "Elegir un canal principal acorde al ICP (SEO técnico/programático, contenido educativo, comunidades o integraciones).",
            "Publicar una landing de producto orientada a resultados con capturas reales y demo clara.",
            "Medir el embudo visita → registro → activación → pago.",
          ],
        },
        {
          orderIndex: 6,
          title: "6. Confiabilidad, Seguridad, Soporte y Finanzas",
          objective: "Endurecer el producto para operación continua sin incidentes graves ni sorpresas de costos.",
          estimatedHours: 6,
          deliverablePrompt: "Documentá monitoreo de errores, backups automáticos, términos/privacidad y presupuesto mensual de infraestructura.",
          steps: [
            "Configurar backups automáticos, alertas de errores 5xx y límites de tasa (rate limiting).",
            "Definir políticas de privacidad, manejo de datos y soporte rápido dentro del producto.",
            "Separar contabilidad del producto y auditar gastos de APIs/cloud mensualmente.",
          ],
        },
        {
          orderIndex: 7,
          title: "7. Retención, Expansión y Hoja de Ruta Trimestral",
          objective: "Reducir churn y priorizar mejoras según retención real de cohortes.",
          estimatedHours: 6,
          deliverablePrompt: "Presentá métricas de retención a 30 días, principales solicitudes de usuarios y experimento de crecimiento.",
          steps: [
            "Analizar qué acciones distinguen a los usuarios que siguen activos después de 30 días.",
            "Implementar mejoras de retención o automatizaciones que eleven el valor percibido.",
            "Lanzar el siguiente ciclo de evolución continua.",
          ],
        },
      ];
    },
    buildScenarios: ({ targetMarket, weeklyHours }) => {
      const safeHours = Math.max(2, weeklyHours || 6);
      const baseMonths = safeHours >= 15 ? 2 : safeHours >= 8 ? 3 : 4;
      return [
        {
          id: "bootstrap_zero",
          name: "Ruta Bootstrap $0",
          initialBudget: "$0 USD",
          timeToValidate: "2 a 3 semanas",
          timeToMonetize: `${baseMonths} a ${baseMonths + 1} meses`,
          weeklyHoursNeeded: `${safeHours} h/semana`,
          riskLevel: "Bajo",
          summary: "Despliegue sobre capas gratuitas (Vercel/Neon/Cloudflare), validación previa al desarrollo extenso y primeros pilotos orgánicos.",
          keyMoves: [
            "Validar el flujo principal con usuarios reales usando prototipo o servicio manual antes de automatizar todo.",
            "Lanzar MVP focalizado con stack serverless gratuito y métricas de activación.",
            "Convertir los primeros 3–5 usuarios piloto en suscripciones tempranas.",
          ],
          firstRevenueChannel: "Programa de fundadores / acceso anticipado pago en comunidades del nicho.",
        },
        {
          id: "low_capital",
          name: "Ruta Capital Bajo",
          initialBudget: "$150 – $500 USD",
          timeToValidate: "1 a 2 semanas",
          timeToMonetize: "6 a 8 semanas",
          weeklyHoursNeeded: `${Math.max(8, safeHours)} h/semana`,
          riskLevel: "Moderado",
          summary: "Dominio propio, infraestructura dedicada económica, email transaccional y pruebas pequeñas de captación.",
          keyMoves: [
            "Publicar dominio, analítica de producto y landing enfocada en un solo problema.",
            "Ejecutar experimentos acotados de adquisición para medir CAC y activación.",
            "Automatizar onboarding por correo y facturación recurrente.",
          ],
          firstRevenueChannel: "Landing SEO + demo interactiva + campañas controladas de intención.",
        },
        {
          id: "accelerated",
          name: "Ruta Acelerada",
          initialBudget: "$1,500+ USD",
          timeToValidate: "1 semana",
          timeToMonetize: "4 a 6 semanas",
          weeklyHoursNeeded: `${Math.max(15, safeHours)} h/semana`,
          riskLevel: "Medio-Alto",
          summary: `Partnerships estratégicos, diseño profesional y adquisición continua enfocada en "${targetMarket}".`,
          keyMoves: [
            "Cerrar cuentas piloto clave con acuerdos anuales o co-desarrollo.",
            "Automatizar QA E2E, observabilidad y soporte para escalar sin degradar calidad.",
            "Invertir en contenido técnico, integraciones de ecosistema y canal de afiliados.",
          ],
          firstRevenueChannel: "Alianzas de ecosistema + cuentas ancla + adquisición paga optimizada.",
        },
      ];
    },
    buildCanvas: ({ name, ideaSummary, targetMarket, founderSkills, intakeAnswers }) => ({
      problem: `Los usuarios de "${targetMarket}" enfrentan fricción operativa o altos costos intentando resolver: ${ideaSummary.slice(0, 140)}`,
      solution: `${name}: ${pick(intakeAnswers, "deliveryModel", "producto de software")} enfocado en resolver el flujo núcleo con mínima fricción.`,
      uniqueValueProp: `${name} simplifica y acelera procesos críticos para ${targetMarket} con arquitectura confiable.`,
      customerSegments: targetMarket,
      channels: "SEO técnico, comunidades de nicho, demostraciones interactivas y alianzas con ecosistemas existentes.",
      revenueStreams: pick(intakeAnswers, "pricingModel", "Suscripción mensual / anual con plan escalonado."),
      costStructure: "Hosting serverless, base de datos gestionada y APIs variables (controladas con cuotas y caché).",
      keyMetrics: "Registros activados, retención a 30 días, MRR, churn mensual y margen bruto por cuenta.",
      unfairAdvantage: founderSkills
        ? `Capacidad de ejecución técnica directa (${founderSkills.slice(0, 100)}).`
        : "Velocidad de iteración, simplicidad de producto y cercanía con usuarios reales.",
    }),
    evolutionObjective: "Optimizar activación, retención de cohortes, estabilidad técnica y expansión de ingresos recurrentes.",
    evolutionDeliverablePrompt: "Subí métricas de uso y retención del último período, junto con los principales aprendizajes de usuarios activos.",
    buildEvolutionSteps: (cycle) => [
      `Revisar retención, churn y cuello de botella principal del embudo (Ciclo #${cycle}).`,
      "Entrevistar a usuarios activos e inactivos para identificar fricciones reales.",
      "Lanzar una mejora concreta de producto o pricing y medir impacto en 14–30 días.",
    ],
  },

  ecommerce_d2c: {
    id: "ecommerce_d2c",
    label: "E-Commerce o Marca de Productos",
    shortLabel: "E-Commerce / Marca",
    description: "Tienda online, marca propia física o digital, dropshipping curado o venta directa al consumidor.",
    iconName: "shopify",
    accentClass: "border-emerald-500/35 bg-emerald-500/10 text-emerald-400",
    keywords: ["ecommerce", "e-commerce", "tienda", "shopify", "producto fisico", "dropshipping", "ropa", "marca", "envios", "stock", "catalogo", "catálogo", "venta online"],
    intakeFields: [
      {
        key: "productSource",
        label: "Origen de los productos",
        placeholder: "Ej: Producción propia / proveedor local",
        options: ["Fabricación / diseño propio", "Compra mayorista local", "Importación directa", "Print-on-demand / bajo pedido", "Producto digital descargable"],
      },
      {
        key: "salesChannel",
        label: "Canal principal de venta",
        placeholder: "Ej: Tienda propia + Instagram Shopping",
        options: ["Tienda web propia", "Mercado Libre / Marketplace", "Instagram / WhatsApp catálogo", "Híbrido web + redes", "Suscripción / cajas mensuales"],
      },
      {
        key: "ticketRange",
        label: "Ticket promedio estimado",
        placeholder: "Ej: USD 35 – 60",
      },
    ],
    canvasLabels: {
      problem: "Necesidad o Deseo de Compra Desatendido",
      solution: "Catálogo Curado y Oferta Diferenciada",
      uniqueValueProp: "Identidad de Marca y Garantía",
      customerSegments: "Comprador Ideal",
      channels: "Canales de Tráfico, Tienda y Marketplace",
      unfairAdvantage: "Abastecimiento, Diseño o Comunidad de Marca",
      keyMetrics: "Métricas Clave (Conversión, AOV, CAC, Recompra)",
      costStructure: "Costo de Mercadería, Logística, Embalaje y Pauta",
      revenueStreams: "Ventas Directas, Bundles y Recompra",
    },
    defaultMetrics: [
      { key: "orders_count", label: "Pedidos completados", unit: "órdenes" },
      { key: "conversion_pct", label: "Tasa de conversión", unit: "%" },
      { key: "aov_usd", label: "Ticket promedio (AOV)", unit: "USD" },
      { key: "monthly_revenue_usd", label: "Facturación mensual", unit: "USD/mes" },
      { key: "gross_margin_pct", label: "Margen bruto", unit: "%" },
    ],
    examples: {
      name: "Botánica Sur",
      idea: "Tienda online de productos de cuidado natural con envíos en 24h y suscripción mensual.",
      market: "Consumidores urbanos interesados en bienestar y cosmética local",
    },
    buildModules: ({ targetMarket, intakeAnswers }) => {
      const source = pick(intakeAnswers, "productSource", "abastecimiento local");
      const channel = pick(intakeAnswers, "salesChannel", "tienda web propia");
      return [
        {
          orderIndex: 1,
          title: "1. Investigación de Producto, Nicho y Demanda",
          objective: `Validar qué productos específicos busca "${targetMarket}" y qué márgenes dejan en el mercado real.`,
          estimatedHours: 5,
          deliverablePrompt: "Subí comparativa de 5 competidores (precios, envíos, reseñas y vacíos detectados).",
          steps: [
            "Analizar precios, reclamos frecuentes y fortalezas de 5 marcas o vendedores competidores.",
            "Definir catálogo inicial acotado (3–5 SKUs clave en vez de 50 sin validar).",
            "Validar interés real mediante encuestas, lista de espera o preventa controlada.",
          ],
        },
        {
          orderIndex: 2,
          title: "2. Proveedores, Costeo Real y Margen por Unidad",
          objective: `Confirmar que el esquema de ${source} sea rentable descontando envío, comisiones y devoluciones.`,
          estimatedHours: 6,
          deliverablePrompt: "Compartí tu planilla de unit economics (COGS, comisión de pago, packaging, envío y margen neto).",
          steps: [
            "Cotizar al menos 2 proveedores y evaluar tiempos de reposición, mínimos y control de calidad.",
            "Calcular margen neto por pedido incluyendo pasarela de pago, empaque y tasa estimada de cambios.",
            "Diseñar bundles o packs para elevar el ticket promedio (AOV) y absorber costos logísticos.",
          ],
        },
        {
          orderIndex: 3,
          title: "3. Catálogo Visual, Fichas de Producto y Tienda",
          objective: `Montar ${channel} con fotografías claras, confianza visual y checkout sin fricción.`,
          estimatedHours: 10,
          deliverablePrompt: "Subí enlace o capturas de la tienda, fichas de producto y prueba completa de checkout.",
          steps: [
            "Producir fotos nítidas de producto en uso + tabla de especificaciones, medidas y tiempos de envío.",
            "Configurar medios de pago locales, cálculo claro de envíos y políticas visibles de cambios/garantía.",
            "Probar el proceso de compra en móvil de inicio a fin.",
          ],
        },
        {
          orderIndex: 4,
          title: "4. Primeros Pedidos Reales y Experiencia de Entrega",
          objective: "Ejecutar el lanzamiento inicial y validar puntualidad logística y satisfacción post-venta.",
          estimatedHours: 7,
          deliverablePrompt: "Adjuntá evidencia de los primeros pedidos despachados y comentarios reales de compradores.",
          steps: [
            "Lanzar oferta inaugural controlada para conseguir los primeros 10 pedidos y verificar cada paso logístico.",
            "Enviar seguimiento automático/personalizado y pedir foto o reseña tras la recepción.",
            "Detectar preguntas repetidas antes de comprar para resolverlas directamente en la ficha del producto.",
          ],
        },
        {
          orderIndex: 5,
          title: "5. Adquisición, Contenido UGC y Pruebas de Tráfico",
          objective: "Atraer compradores de forma constante controlando el retorno sobre la inversión publicitaria (ROAS).",
          estimatedHours: 8,
          deliverablePrompt: "Compartí resultados de piezas de contenido o anuncios (CTR, carritos iniciados, compras y CAC).",
          steps: [
            "Crear demostraciones breves de producto (UGC/Reels/TikTok) mostrando el resultado real de uso.",
            "Configurar analítica de embudo: visita → agregar al carrito → checkout → compra.",
            "Probar presupuestos chicos de remarketing solo tras confirmar conversión orgánica mínima.",
          ],
        },
        {
          orderIndex: 6,
          title: "6. Logística, Inventario, Atención y Fiscalidad",
          objective: "Evitar quiebres de stock, demoras de despacho y desorden contable al aumentar el volumen.",
          estimatedHours: 6,
          deliverablePrompt: "Documentá tu flujo de empaque/despacho, alertas de stock mínimo y control tributario.",
          steps: [
            "Implementar registro de inventario con alertas de reposición por SKU.",
            "Estandarizar respuestas de cambios, devoluciones y garantías para resolver rápido.",
            "Separar finanzas del negocio y facturación electrónica según normativa local.",
          ],
        },
        {
          orderIndex: 7,
          title: "7. Recompra, Fidelización y Expansión de Catálogo",
          objective: "Multiplicar el valor de vida del cliente (LTV) con lanzamientos y campañas de retención.",
          estimatedHours: 6,
          deliverablePrompt: "Presentá tasa de recompra, top SKUs por margen y plan de campaña del próximo trimestre.",
          steps: [
            "Automatizar secuencias de email/WhatsApp para recuperación de carritos y recompra.",
            "Identificar los productos de mayor margen y eliminar referencias de baja rotación.",
            "Iniciar el Ciclo 2 con nuevos packs estacionales o canales mayoristas.",
          ],
        },
      ];
    },
    buildScenarios: ({ targetMarket, weeklyHours }) => {
      const safeHours = Math.max(2, weeklyHours || 6);
      return [
        {
          id: "bootstrap_zero",
          name: "Ruta Bootstrap $0",
          initialBudget: "$0 – $50 USD",
          timeToValidate: "1 a 2 semanas",
          timeToMonetize: "3 a 6 semanas",
          weeklyHoursNeeded: `${safeHours} h/semana`,
          riskLevel: "Bajo",
          summary: "Venta por encargo / bajo pedido o producto digital sin inmovilizar capital en stock.",
          keyMoves: [
            "Validar catálogo corto por preventa o bajo pedido con pago anticipado.",
            "Publicar catálogo ordenado en redes/WhatsApp y marketplace gratuito.",
            "Reinvertir el margen de las primeras 10 ventas en empaque y mejoras.",
          ],
          firstRevenueChannel: "Preventa directa en redes y marketplace local.",
        },
        {
          id: "low_capital",
          name: "Ruta Capital Bajo",
          initialBudget: "$200 – $600 USD",
          timeToValidate: "2 semanas",
          timeToMonetize: "4 a 6 semanas",
          weeklyHoursNeeded: `${Math.max(8, safeHours)} h/semana`,
          riskLevel: "Moderado",
          summary: "Lote inicial pequeño de SKUs ganadores, tienda web propia y contenido visual consistente.",
          keyMoves: [
            "Comprar stock mínimo de 2–3 referencias validadas con margen bruto saludable.",
            "Desplegar tienda web con pasarela local y logística integrada.",
            "Testear micro-creatividades de video para medir costo por compra.",
          ],
          firstRevenueChannel: "Tienda propia + micro-campañas y creadores de nicho.",
        },
        {
          id: "accelerated",
          name: "Ruta Acelerada",
          initialBudget: "$1,500+ USD",
          timeToValidate: "1 semana",
          timeToMonetize: "3 a 4 semanas",
          weeklyHoursNeeded: `${Math.max(15, safeHours)} h/semana`,
          riskLevel: "Medio-Alto",
          summary: `Marca diferenciada, inventario mayorista optimizado y adquisición multicanal hacia "${targetMarket}".`,
          keyMoves: [
            "Asegurar costos preferenciales con proveedores y packaging de marca propia.",
            "Ejecutar pauta continua en Meta/Google Shopping con optimización por ROAS.",
            "Implementar automatización de post-venta, CRM y logística third-party.",
          ],
          firstRevenueChannel: "Performance ads + creadores UGC + alianzas de distribución.",
        },
      ];
    },
    buildCanvas: ({ name, ideaSummary, targetMarket, founderSkills, intakeAnswers }) => ({
      problem: `Compradores en "${targetMarket}" encuentran poca oferta confiable o mala experiencia de compra en: ${ideaSummary.slice(0, 140)}`,
      solution: `${name}: catálogo curado mediante ${pick(intakeAnswers, "productSource", "abastecimiento directo")} y entrega ágil.`,
      uniqueValueProp: `Calidad verificada, precios claros y garantía sin fricción para ${targetMarket}.`,
      customerSegments: targetMarket,
      channels: pick(intakeAnswers, "salesChannel", "Tienda online propia, redes sociales y marketplaces."),
      revenueStreams: `Venta directa (ticket estimado ${pick(intakeAnswers, "ticketRange", "acorde al nicho")}), packs y recompra.`,
      costStructure: "Costo de mercadería, embalaje, pasarela de pago, envíos y adquisición paga.",
      keyMetrics: "Tasa de conversión, ticket promedio (AOV), margen neto, ROAS y recompra a 60 días.",
      unfairAdvantage: founderSkills
        ? `Experiencia y red del fundador (${founderSkills.slice(0, 100)}).`
        : "Curaduría de producto, rapidez de entrega y atención post-venta cercana.",
    }),
    evolutionObjective: "Optimizar tasa de conversión, margen neto por pedido, inventario y porcentaje de recompra.",
    evolutionDeliverablePrompt: "Compartí reporte de ventas, márgenes por SKU y métricas de adquisición del último ciclo.",
    buildEvolutionSteps: (cycle) => [
      `Auditar rentabilidad neta por producto y costo de adquisición (Ciclo #${cycle}).`,
      "Mejorar la página de producto o bundle principal con reseñas y pruebas sociales reales.",
      "Ejecutar campaña de reactivación para compradores anteriores.",
    ],
  },

  agency_services: {
    id: "agency_services",
    label: "Agencia, Consultoría o Servicios Freelance",
    shortLabel: "Agencia / Servicios",
    description: "Servicios profesionales, desarrollo a medida, diseño, marketing, automatización o asesoría B2B.",
    iconName: "linear",
    accentClass: "border-cyan-500/35 bg-cyan-500/10 text-cyan-400",
    keywords: ["agencia", "consultoria", "consultoría", "freelance", "servicio", "servicios", "b2b", "cliente", "clientes", "desarrollo a medida", "marketing digital", "estudio"],
    intakeFields: [
      {
        key: "serviceType",
        label: "Servicio principal empaquetado",
        placeholder: "Ej: Automatización con IA / Desarrollo web",
        options: ["Desarrollo web / software", "Automatizaciones e IA para PyMEs", "Diseño UI/UX y marca", "Marketing y contenido B2B", "Consultoría técnica / datos"],
      },
      {
        key: "pricingModel",
        label: "Estructura de honorarios",
        placeholder: "Ej: Proyecto cerrado + abono mensual",
        options: ["Proyecto de alcance cerrado", "Abono mensual recurrente (retainer)", "Sprint semanal / quincenal", "Tarifa por hora / bolsa de horas", "Fee fijo + comisión por resultado"],
      },
      {
        key: "clientSector",
        label: "Sector o industria foco",
        placeholder: "Ej: Clínicas, estudios contables, logística",
      },
    ],
    canvasLabels: {
      problem: "Problema Operativo / Costo de No Actuar del Cliente",
      solution: "Servicio Productizado y Entregables",
      uniqueValueProp: "Promesa de Resultado y Plazo",
      customerSegments: "Empresas / Perfil de Cliente Ideal",
      channels: "Canales de Prospección y Referidos",
      unfairAdvantage: "Casos de Éxito, Portafolio y Especialización",
      keyMetrics: "Métricas (Reuniones, Propuestas, Cierre, Retainers)",
      costStructure: "Horas Operativas, Software y Colaboradores",
      revenueStreams: "Honorarios por Proyecto y Abonos Mensuales",
    },
    defaultMetrics: [
      { key: "outreach_sent", label: "Contactos calificados", unit: "prospectos" },
      { key: "discovery_calls", label: "Reuniones de diagnóstico", unit: "llamadas" },
      { key: "active_clients", label: "Clientes activos", unit: "clientes" },
      { key: "monthly_revenue_usd", label: "Facturación mensual", unit: "USD/mes" },
      { key: "avg_retainer_usd", label: "Ticket promedio", unit: "USD" },
    ],
    examples: {
      name: "Norte Automations",
      idea: "Estudio que implementa automatizaciones con IA y sistemas web internos para PyMEs.",
      market: "PyMEs de servicios y estudios contables en Uruguay y LATAM",
    },
    buildModules: ({ targetMarket, intakeAnswers }) => {
      const service = pick(intakeAnswers, "serviceType", "servicio especializado");
      const pricing = pick(intakeAnswers, "pricingModel", "proyecto cerrado + retainer");
      return [
        {
          orderIndex: 1,
          title: "1. Especialización de Nicho y Diagnóstico de Dolor",
          objective: `Definir a qué empresas dentro de "${targetMarket}" aportás mayor retorno con ${service}.`,
          estimatedHours: 5,
          deliverablePrompt: "Subí notas de 5 conversaciones exploratorias y la definición exacta de tu oferta productizada.",
          steps: [
            "Delimitar una industria específica con capacidad de pago y urgencia real.",
            "Conversar con 5 responsables operativos para cuantificar cuánto dinero u horas pierden hoy.",
            "Definir el alcance concreto que resuelve el 80% del problema en tiempo acotado.",
          ],
        },
        {
          orderIndex: 2,
          title: "2. Empaquetado de Oferta, Alcance y Tarifario",
          objective: `Establecer precios claros (${pricing}) protegiendo margen y evitando revisiones infinitas.`,
          estimatedHours: 5,
          deliverablePrompt: "Compartí tu propuesta tipo de 1 página con entregables, exclusiones, plazos y condiciones de pago.",
          steps: [
            "Armar 2 o 3 paquetes claros (Diagnóstico, Implementación, Mantenimiento mensual).",
            "Redefinir límites de alcance, hitos de pago (ej. 50% inicio / 50% entrega) y plazos.",
            "Calcular tu tarifa mínima rentable según horas reales dedicadas incluyendo gestión.",
          ],
        },
        {
          orderIndex: 3,
          title: "3. Activos de Confianza y Caso de Estudio Piloto",
          objective: "Demostrar competencia con evidencia tangible antes de pedir una contratación.",
          estimatedHours: 8,
          deliverablePrompt: "Subí enlace a tu landing de servicio, demo o caso piloto documentado con antes y después.",
          steps: [
            "Publicar una página clara con problema, proceso en 3 pasos, ejemplo real y botón de agenda.",
            "Crear un caso de estudio (o auditoría de muestra gratuita de 5 minutos) enfocado en resultados.",
            "Preparar plantilla de contrato de servicios y proceso de onboarding para nuevos clientes.",
          ],
        },
        {
          orderIndex: 4,
          title: "4. Prospección Directa y Cierre de Primeros Clientes",
          objective: "Conseguir los primeros 3 contratos pagos mediante contacto directo personalizado.",
          estimatedHours: 9,
          deliverablePrompt: "Registrá tu lista de 20 prospectos contactados, respuestas recibidas, propuestas y aprendizajes de cierre.",
          steps: [
            "Construir lista de 20 empresas con el perfil exacto y un punto visible de mejora.",
            "Enviar mensajes personalizados mostrando valor concreto (sin spam genérico).",
            "Registrar objeciones reales en llamadas y ajustar propuesta/alcance según lo aprendido.",
          ],
        },
        {
          orderIndex: 5,
          title: "5. Sistema de Referidos y Presencia de Autoridad",
          objective: "Reducir la dependencia del outbound frío mediante reputación y contenido útil.",
          estimatedHours: 7,
          deliverablePrompt: "Subí 4 publicaciones técnicas/de negocio publicadas y métricas de consultas entrantes.",
          steps: [
            "Publicar casos breves y aprendizajes prácticos en LinkedIn o canal donde esté el decisor.",
            "Implementar un programa simple de referidos con clientes satisfechos y socios complementarios.",
            "Medir origen de cada consulta y tasa de conversión a reunión.",
          ],
        },
        {
          orderIndex: 6,
          title: "6. Entrega Estandarizada (SOPs), Legalidad y Finanzas",
          objective: "Entregar con calidad consistente sin que cada proyecto dependa de improvisar.",
          estimatedHours: 6,
          deliverablePrompt: "Documentá checklist de entrega, flujo de facturación y reservas para impuestos.",
          steps: [
            "Crear plantillas de kick-off, accesos, entregables y cierre de proyecto.",
            "Automatizar reportes periódicos de avance para mejorar retención de abonos.",
            "Ordenar facturación, impuestos locales y separación de cuentas.",
          ],
        },
        {
          orderIndex: 7,
          title: "7. Transición a Retainers, Delegación y Escalado",
          objective: "Estabilizar ingresos recurrentes y delegar tareas operativas de forma controlada.",
          estimatedHours: 6,
          deliverablePrompt: "Presentá métricas de margen por cliente, renovación de retainers y plan de capacidad.",
          steps: [
            "Recolectar testimonios cuantificables de los primeros clientes exitosos.",
            "Ofrecer planes de mejora continua/mantenimiento al finalizar cada proyecto cerrado.",
            "Documentar procesos para sumar colaboradores por proyecto cuando alcances tope de horas.",
          ],
        },
      ];
    },
    buildScenarios: ({ targetMarket, weeklyHours }) => {
      const safeHours = Math.max(2, weeklyHours || 6);
      return [
        {
          id: "bootstrap_zero",
          name: "Ruta Bootstrap $0",
          initialBudget: "$0 USD",
          timeToValidate: "1 a 2 semanas",
          timeToMonetize: "3 a 6 semanas",
          weeklyHoursNeeded: `${safeHours} h/semana`,
          riskLevel: "Bajo",
          summary: "Prospección manual de alta personalización, portafolio en enlace propio y entrega directa del fundador.",
          keyMoves: [
            "Empaquetar una sola oferta clara con plazo y precio transparente.",
            "Contactar 20 empresas del nicho ofreciendo un diagnóstico concreto.",
            "Entregar de forma sobresaliente los primeros 2 clientes para obtener casos de éxito.",
          ],
          firstRevenueChannel: "Contacto directo en LinkedIn/WhatsApp + red de contactos.",
        },
        {
          id: "low_capital",
          name: "Ruta Capital Bajo",
          initialBudget: "$150 – $400 USD",
          timeToValidate: "1 semana",
          timeToMonetize: "3 a 5 semanas",
          weeklyHoursNeeded: `${Math.max(8, safeHours)} h/semana`,
          riskLevel: "Moderado",
          summary: "Dominio corporativo, herramientas de prospección y CRM liviano para seguimiento sistemático.",
          keyMoves: [
            "Publicar sitio profesional con casos reales y calendario integrado.",
            "Automatizar seguimiento de propuestas y facturación recurrente.",
            "Combinar contenido semanal de autoridad con prospección dirigida.",
          ],
          firstRevenueChannel: "Inbound de contenido B2B + outbound segmentado.",
        },
        {
          id: "accelerated",
          name: "Ruta Acelerada",
          initialBudget: "$1,500+ USD",
          timeToValidate: "1 semana",
          timeToMonetize: "2 a 4 semanas",
          weeklyHoursNeeded: `${Math.max(15, safeHours)} h/semana`,
          riskLevel: "Medio-Alto",
          summary: `Alianzas con agencias complementarias, equipo freelance de respaldo y captación constante en "${targetMarket}".`,
          keyMoves: [
            "Establecer acuerdos de subcontratación o referidos con firmas complementarias.",
            "Delegar entrega operativa repetitiva manteniendo liderazgo comercial y QA.",
            "Escalar retainers trimestrales/anuales con SLAs definidos.",
          ],
          firstRevenueChannel: "Partners B2B + pauta de alta intención + contratos retainer.",
        },
      ];
    },
    buildCanvas: ({ name, ideaSummary, targetMarket, founderSkills, intakeAnswers }) => ({
      problem: `Empresas en "${targetMarket}" pierden tiempo o ingresos por: ${ideaSummary.slice(0, 140)}`,
      solution: `${name}: servicio empaquetado de ${pick(intakeAnswers, "serviceType", "implementación especializada")} con entregas medibles.`,
      uniqueValueProp: `Resultados concretos, alcance claro y soporte directo para ${targetMarket}.`,
      customerSegments: targetMarket,
      channels: "LinkedIn, referidos de clientes, alianzas B2B y auditorías personalizadas.",
      revenueStreams: pick(intakeAnswers, "pricingModel", "Proyectos cerrados + abonos mensuales de mantenimiento."),
      costStructure: "Horas del equipo fundador, software de productividad y colaboradores por proyecto.",
      keyMetrics: "Prospectos contactados, tasa de agenda, tasa de cierre, ticket promedio y MRR de retainers.",
      unfairAdvantage: founderSkills
        ? `Especialización técnica y trayectoria (${founderSkills.slice(0, 100)}).`
        : "Trato directo senior, rapidez de entrega y foco en métricas de negocio.",
    }),
    evolutionObjective: "Mejorar tasa de cierre, retención de clientes recurrentes y estandarización de entrega.",
    evolutionDeliverablePrompt: "Subí métricas de pipeline, margen por cliente y horas efectivas invertidas.",
    buildEvolutionSteps: (cycle) => [
      `Auditar rentabilidad real por hora en cada cliente activo (Ciclo #${cycle}).`,
      "Publicar un caso de éxito actualizado con métricas verificables.",
      "Optimizar el proceso de venta y onboarding para reducir fricción.",
    ],
  },

  education_community: {
    id: "education_community",
    label: "Academia, Cursos o Comunidad Paga",
    shortLabel: "Educación / Comunidad",
    description: "Cursos online, mentorías grupales, cohortes en vivo, bootcamps o comunidades por suscripción.",
    iconName: "notion",
    accentClass: "border-amber-500/35 bg-amber-500/10 text-amber-400",
    keywords: ["curso", "cursos", "academia", "bootcamp", "comunidad", "mentoria", "mentoría", "cohorte", "escuela", "taller", "clases", "capacitacion", "capacitación", "profesor"],
    intakeFields: [
      {
        key: "learningFormat",
        label: "Formato educativo",
        placeholder: "Ej: Cohorte en vivo + plataforma grabada",
        options: ["Curso grabado a ritmo propio", "Cohorte en vivo con práctica", "Comunidad paga por suscripción", "Mentorías 1:1 / grupales", "Talleres intensivos"],
      },
      {
        key: "outcome",
        label: "Resultado concreto que logra el alumno",
        placeholder: "Ej: Construir y desplegar su primera API en 4 semanas",
      },
      {
        key: "pricingModel",
        label: "Esquema de acceso",
        placeholder: "Ej: Pago único / membresía mensual",
        options: ["Pago único por curso", "Membresía mensual / anual", "Cohorte premium con cupos", "Freemium + nivel certificado"],
      },
    ],
    canvasLabels: {
      problem: "Brecha de Habilidad o Bloqueo del Estudiante",
      solution: "Metodología, Plan Curricular y Práctica",
      uniqueValueProp: "Transformación y Resultado Verificable",
      customerSegments: "Perfil del Estudiante Ideal",
      channels: "Canales de Captación y Contenido Educativo",
      unfairAdvantage: "Experiencia Docente y Casos de Alumnos",
      keyMetrics: "Métricas (Inscriptos, Finalización, NPS, Retención)",
      costStructure: "Plataforma LMS, Soporte, Producción y Tiempo",
      revenueStreams: "Matrículas, Membresías y Cohorte Premium",
    },
    defaultMetrics: [
      { key: "waitlist_students", label: "Interesados en lista", unit: "alumnos" },
      { key: "enrolled_students", label: "Estudiantes activos", unit: "inscriptos" },
      { key: "completion_rate_pct", label: "Tasa de finalización", unit: "%" },
      { key: "monthly_revenue_usd", label: "Ingresos mensuales", unit: "USD/mes" },
      { key: "nps_score", label: "Satisfacción (NPS/10)", unit: "pts" },
    ],
    examples: {
      name: "SQL Práctico LATAM",
      idea: "Cohorte práctica de 4 semanas para analistas y devs que quieren dominar PostgreSQL en producción.",
      market: "Desarrolladores junior y analistas de datos en español",
    },
    buildModules: ({ targetMarket, intakeAnswers }) => {
      const format = pick(intakeAnswers, "learningFormat", "programa práctico");
      const outcome = pick(intakeAnswers, "outcome", "una habilidad aplicable y demostrable");
      return [
        {
          orderIndex: 1,
          title: "1. Definición de Transformación y Brecha del Estudiante",
          objective: `Precisar qué sabe hoy "${targetMarket}" y cómo logrará ${outcome}.`,
          estimatedHours: 5,
          deliverablePrompt: "Subí síntesis de 5 entrevistas con potenciales alumnos y la promesa de transformación en una oración.",
          steps: [
            "Entrevistar a 5 personas del perfil objetivo sobre sus bloqueos actuales y recursos ya probados.",
            "Definir un resultado tangible medible (proyecto, certificación o habilidad aplicada).",
            "Confirmar qué nivel previo se requiere para evitar deserción por desajuste.",
          ],
        },
        {
          orderIndex: 2,
          title: "2. Diseño Curricular, Ejercicios y Evaluación",
          objective: `Estructurar el ${format} en módulos cortos orientados a práctica real.`,
          estimatedHours: 7,
          deliverablePrompt: "Compartí el temario por semanas con objetivos, prácticas y criterio de finalización.",
          steps: [
            "Dividir el aprendizaje en lecciones claras de 10–25 min enfocadas en un concepto accionable.",
            "Diseñar proyectos o entregables que permitan validar progreso real en cada bloque.",
            "Evitar teoría excesiva sin aplicación práctica inmediata.",
          ],
        },
        {
          orderIndex: 3,
          title: "3. Cohorte Piloto / Contenido Fundacional",
          objective: "Producir el mínimo indispensable o dictar una edición piloto en vivo antes de grabar todo.",
          estimatedHours: 9,
          deliverablePrompt: "Subí enlace a tu página de inscripción, cronograma del piloto o primeras lecciones grabadas.",
          steps: [
            "Armar landing honesta detallando para quién es, qué incluye, cronograma y precio fundador.",
            "Preparar materiales descargables, plantillas y espacio de preguntas/comunidad.",
            "Validar con 1–2 alumnos de prueba la claridad de los primeros ejercicios.",
          ],
        },
        {
          orderIndex: 4,
          title: "4. Inscripciones Fundadoras y Entrega Cercana",
          objective: "Lanzar el primer grupo pago y acompañar de cerca cada duda para garantizar resultados.",
          estimatedHours: 8,
          deliverablePrompt: "Compartí cantidad de inscriptos, dudas más frecuentes y avances concretos de alumnos.",
          steps: [
            "Abrir cupos limitados con precio fundador para recompensar a la primera generación.",
            "Documentar en qué ejercicio se frenan más estudiantes para mejorar la explicación.",
            "Recopilar proyectos y testimonios reales con permiso explícito.",
          ],
        },
        {
          orderIndex: 5,
          title: "5. Clase Abierta y Adquisición Educativa",
          objective: "Atraer nuevos estudiantes demostrando directamente la calidad de tu enseñanza.",
          estimatedHours: 7,
          deliverablePrompt: "Subí resultados de un taller gratuito, recurso descargable o serie educativa (registros y conversión).",
          steps: [
            "Ofrecer una clase/guía abierta de alto valor que resuelva una duda específica del nicho.",
            "Construir lista de correo de interesados para próximos lanzamientos o apertura de membresía.",
            "Medir tasa de asistencia y conversión a inscripción.",
          ],
        },
        {
          orderIndex: 6,
          title: "6. Soporte, Certificados, Pagos y Operación",
          objective: "Automatizar accesos, cobranzas y soporte para mantener alta calidad al crecer el número de alumnos.",
          estimatedHours: 6,
          deliverablePrompt: "Documentá tu flujo de alta/baja, política de reembolso, soporte y control contable.",
          steps: [
            "Integrar cobro automático con entrega inmediata de acceso y facturación.",
            "Crear base de preguntas frecuentes y reglas claras de convivencia en la comunidad.",
            "Definir sistema de certificados o insignias basadas en entregables reales.",
          ],
        },
        {
          orderIndex: 7,
          title: "7. Tasa de Finalización, Actualización y Escalado",
          objective: "Mantener el contenido vigente y maximizar la recomendación boca a boca de egresados.",
          estimatedHours: 6,
          deliverablePrompt: "Presentá tasa de finalización, NPS y mejoras planificadas para la próxima cohorte/versión.",
          steps: [
            "Actualizar módulos con las herramientas y versiones vigentes del año.",
            "Implementar dinámicas de rendición de cuentas que eleven la tasa de finalización.",
            "Lanzar el Ciclo 2 (nivel avanzado o suscripción de actualización continua).",
          ],
        },
      ];
    },
    buildScenarios: ({ targetMarket, weeklyHours }) => {
      const safeHours = Math.max(2, weeklyHours || 6);
      return [
        {
          id: "bootstrap_zero",
          name: "Ruta Bootstrap $0",
          initialBudget: "$0 USD",
          timeToValidate: "2 semanas",
          timeToMonetize: "3 a 5 semanas",
          weeklyHoursNeeded: `${safeHours} h/semana`,
          riskLevel: "Bajo",
          summary: "Preventa de cohorte en vivo por videollamada y materiales compartidos sin grabar 40 horas antes de validar.",
          keyMoves: [
            "Publicar temario claro y abrir preinscripción para grupo fundador de 5–10 personas.",
            "Dictar en vivo, grabar las sesiones y mejorar el material con el feedback real.",
            "Documentar los resultados de los primeros egresados.",
          ],
          firstRevenueChannel: "Comunidad orgánica / taller abierto gratuito con invitación a la cohorte.",
        },
        {
          id: "low_capital",
          name: "Ruta Capital Bajo",
          initialBudget: "$100 – $400 USD",
          timeToValidate: "1 a 2 semanas",
          timeToMonetize: "4 a 6 semanas",
          weeklyHoursNeeded: `${Math.max(8, safeHours)} h/semana`,
          riskLevel: "Moderado",
          summary: "Plataforma LMS propia o económica, mejor audio/video y embudo de clase abierta automatizada.",
          keyMoves: [
            "Montar portal con módulos grabados, recursos y comunidad ordenada.",
            "Producir lecciones cortas de alta claridad con buen audio.",
            "Captar leads continuos mediante talleres mensuales y newsletter.",
          ],
          firstRevenueChannel: "Newsletter educativa + lanzamientos trimestrales / membresía.",
        },
        {
          id: "accelerated",
          name: "Ruta Acelerada",
          initialBudget: "$1,500+ USD",
          timeToValidate: "1 semana",
          timeToMonetize: "3 a 4 semanas",
          weeklyHoursNeeded: `${Math.max(15, safeHours)} h/semana`,
          riskLevel: "Medio-Alto",
          summary: `Producción profesional, tutores de apoyo y alianzas corporativas para capacitar a "${targetMarket}".`,
          keyMoves: [
            "Incorporar mentores/correctores para escalar grupos sin bajar calidad.",
            "Ofrecer licencias grupales para empresas y equipos.",
            "Invertir en pauta segmentada sobre webinars con alta conversión.",
          ],
          firstRevenueChannel: "Licencias B2B + cohortes premium con mentoría.",
        },
      ];
    },
    buildCanvas: ({ name, ideaSummary, targetMarket, founderSkills, intakeAnswers }) => ({
      problem: `Estudiantes de "${targetMarket}" enfrentan cursos teóricos desactualizados o sin guía en: ${ideaSummary.slice(0, 140)}`,
      solution: `${name}: ${pick(intakeAnswers, "learningFormat", "programa estructurado")} enfocado en ${pick(intakeAnswers, "outcome", "resultados verificables")}.`,
      uniqueValueProp: `Aprendizaje práctico, feedback directo y temario actualizado para ${targetMarket}.`,
      customerSegments: targetMarket,
      channels: "Contenido educativo gratuito, talleres en vivo, newsletter y recomendaciones de ex-alumnos.",
      revenueStreams: pick(intakeAnswers, "pricingModel", "Matrículas por cohorte, cursos y membresía."),
      costStructure: "Tiempo docente, herramientas LMS/video y soporte de comunidad.",
      keyMetrics: "Inscriptos, tasa de finalización, satisfacción NPS, referidos y renovación de membresías.",
      unfairAdvantage: founderSkills
        ? `Dominio real y experiencia práctica (${founderSkills.slice(0, 100)}).`
        : "Enfoque práctico, acompañamiento cercano y actualización continua.",
    }),
    evolutionObjective: "Aumentar tasa de finalización, mantener currículo actualizado y expandir comunidad de egresados.",
    evolutionDeliverablePrompt: "Compartí métricas de finalización, testimonios y módulos que requieran actualización.",
    buildEvolutionSteps: (cycle) => [
      `Actualizar lecciones y ejercicios con cambios recientes del sector (Ciclo #${cycle}).`,
      "Medir dónde abandonan los alumnos y simplificar ese hito.",
      "Diseñar una extensión o nivel avanzado para egresados activos.",
    ],
  },

  local_physical: {
    id: "local_physical",
    label: "Negocio Local, Gastronomía o Servicio Presencial",
    shortLabel: "Negocio Local",
    description: "Cafetería, restaurante, taller, clínica, gimnasio, estética o comercio barrial.",
    iconName: "globe",
    accentClass: "border-orange-500/35 bg-orange-500/10 text-orange-400",
    keywords: ["local", "barrio", "restaurante", "cafeteria", "cafetería", "panaderia", "panadería", "gimnasio", "clinica", "clínica", "peluqueria", "taller", "comida", "viandas", "presencial"],
    intakeFields: [
      {
        key: "cityZone",
        label: "Ciudad / Barrio de operación",
        placeholder: "Ej: Pocitos, Montevideo",
      },
      {
        key: "serviceMode",
        label: "Modalidad principal",
        placeholder: "Ej: Atención en local + retiro / delivery",
        options: ["Local físico abierto al público", "Solo envíos / cocina oculta", "Atención presencial por turnos", "A domicilio del cliente", "Híbrido local + envíos"],
      },
      {
        key: "capacity",
        label: "Capacidad semanal estimada",
        placeholder: "Ej: 60 pedidos o 30 turnos/semana",
      },
    ],
    canvasLabels: {
      problem: "Necesidad Cotidiana en la Zona",
      solution: "Propuesta de Servicio / Menú / Experiencia",
      uniqueValueProp: "Razón para Elegirte Frente al Barrio",
      customerSegments: "Público y Vecinos de la Zona",
      channels: "Google Maps, Ubicación, WhatsApp y Boca a Boca",
      unfairAdvantage: "Ubicación, Atención o Receta/Método Propio",
      keyMetrics: "Métricas (Pedidos/Turnos, Ticket, Repetición, Reseñas)",
      costStructure: "Insumos, Alquiler/Servicios, Personal y Delivery",
      revenueStreams: "Ventas en Local, Turnos, Envíos y Planes",
    },
    defaultMetrics: [
      { key: "weekly_orders", label: "Pedidos / Turnos mes", unit: "uds" },
      { key: "avg_ticket_usd", label: "Ticket promedio", unit: "USD" },
      { key: "repeat_pct", label: "Clientes frecuentes", unit: "%" },
      { key: "google_reviews", label: "Reseñas en Maps", unit: "reseñas" },
      { key: "monthly_revenue_usd", label: "Ingresos mensuales", unit: "USD/mes" },
    ],
    examples: {
      name: "Mesa Verde Viandas",
      idea: "Viandas saludables semanales con menú rotativo y entrega a domicilio en barrios céntricos.",
      market: "Oficinistas y familias ocupadas en la zona metropolitana",
    },
    buildModules: ({ targetMarket, intakeAnswers }) => {
      const zone = pick(intakeAnswers, "cityZone", "tu zona objetivo");
      const mode = pick(intakeAnswers, "serviceMode", "atención local/envíos");
      return [
        {
          orderIndex: 1,
          title: "1. Análisis de Zona, Hábitos y Competencia Cercana",
          objective: `Evaluar demanda real de "${targetMarket}" en ${zone} antes de asumir alquileres o costos fijos altos.`,
          estimatedHours: 5,
          deliverablePrompt: "Subí relevamiento de 5 negocios cercanos (precios, horarios, reseñas negativas y oportunidades).",
          steps: [
            `Mapear competencia directa en un radio de 1–2 km en ${zone} y leer sus reseñas en Google Maps.`,
            "Detectar horarios desatendidos, quejas recurrentes y rango de precios aceptado.",
            "Validar interés con una prueba piloto reducida (turnos o menú limitado).",
          ],
        },
        {
          orderIndex: 2,
          title: "2. Costeo de Insumos, Punto de Equilibrio y Precios",
          objective: "Asegurar que cada venta cubra insumos, tiempo, comisiones y gastos fijos con margen.",
          estimatedHours: 5,
          deliverablePrompt: "Compartí tu escandallo / costo por servicio, gastos fijos y ventas mínimas mensuales para empatar.",
          steps: [
            "Calcular costo directo por unidad/turno (insumos, descartables, energía, comisión delivery).",
            "Determinar punto de equilibrio mensual exacto según gastos fijos.",
            "Armar combos o abonos semanales que estabilicen el flujo de caja.",
          ],
        },
        {
          orderIndex: 3,
          title: "3. Oferta Inicial, Habilitaciones y Operación Piloto",
          objective: `Poner en marcha la modalidad (${mode}) cuidando calidad, higiene y cumplimiento municipal.`,
          estimatedHours: 8,
          deliverablePrompt: "Subí lista de menú/servicios, estado de permisos/requisitos y fotos reales del servicio.",
          steps: [
            "Relevar permisos municipales, bromatología o habilitaciones profesionales aplicables.",
            "Optimizar procesos para operar con consistencia en horas pico.",
            "Configurar medios de pago rápidos (QR, transferencia, tarjeta) y reservas por WhatsApp.",
          ],
        },
        {
          orderIndex: 4,
          title: "4. Apertura Controlada y Primeros Clientes Frecuentes",
          objective: "Generar las primeras ventas locales y convertir satisfacción en reseñas verificadas.",
          estimatedHours: 7,
          deliverablePrompt: "Adjuntá balance de ventas piloto, devoluciones y primeras reseñas en Google Maps.",
          steps: [
            "Ejecutar inauguración/piloto para conocidos y vecinos cercanos recolectando feedback directo.",
            "Cuidar presentación y tiempos de espera en cada atención.",
            "Invitar a los clientes satisfechos a dejar reseña con foto en Google Maps.",
          ],
        },
        {
          orderIndex: 5,
          title: "5. Visibilidad Local (Google Maps, WhatsApp y Alianzas)",
          objective: "Llenar agenda/pedidos semanalmente dominando la búsqueda de proximidad.",
          estimatedHours: 6,
          deliverablePrompt: "Subí captura de ficha Google Business optimizada y métricas de consultas locales.",
          steps: [
            "Completar ficha de Google Business Profile con horarios, ubicación exacta, fotos y catálogo.",
            "Publicar disponibilidad y novedades semanales por WhatsApp/Instagram geolocalizado.",
            "Acordar recomendaciones cruzadas con comercios vecinos complementarios.",
          ],
        },
        {
          orderIndex: 6,
          title: "6. Control de Stock, Proveedores y Caja Diaria",
          objective: "Eliminar pérdidas por merma, compras desordenadas o descalce de caja.",
          estimatedHours: 6,
          deliverablePrompt: "Documentá rutina de cierre de caja diaria, control de vencimientos y proveedores respaldo.",
          steps: [
            "Estandarizar compras semanales y contar con al menos un proveedor alternativo por insumo clave.",
            "Registrar ingresos y egresos diariamente separando dinero personal y del negocio.",
            "Medir mermas o ausencias de turnos para ajustar cupos/confirmaciones previas.",
          ],
        },
        {
          orderIndex: 7,
          title: "7. Fidelización, Horarios Pico y Expansión",
          objective: "Aumentar la frecuencia de visita y preparar el negocio para crecer sin saturarte.",
          estimatedHours: 6,
          deliverablePrompt: "Presentá métricas mensuales, % de clientes recurrentes y plan de crecimiento local.",
          steps: [
            "Crear beneficio simple para clientes recurrentes o suscripciones mensuales.",
            "Analizar qué días y horarios son más rentables para enfocar promociones en horas valle.",
            "Documentar procesos para sumar apoyo en picos de demanda.",
          ],
        },
      ];
    },
    buildScenarios: ({ targetMarket, weeklyHours }) => {
      const safeHours = Math.max(2, weeklyHours || 6);
      return [
        {
          id: "bootstrap_zero",
          name: "Ruta Bootstrap $0",
          initialBudget: "$0 – $100 USD",
          timeToValidate: "1 a 2 semanas",
          timeToMonetize: "2 a 4 semanas",
          weeklyHoursNeeded: `${safeHours} h/semana`,
          riskLevel: "Bajo",
          summary: "Inicio por encargo, a domicilio o en horario compartido sin firmar alquiler fijo hasta validar demanda.",
          keyMoves: [
            "Ofrecer menú/servicio acotado bajo pedido con seña o pago previo.",
            "Captar primeros clientes del barrio vía Google Maps y grupos locales.",
            "Reinvertir utilidades en equipamiento básico que ahorre tiempo.",
          ],
          firstRevenueChannel: "Encargos directos por WhatsApp y recomendaciones vecinales.",
        },
        {
          id: "low_capital",
          name: "Ruta Capital Bajo",
          initialBudget: "$300 – $900 USD",
          timeToValidate: "2 semanas",
          timeToMonetize: "4 a 6 semanas",
          weeklyHoursNeeded: `${Math.max(10, safeHours)} h/semana`,
          riskLevel: "Moderado",
          summary: "Identidad visual cuidada, empaque propio, equipamiento clave y campaña geolocalizada.",
          keyMoves: [
            "Invertir en presentación, señalética y fotografía real de alta calidad.",
            "Implementar sistema ágil de pedidos/turnos y cobro digital.",
            "Activar promociones geolocalizadas enfocadas en radio de 2 km.",
          ],
          firstRevenueChannel: "Google Maps + anuncios geolocalizados + alianzas de barrio.",
        },
        {
          id: "accelerated",
          name: "Ruta Acelerada",
          initialBudget: "$1,500+ USD",
          timeToValidate: "2 semanas",
          timeToMonetize: "4 a 8 semanas",
          weeklyHoursNeeded: `${Math.max(15, safeHours)} h/semana`,
          riskLevel: "Medio-Alto",
          summary: `Espacio dedicado, capacidad ampliada y operación con personal de apoyo para "${targetMarket}".`,
          keyMoves: [
            "Acondicionar local con experiencia diferencial y cumplimiento normativo completo.",
            "Sumar apoyo operativo para horas pico manteniendo estándares de calidad.",
            "Construir cartera de clientes corporativos o planes recurrentes.",
          ],
          firstRevenueChannel: "Local físico optimizado + convenios locales + delivery propio.",
        },
      ];
    },
    buildCanvas: ({ name, ideaSummary, targetMarket, founderSkills, intakeAnswers }) => ({
      problem: `En ${pick(intakeAnswers, "cityZone", "la zona local")}, "${targetMarket}" busca calidad y confiabilidad en: ${ideaSummary.slice(0, 140)}`,
      solution: `${name} (${pick(intakeAnswers, "serviceMode", "atención presencial y pedidos")}): experiencia ágil y consistente.`,
      uniqueValueProp: `Cercanía, calidad verificable y respuesta rápida para ${targetMarket}.`,
      customerSegments: targetMarket,
      channels: "Google Maps, recomendaciones vecinales, WhatsApp directo y convenios locales.",
      revenueStreams: "Ventas por pedido/turno, combos y planes recurrentes semanales/mensuales.",
      costStructure: "Insumos, packaging, energía/local, comisiones de pago y traslados.",
      keyMetrics: "Pedidos/turnos mensuales, ticket promedio, tasa de repetición, reseñas Maps y margen neto.",
      unfairAdvantage: founderSkills
        ? `Oficio y relación directa en la comunidad (${founderSkills.slice(0, 100)}).`
        : "Atención personalizada, consistencia de calidad y confianza barrial.",
    }),
    evolutionObjective: "Mejorar rotación, fidelización barrial, control de mermas y margen operativo neto.",
    evolutionDeliverablePrompt: "Subí métricas de ventas, ticket promedio, reseñas y costos operativos recientes.",
    buildEvolutionSteps: (cycle) => [
      `Revisar margen real por servicio/plato y mermas del período (Ciclo #${cycle}).`,
      "Lanzar iniciativa de fidelización o promo en días de menor demanda.",
      "Sumar 10 nuevas reseñas verificadas en Google Maps.",
    ],
  },

  custom: {
    id: "custom",
    label: "Proyecto Híbrido / Personalizado",
    shortLabel: "Personalizado",
    description: "Iniciativas culturales, deportivas, artísticas, sociales, editoriales o modelos híbridos a medida.",
    iconName: "sparkles",
    accentClass: "border-slate-400/35 bg-slate-500/10 text-slate-300",
    keywords: [],
    intakeFields: [
      {
        key: "deliveryFormat",
        label: "¿Qué entregás exactamente?",
        placeholder: "Ej: Eventos, publicaciones, software, asesoría, arte...",
      },
      {
        key: "successMetric",
        label: "¿Cómo medís que el proyecto funciona?",
        placeholder: "Ej: 500 asistentes, 100 lectores, $500/mes...",
      },
      {
        key: "monetization",
        label: "¿Cómo planeás sostenerlo o financiarlo?",
        placeholder: "Ej: Venta directa, patrocinios, membresías, fondos...",
      },
    ],
    canvasLabels: {
      problem: "Propósito o Necesidad que Resuelve",
      solution: "Propuesta Principal del Proyecto",
      uniqueValueProp: "Diferencial Propio",
      customerSegments: "Público o Participantes Clave",
      channels: "Canales de Difusión y Alcance",
      unfairAdvantage: "Capacidades, Red o Enfoque Único",
      keyMetrics: "Indicadores de Avance Definidos",
      costStructure: "Recursos, Tiempo y Costos Necesarios",
      revenueStreams: "Fuentes de Sostenibilidad o Ingreso",
    },
    defaultMetrics: [
      { key: "milestones_done", label: "Hitos completados", unit: "hitos" },
      { key: "reach_count", label: "Alcance / Participantes", unit: "personas" },
      { key: "active_members", label: "Usuarios / Seguidores", unit: "activos" },
      { key: "monthly_revenue_usd", label: "Ingresos / Fondos", unit: "USD/mes" },
      { key: "monthly_costs_usd", label: "Gastos operativos", unit: "USD/mes" },
    ],
    examples: {
      name: "Colectivo Sonora",
      idea: "Ciclo independiente de charlas y sesiones musicales grabadas con transmisión en vivo.",
      market: "Comunidad cultural y creativos locales",
    },
    buildModules: ({ name, targetMarket, intakeAnswers }) => {
      const delivery = pick(intakeAnswers, "deliveryFormat", "la propuesta principal");
      const metric = pick(intakeAnswers, "successMetric", "participación activa y retroalimentación");
      const sustain = pick(intakeAnswers, "monetization", "fuentes sostenibles acordes al proyecto");
      return [
        {
          orderIndex: 1,
          title: "1. Clarificación de Propósito y Público Objetivo",
          objective: `Aterrizar con precisión qué construye ${name} para "${targetMarket}" y qué problema o interés atiende.`,
          estimatedHours: 5,
          deliverablePrompt: "Compartí la definición en 1 página de tu proyecto, audiencia principal y referencias inspiradoras.",
          steps: [
            `Documentar el resultado concreto de ${delivery} y por qué resulta valioso para ${targetMarket}.`,
            "Relevar al menos 3 iniciativas similares para identificar aprendizajes y espacios vacíos.",
            "Conversar con 5 personas del público objetivo para confirmar interés real.",
          ],
        },
        {
          orderIndex: 2,
          title: "2. Modelo de Sostenibilidad y Recursos",
          objective: `Definir cómo sostener ${name} (${sustain}) sin comprometer tiempo ni presupuesto de forma irreal.`,
          estimatedHours: 5,
          deliverablePrompt: "Subí estimado de recursos/herramientas necesarios, presupuesto tope y vías de financiamiento o ingreso.",
          steps: [
            "Listar herramientas gratuitas y costos inevitables por etapa.",
            `Definir mecanismo realista de sostenibilidad (${sustain}).`,
            `Fijar objetivo medible de los primeros 90 días (${metric}).`,
          ],
        },
        {
          orderIndex: 3,
          title: "3. Prototipo o Primera Edición Mínima",
          objective: `Producir la versión más simple posible de ${delivery} para aprender con evidencia real.`,
          estimatedHours: 10,
          deliverablePrompt: "Compartí enlace, foto o resumen de tu primera versión/edición lista para compartir.",
          steps: [
            "Recortar el alcance al núcleo indispensable de valor.",
            "Preparar presentación clara (página, dossier o canal de difusión).",
            "Realizar una prueba controlada con un grupo reducido antes de escalar.",
          ],
        },
        {
          orderIndex: 4,
          title: "4. Lanzamiento Inicial y Medición de Respuesta",
          objective: "Exponer la primera entrega al público real y registrar datos concretos.",
          estimatedHours: 7,
          deliverablePrompt: `Subí resultados obtenidos frente a tu meta (${metric}) y testimonios/reacciones reales.`,
          steps: [
            "Ejecutar el lanzamiento en un canal principal enfocado en tu público.",
            "Recolectar comentarios textuales sobre qué funcionó y qué debe mejorar.",
            "Documentar métricas base para comparar futuras iteraciones.",
          ],
        },
        {
          orderIndex: 5,
          title: "5. Difusión Constante y Construcción de Comunidad",
          objective: "Crear una cadencia repetible de difusión que haga crecer el alcance de manera orgánica.",
          estimatedHours: 6,
          deliverablePrompt: "Compartí métricas de alcance, participación y nuevas personas alcanzadas.",
          steps: [
            "Establecer 1 canal principal de publicación y 1 de contacto directo.",
            "Compartir aprendizajes y detrás de escena de manera regular.",
            "Sumar alianzas con referentes o espacios afines.",
          ],
        },
        {
          orderIndex: 6,
          title: "6. Organización Operativa y Continuidad",
          objective: "Ordenar tiempos, responsabilidades y aspectos legales/administrativos básicos.",
          estimatedHours: 5,
          deliverablePrompt: "Documentá tu flujo operativo y registro de gastos/ingresos.",
          steps: [
            "Definir checklist simple de cada ciclo de trabajo.",
            "Separar recursos del proyecto de tus finanzas personales.",
            "Revisar permisos, derechos de autor o acuerdos necesarios.",
          ],
        },
        {
          orderIndex: 7,
          title: "7. Evaluación Trimestral y Siguiente Ciclo",
          objective: "Evaluar impacto real y planificar la evolución sostenida del proyecto.",
          estimatedHours: 5,
          deliverablePrompt: "Presentá balance del trimestre y objetivo #1 del próximo ciclo.",
          steps: [
            `Comparar resultados actuales contra el indicador objetivo (${metric}).`,
            "Decidir qué sostener, qué simplificar y qué descartar.",
            "Abrir el Ciclo 2 de Evolución Continua.",
          ],
        },
      ];
    },
    buildScenarios: ({ targetMarket, weeklyHours }) => {
      const safeHours = Math.max(2, weeklyHours || 6);
      return [
        {
          id: "bootstrap_zero",
          name: "Ruta Bootstrap $0",
          initialBudget: "$0 USD",
          timeToValidate: "2 semanas",
          timeToMonetize: "1 a 3 meses",
          weeklyHoursNeeded: `${safeHours} h/semana`,
          riskLevel: "Bajo",
          summary: "Validación artesanal con herramientas gratuitas y prueba piloto acotada.",
          keyMoves: [
            "Definir el alcance mínimo de la primera entrega.",
            "Validar con personas reales del público objetivo.",
            "Iterar en base a evidencia antes de gastar capital.",
          ],
          firstRevenueChannel: "Aporte directo, preventa o patrocinio inicial de nicho.",
        },
        {
          id: "low_capital",
          name: "Ruta Capital Bajo",
          initialBudget: "$150 – $500 USD",
          timeToValidate: "2 semanas",
          timeToMonetize: "4 a 8 semanas",
          weeklyHoursNeeded: `${Math.max(8, safeHours)} h/semana`,
          riskLevel: "Moderado",
          summary: "Identidad propia, herramientas pagas puntuales y difusión controlada.",
          keyMoves: [
            "Mejorar presentación visual y canal digital central.",
            "Realizar pequeñas pruebas de difusión para medir respuesta real.",
            "Sistematizar seguimiento de resultados y comunidad.",
          ],
          firstRevenueChannel: "Venta directa + comunidad + aliados locales.",
        },
        {
          id: "accelerated",
          name: "Ruta Acelerada",
          initialBudget: "$1,500+ USD",
          timeToValidate: "1 semana",
          timeToMonetize: "3 a 6 semanas",
          weeklyHoursNeeded: `${Math.max(12, safeHours)} h/semana`,
          riskLevel: "Medio-Alto",
          summary: `Colaboraciones estratégicas y delegación selectiva enfocada en "${targetMarket}".`,
          keyMoves: [
            "Cerrar aliados estratégicos o patrocinadores ancla.",
            "Delegar tareas operativas de menor impacto.",
            "Escalar formatos y canales con mejor retorno comprobado.",
          ],
          firstRevenueChannel: "Patrocinios/partnerships + línea principal validada.",
        },
      ];
    },
    buildCanvas: ({ name, ideaSummary, targetMarket, founderSkills, intakeAnswers }) => ({
      problem: `Oportunidad detectada para "${targetMarket}": ${ideaSummary.slice(0, 140)}`,
      solution: `${name}: ${pick(intakeAnswers, "deliveryFormat", "iniciativa modular y verificable")}.`,
      uniqueValueProp: `${name} aporta un enfoque claro y consistente para ${targetMarket}.`,
      customerSegments: targetMarket,
      channels: "Difusión orgánica en canal principal, comunidad y alianzas afines.",
      revenueStreams: pick(intakeAnswers, "monetization", "Esquema sostenible acorde al proyecto."),
      costStructure: "Tiempo dedicado, herramientas base y gastos variables tras validar interés.",
      keyMetrics: pick(intakeAnswers, "successMetric", "Hitos completados, participación activa y sostenibilidad."),
      unfairAdvantage: founderSkills
        ? `Experiencia y enfoque propio (${founderSkills.slice(0, 100)}).`
        : "Claridad de propósito, constancia y cercanía con la comunidad.",
    }),
    evolutionObjective: "Evaluar impacto real frente a las metas definidas y evolucionar la propuesta cada ciclo.",
    evolutionDeliverablePrompt: "Subí indicadores recientes, aprendizajes de la audiencia y próxima meta concreta.",
    buildEvolutionSteps: (cycle) => [
      `Comparar indicadores actuales con la meta del ciclo (Ciclo #${cycle}).`,
      "Recoger retroalimentación directa de participantes o usuarios.",
      "Ejecutar una mejora puntual de formato, alcance o sostenibilidad.",
    ],
  },
};

export const VENTURE_ARCHETYPE_LIST: VentureArchetypeBlueprint[] = [
  VENTURE_ARCHETYPES.creator_media,
  VENTURE_ARCHETYPES.saas_software,
  VENTURE_ARCHETYPES.ecommerce_d2c,
  VENTURE_ARCHETYPES.agency_services,
  VENTURE_ARCHETYPES.education_community,
  VENTURE_ARCHETYPES.local_physical,
  VENTURE_ARCHETYPES.custom,
];

function normalizeTextForMatch(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Resolves the best-fitting venture archetype.
 * Respects an explicit archetype (except when "auto" or undefined); if "custom", still allows fallback
 * detection only when requested with `explicit === "auto"`.
 */
export function detectVentureArchetype(input: {
  explicit?: VentureArchetypeId | "auto";
  name: string;
  ideaSummary: string;
  targetMarket?: string;
}): VentureArchetypeId {
  if (input.explicit && input.explicit !== "auto" && input.explicit in VENTURE_ARCHETYPES) {
    return input.explicit;
  }

  const haystack = normalizeTextForMatch(`${input.name} ${input.ideaSummary} ${input.targetMarket ?? ""}`);
  let bestId: VentureArchetypeId = "custom";
  let bestScore = 0;

  for (const bp of VENTURE_ARCHETYPE_LIST) {
    if (bp.id === "custom") continue;
    let score = 0;
    for (const kw of bp.keywords) {
      const nkw = normalizeTextForMatch(kw);
      if (haystack.includes(nkw)) {
        // Multi-word or exact platform matches carry higher weight
        score += nkw.includes(" ") ? 3 : nkw.length >= 7 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = bp.id;
    }
  }

  return bestScore > 0 ? bestId : "custom";
}

export function buildInitialCustomMetrics(archetypeId: VentureArchetypeId): VentureCustomMetric[] {
  const bp = VENTURE_ARCHETYPES[archetypeId] ?? VENTURE_ARCHETYPES.custom;
  return bp.defaultMetrics.map((m) => ({
    key: m.key,
    label: m.label,
    unit: m.unit,
    value: 0,
  }));
}

export function getArchetypeBlueprint(archetypeId?: string | null): VentureArchetypeBlueprint {
  if (archetypeId && archetypeId in VENTURE_ARCHETYPES) {
    return VENTURE_ARCHETYPES[archetypeId as VentureArchetypeId];
  }
  return VENTURE_ARCHETYPES.saas_software;
}
