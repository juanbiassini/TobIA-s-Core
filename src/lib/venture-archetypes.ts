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
  mobile_gaming: {
    id: "mobile_gaming",
    label: "Apps Móviles & Videojuegos",
    shortLabel: "Apps / Gaming",
    description: "Apps iOS/Android, videojuegos indie (Steam, itch.io, Roblox, Unity), gamificación y utilidades móviles.",
    iconName: "gamepad",
    accentClass: "border-violet-500/35 bg-violet-500/10 text-violet-400",
    keywords: [
      "app movil",
      "app móvil",
      "ios",
      "android",
      "flutter",
      "react native",
      "videojuego",
      "juego",
      "game",
      "gaming",
      "indie",
      "steam",
      "unity",
      "godot",
      "unreal",
      "roblox",
      "itch.io",
      "play store",
      "app store",
      "mobile",
    ],
    intakeFields: [
      {
        key: "platform",
        label: "Plataforma de lanzamiento",
        placeholder: "Ej: PC / Steam, iOS & Android",
        options: ["iOS & Android", "PC / Steam / itch.io", "Roblox / Fortnite UEFN", "Web / PWA móvil", "Consolas / Multiplataforma"],
      },
      {
        key: "genre",
        label: "Género o utilidad principal",
        placeholder: "Ej: Roguelite, productividad, hábito gamificado...",
        options: ["Juego indie (acción / puzzle)", "Multijugador / social", "Productividad / utilidad móvil", "Educación gamificada", "Companion app / nicho"],
      },
      {
        key: "monetization",
        label: "Modelo de monetización",
        placeholder: "Ej: Freemium, pago único, suscripción",
        options: ["Pago único (Premium)", "Freemium + compras in-app", "Suscripción mensual/anual", "Anuncios recompensados", "DLC / cosméticos"],
      },
    ],
    canvasLabels: {
      problem: "Fricción / Necesidad de Entretenimiento o Utilidad",
      solution: "Core Loop de Juego / Flujo Principal de la App",
      uniqueValueProp: "Gancho Jugable o Valor Diferencial Móvil",
      customerSegments: "Jugadores / Usuarios Móviles Objetivo",
      channels: "Descubrimiento (ASO, Steam Next Fest, Trailers, Clips)",
      unfairAdvantage: "Dirección de Arte, Comunidad o Tecnología Propia",
      keyMetrics: "Descargas / Wishlist, DAU/MAU, Retención D1/D7, Rating",
      costStructure: "Motor, Assets, Licencias de Tienda y QA",
      revenueStreams: "Ventas, IAP, Suscripciones o Anuncios",
    },
    defaultMetrics: [
      { key: "downloads_wishlists", label: "Descargas / Wishlists", unit: "usuarios" },
      { key: "dau_mau", label: "Usuarios activos (DAU/MAU)", unit: "activos" },
      { key: "retention_d7_pct", label: "Retención Día 7", unit: "%" },
      { key: "store_rating", label: "Valoración en tienda", unit: "/5" },
      { key: "monthly_revenue_usd", label: "Ingresos mensuales", unit: "USD/mes" },
    ],
    examples: {
      name: "PixelQuest Studio",
      idea: "Videojuego indie roguelite en Godot/Steam con sesiones de 15 minutos y mecánicas cooperativas.",
      market: "Jugadores de Steam y comunidades indie en español e inglés",
    },
    buildModules: ({ name, targetMarket, intakeAnswers }) => {
      const platform = pick(intakeAnswers, "platform", "iOS/Android o Steam");
      const genre = pick(intakeAnswers, "genre", "Core Loop interactivo");
      const monetization = pick(intakeAnswers, "monetization", "pago único o freemium");
      return [
        {
          orderIndex: 1,
          title: "1. Concepto, Core Loop y Vertical Slice",
          objective: `Validar que la mecánica central de ${name} (${genre}) resulte atractiva e intuitiva para "${targetMarket}".`,
          estimatedHours: 6,
          deliverablePrompt: "Presentá un GDD de 1 página (o flujo principal de la app) y un video de 60 segundos del prototipo jugable.",
          steps: [
            "Redactar el bucle principal (acción → recompensa → progreso) en menos de 5 líneas.",
            "Analizar 5 títulos/apps referentes en " + platform + " (reseñas positivas y quejas recurrentes).",
            "Construir un prototipo gris/básico jugable antes de invertir en arte final.",
          ],
        },
        {
          orderIndex: 2,
          title: "2. Playtest Cerrado y Retención Temprana",
          objective: "Observar sesiones reales de los primeros 5 minutos para detectar dónde abandonan o se confunden.",
          estimatedHours: 5,
          deliverablePrompt: "Subí notas de al menos 5 pruebas reales, puntos de fricción en el onboarding y ajustes aplicados.",
          steps: [
            "Definir 3 tareas concretas sin explicar verbalmente cómo usar la interfaz.",
            "Grabar o anotar cada bloqueo, error o momento de mayor entusiasmo.",
            "Simplificar tutoriales/controles hasta lograr una primera victoria en menos de 2 minutos.",
          ],
        },
        {
          orderIndex: 3,
          title: "3. Identidad Visual, Audio y Pulido (Game Feel / UX)",
          objective: "Construir una presentación coherente que destaque en capturas de tienda y clips cortos.",
          estimatedHours: 8,
          deliverablePrompt: "Compartí paleta visual, 4 capturas representativas y feedback sonoro/háptico implementado.",
          steps: [
            "Estandarizar estilo gráfico, tipografía legible en pantalla pequeña y contraste accesible.",
            "Agregar feedback inmediato en cada interacción (animación, sonido o micro-vibración).",
            "Optimizar tamaño de build, tiempos de carga y rendimiento en dispositivos gama media.",
          ],
        },
        {
          orderIndex: 4,
          title: "4. Telemetría, Crash Reporting y Estabilidad",
          objective: "Medir retención D1/D7, embudo de onboarding y fallos críticos desde el primer día.",
          estimatedHours: 4,
          deliverablePrompt: "Documentá los eventos clave instrumentados y tu checklist de pruebas en dispositivos reales.",
          steps: [
            "Integrar analítica de eventos (primer inicio, fin de tutorial, conversión, cierre).",
            "Configurar reporte automático de errores y crashes antes del lanzamiento abierto.",
            "Ejecutar pruebas de estrés de red/batería/almacenamiento offline.",
          ],
        },
        {
          orderIndex: 5,
          title: "5. Página de Tienda (ASO / Steam) y Comunidad",
          objective: `Optimizar la ficha en ${platform} para convertir visitas en descargas o wishlists.`,
          estimatedHours: 5,
          deliverablePrompt: "Adjuntá título, ícono/capsule art, descripción corta, trailer de 30–60 s y plan de devlogs.",
          steps: [
            "Diseñar un trailer directo al grano mostrando el gancho en los primeros 3 segundos.",
            "Investigar palabras clave y etiquetas de nicho usadas por tu audiencia.",
            "Publicar avances semanales en Discord, TikTok, YouTube Shorts o Reddit del género.",
          ],
        },
        {
          orderIndex: 6,
          title: "6. Beta Abierta / Soft Launch y Monetización",
          objective: `Probar ${monetization} con usuarios reales y equilibrar valor percibido sin fricción abusiva.`,
          estimatedHours: 6,
          deliverablePrompt: "Registrá métricas de retención, valoraciones de tienda y conversión del soft launch.",
          steps: [
            "Activar pasarela oficial de pagos/IAP o versión demo gratuita con llamado claro a la completa.",
            "Validar precios por región y revisar políticas de tienda (Apple/Google/Steam).",
            "Responder reseñas iniciales y publicar un parche rápido resolviendo los top 3 reportes.",
          ],
        },
        {
          orderIndex: 7,
          title: "7. Lanzamiento, Live-Ops y Actualizaciones",
          objective: "Sostener la curva de usuarios activos mediante eventos, parches y escucha comunitaria.",
          estimatedHours: 5,
          deliverablePrompt: "Definí el roadmap de 90 días post-lanzamiento y métricas objetivo para el siguiente ciclo.",
          steps: [
            "Preparar notas de parche claras y un canal directo para sugerencias y bugs.",
            "Planificar 1 actualización de contenido o mejora de calidad de vida cada 3–4 semanas.",
            "Evaluar LTV/retención antes de invertir en campañas de adquisición pagas.",
          ],
        },
      ];
    },
    buildScenarios: ({ name, targetMarket, weeklyHours, intakeAnswers }) => {
      const safeHours = Math.max(4, weeklyHours);
      const platform = pick(intakeAnswers, "platform", "tienda digital");
      return [
        {
          id: "bootstrap_zero",
          name: "Ruta Bootstrap $0",
          initialBudget: "$0 USD",
          timeToValidate: "3 semanas",
          timeToMonetize: "8 a 14 semanas",
          weeklyHoursNeeded: `${safeHours} h/semana`,
          riskLevel: "Bajo",
          summary: `Prototipo jugable y demo pública de ${name} usando motores gratuitos y devlogs orgánicos.`,
          keyMoves: [
            "Publicar vertical slice en itch.io / TestFlight / beta cerrada sin costo de ads.",
            "Compartir clips cortos semanales para construir wishlists/espera orgánica.",
            "Iterar balance y UX con feedback real de Discord y playtesters.",
          ],
          firstRevenueChannel: `Descargas orgánicas / Early Access en ${platform}.`,
        },
        {
          id: "low_capital",
          name: "Ruta Capital Bajo",
          initialBudget: "$150 – $500 USD",
          timeToValidate: "2 semanas",
          timeToMonetize: "6 a 10 semanas",
          weeklyHoursNeeded: `${Math.max(8, safeHours)} h/semana`,
          riskLevel: "Moderado",
          summary: "Cubre licencias de publicación (Steam/Apple/Google), assets clave y testeo visual de tienda.",
          keyMoves: [
            "Publicar ficha profesional en App Store / Play Store / Steam.",
            "Invertir en arte de portada/ícono profesional para mejorar CTR de tienda.",
            "Colaborar con micro-creadores del nicho para primeras reseñas reales.",
          ],
          firstRevenueChannel: "Ventas/IAP en tienda + comunidad inicial de creadores.",
        },
        {
          id: "accelerated",
          name: "Ruta Acelerada",
          initialBudget: "$1,500+ USD",
          timeToValidate: "1 a 2 semanas",
          timeToMonetize: "4 a 8 semanas",
          weeklyHoursNeeded: `${Math.max(12, safeHours)} h/semana`,
          riskLevel: "Medio-Alto",
          summary: `Localización, trailer profesional y adquisición medida enfocada en "${targetMarket}".`,
          keyMoves: [
            "Localizar a español, inglés y portugués antes del lanzamiento.",
            "Producir trailer y creativos A/B para testear CPI y wishlists.",
            "Evaluar publishers, grants o festivales internacionales del sector.",
          ],
          firstRevenueChannel: "Lanzamiento multi-región + campañas de adquisición optimizadas por ROAS.",
        },
      ];
    },
    buildCanvas: ({ name, ideaSummary, targetMarket, founderSkills, intakeAnswers }) => ({
      problem: `Necesidad de entretenimiento o utilidad móvil en "${targetMarket}": ${ideaSummary.slice(0, 130)}`,
      solution: `${name}: ${pick(intakeAnswers, "genre", "experiencia interactiva")} para ${pick(intakeAnswers, "platform", "móvil/PC")}.`,
      uniqueValueProp: `Core loop claro, sesiones gratificantes y presentación cuidada para ${targetMarket}.`,
      customerSegments: targetMarket,
      channels: "ASO/SEO de tienda, devlogs cortos (TikTok/Shorts), Discord y creadores de nicho.",
      revenueStreams: pick(intakeAnswers, "monetization", "Pago único, freemium o suscripción."),
      costStructure: "Motor/licencias de tienda, assets puntuales, servidor/backend mínimo y QA.",
      keyMetrics: "Wishlists/descargas, Retención D1/D7, duración de sesión, rating y conversión.",
      unfairAdvantage: founderSkills
        ? `Capacidad técnica/creativa propia (${founderSkills.slice(0, 90)}).`
        : "Iteración ágil basada en playtests y comunidad cercana.",
    }),
    evolutionObjective: "Optimizar retención D7, estabilidad técnica y valoraciones en tienda en cada ciclo de parche.",
    evolutionDeliverablePrompt: "Subí métricas de retención/rating, principales reportes de jugadores y notas del nuevo parche.",
    buildEvolutionSteps: (cycle) => [
      `Analizar drop-offs del embudo y crashes en la versión actual (Ciclo #${cycle}).`,
      "Publicar mejora de balance, UX o contenido basada en reseñas reales.",
      "Medir impacto en retención D7 y compartir el changelog con la comunidad.",
    ],
  },

  marketplace_platform: {
    id: "marketplace_platform",
    label: "Marketplace / Plataforma",
    shortLabel: "Marketplace",
    description: "Plataformas de doble punta que conectan oferta y demanda: reservas, clasificados, alquileres o servicios B2B/B2C.",
    iconName: "store",
    accentClass: "border-amber-500/35 bg-amber-500/10 text-amber-400",
    keywords: [
      "marketplace",
      "plataforma",
      "intermediacion",
      "intermediación",
      "reservas",
      "alquiler",
      "compradores",
      "vendedores",
      "proveedores",
      "directorio",
      "clasificados",
      "bolsa de trabajo",
      "job board",
      "booking",
      "airbnb",
      "uber",
    ],
    intakeFields: [
      {
        key: "sides",
        label: "Oferta y demanda que conectás",
        placeholder: "Ej: Técnicos certificados y hogares",
        options: ["Profesionales y clientes", "Dueños de bienes y arrendatarios", "Proveedores B2B y empresas", "Tiendas locales y compradores", "Talento y reclutadores"],
      },
      {
        key: "monetization",
        label: "Modelo de comisión / ingresos",
        placeholder: "Ej: Comisión del 10% por reserva",
        options: ["Comisión por transacción (%)", "Suscripción para oferta", "Pago por lead verificado", "Destacados / publicidad interna", "Modelo híbrido"],
      },
      {
        key: "geography",
        label: "Alcance inicial (evitar diluir liquidez)",
        placeholder: "Ej: 1 ciudad / barrio / nicho puntual",
        options: ["Un barrio o ciudad específica", "Un país", "Regional LATAM", "Digital global por nicho vertical"],
      },
    ],
    canvasLabels: {
      problem: "Fricción de Confianza o Descubrimiento entre Partes",
      solution: "Flujo de Match, Reserva y Pago Seguro",
      uniqueValueProp: "Liquidez Local / Nicho y Garantía de Confianza",
      customerSegments: "Doble Punta: Oferta (Proveedores) y Demanda (Compradores)",
      channels: "Adquisición Hiperlocal, SEO Vertical y Referidos",
      unfairAdvantage: "Efecto de Red Local y Reputación Verificada",
      keyMetrics: "Oferta Activa, GMV, Take Rate, Tasa de Match y Repetición",
      costStructure: "Pagos/Escrow, Soporte de Disputas y Verificación",
      revenueStreams: "Comisión (% GMV), Suscripción Pro o Leads",
    },
    defaultMetrics: [
      { key: "active_suppliers", label: "Oferta / Proveedores activos", unit: "cuentas" },
      { key: "active_buyers", label: "Demanda / Compradores", unit: "usuarios" },
      { key: "monthly_gmv_usd", label: "GMV mensual transaccionado", unit: "USD/mes" },
      { key: "take_rate_pct", label: "Take rate efectivo", unit: "%" },
      { key: "match_rate_pct", label: "Tasa de match / cierre", unit: "%" },
    ],
    examples: {
      name: "TurnoLocal",
      idea: "Marketplace que conecta canchas deportivas y jugadores en Montevideo con reserva y seña online.",
      market: "Clubes deportivos y grupos de jugadores amateurs locales",
    },
    buildModules: ({ name, targetMarket, intakeAnswers }) => {
      const sides = pick(intakeAnswers, "sides", "oferta y demanda");
      const geo = pick(intakeAnswers, "geography", "un nicho o ciudad acotada");
      const monetization = pick(intakeAnswers, "monetization", "comisión por transacción");
      return [
        {
          orderIndex: 1,
          title: "1. Estrategia de Liquidez Inicial (Problema del Huevo y la Gallina)",
          objective: `Definir cómo poblar primero la oferta de ${name} (${sides}) en ${geo} antes de abrir el tráfico.`,
          estimatedHours: 5,
          deliverablePrompt: "Compartí tu táctica para conseguir los primeros 15 proveedores reales y el criterio de calidad mínimo.",
          steps: [
            "Acotar el alcance geográfico o vertical al máximo para lograr matches reales rápido.",
            "Decidir qué lado es más difícil de captar (generalmente la oferta curada) y priorizarlo.",
            "Diseñar un beneficio de fundador (0% comisión inicial o perfil destacado) para primeros adherentes.",
          ],
        },
        {
          orderIndex: 2,
          title: "2. Operación Concierge (Matches Manuales Validados)",
          objective: "Cerrar las primeras 5 transacciones de forma asistida antes de automatizar todo el sistema.",
          estimatedHours: 5,
          deliverablePrompt: "Documentá al menos 5 matches o solicitudes reales con precios, fricciones y tiempo de respuesta.",
          steps: [
            "Conectar oferta y demanda vía catálogo simple + WhatsApp/formulario.",
            "Registrar exactamente qué preguntas hacen ambas partes antes de aceptar.",
            "Detectar cuándo intentan saltar la plataforma (desintermediación) y por qué.",
          ],
        },
        {
          orderIndex: 3,
          title: "3. Catálogo, Búsqueda y Fichas de Alta Confianza",
          objective: "Estandarizar perfiles/publicaciones con precio claro, disponibilidad y reseñas verificables.",
          estimatedHours: 6,
          deliverablePrompt: "Mostrá los campos obligatorios de cada publicación y el filtro de búsqueda principal.",
          steps: [
            "Definir datos mínimos que eliminan idas y vueltas (precio, ubicación, tiempos, fotos reales).",
            "Implementar verificación básica de identidad o reputación para reducir fraude.",
            "Asegurar carga rápida móvil y contacto/reserva en máximo 3 pasos.",
          ],
        },
        {
          orderIndex: 4,
          title: "4. Flujo de Pago, Políticas y Prevención de Disputas",
          objective: `Establecer reglas claras de ${monetization}, cancelación, reembolsos y soporte.`,
          estimatedHours: 5,
          deliverablePrompt: "Publicá tu política de cancelación/garantía y el flujo exacto de cobro y liquidación.",
          steps: [
            "Definir comisiones transparentes y calendario de liquidación al proveedor.",
            "Documentar qué ocurre ante cancelaciones tardías, no-shows o reclamos.",
            "Automatizar comprobantes y notificaciones para ambas partes.",
          ],
        },
        {
          orderIndex: 5,
          title: "5. Adquisición de Demanda e Indexación Vertical",
          objective: `Atraer compradores de "${targetMarket}" con bajo costo usando SEO local/vertical y alianzas.`,
          estimatedHours: 5,
          deliverablePrompt: "Registrá las páginas/consultas de búsqueda priorizadas y la conversión hacia solicitud o reserva.",
          steps: [
            "Crear páginas de categoría/zona bien estructuradas para búsquedas de alta intención.",
            "Usar la red de los propios proveedores (enlaces en bio/WhatsApp) para traer demanda sin costo.",
            "Medir el costo de adquisición y el tiempo entre visita y primera transacción.",
          ],
        },
        {
          orderIndex: 6,
          title: "6. Retención y Freno a la Desintermediación",
          objective: "Hacer que sea más conveniente y seguro seguir operando dentro de la plataforma.",
          estimatedHours: 4,
          deliverablePrompt: "Listá al menos 3 incentivos de permanencia (facturación, agenda, seguro, historial de reseñas).",
          steps: [
            "Ofrecer herramientas gratuitas para el proveedor (agenda, cobros, reportes).",
            "Acumular puntaje/reputación visible que premie las transacciones completadas adentro.",
            "Medir qué porcentaje de compradores vuelve a transaccionar en 60 días.",
          ],
        },
        {
          orderIndex: 7,
          title: "7. Expansión de Liquidez a Nueva Zona o Categoría",
          objective: "Replicar el playbook validado recién cuando la primera vertical alcance repetición sana.",
          estimatedHours: 5,
          deliverablePrompt: "Presentá métricas de GMV, take rate, match rate y criterio go/no-go para abrir el segundo nicho.",
          steps: [
            "Auditar oferta muerta (proveedores sin respuesta) y depurar el catálogo.",
            "Documentar el proceso reproducible de apertura de una nueva ciudad o categoría.",
            "Proyectar costos de soporte y liquidez mínima para la expansión.",
          ],
        },
      ];
    },
    buildScenarios: ({ name, targetMarket, weeklyHours }) => {
      const safeHours = Math.max(4, weeklyHours);
      return [
        {
          id: "bootstrap_zero",
          name: "Ruta Bootstrap $0",
          initialBudget: "$0 USD",
          timeToValidate: "2 semanas",
          timeToMonetize: "4 a 8 semanas",
          weeklyHoursNeeded: `${safeHours} h/semana`,
          riskLevel: "Bajo",
          summary: `Catálogo acotado y validación concierge de ${name} en un único micro-mercado.`,
          keyMoves: [
            "Sumar manualmente 10–15 proveedores clave con 0% comisión inicial.",
            "Coordinar los primeros matches asistidos para verificar disposición de pago.",
            "Construir confianza con reseñas verificadas y reglas claras.",
          ],
          firstRevenueChannel: "Comisión o fee por reserva en los primeros matches exitosos.",
        },
        {
          id: "low_capital",
          name: "Ruta Capital Bajo",
          initialBudget: "$200 – $600 USD",
          timeToValidate: "2 semanas",
          timeToMonetize: "4 a 6 semanas",
          weeklyHoursNeeded: `${Math.max(8, safeHours)} h/semana`,
          riskLevel: "Moderado",
          summary: "Pasarela de pagos integrada, dominio propio y pruebas hiperlocales de demanda.",
          keyMoves: [
            "Integrar cobro online con liquidación clara y notificaciones automáticas.",
            "Impulsar SEO vertical y pequeños test de ads por ciudad/nicho.",
            "Lanzar programa de referidos doble (bono para ambas puntas).",
          ],
          firstRevenueChannel: "Take rate automático + plan destacado para proveedores activos.",
        },
        {
          id: "accelerated",
          name: "Ruta Acelerada",
          initialBudget: "$2,000+ USD",
          timeToValidate: "1 semana",
          timeToMonetize: "3 a 6 semanas",
          weeklyHoursNeeded: `${Math.max(12, safeHours)} h/semana`,
          riskLevel: "Medio-Alto",
          summary: `Expansión coordinada multi-zona y alianzas de volumen para "${targetMarket}".`,
          keyMoves: [
            "Cerrar socios ancla que aporten oferta masiva desde el día 1.",
            "Automatizar verificación KYC/antifraude y soporte de disputas.",
            "Medir unit economics (CAC de oferta + CAC de demanda vs LTV).",
          ],
          firstRevenueChannel: "GMV recurrente + suscripciones B2B de proveedores.",
        },
      ];
    },
    buildCanvas: ({ name, ideaSummary, targetMarket, founderSkills, intakeAnswers }) => ({
      problem: `Dificultad para encontrar, comparar y transaccionar con confianza en "${targetMarket}": ${ideaSummary.slice(0, 110)}`,
      solution: `${name}: plataforma que conecta ${pick(intakeAnswers, "sides", "oferta y demanda")} con proceso transparente.`,
      uniqueValueProp: `Liquidez enfocada en ${pick(intakeAnswers, "geography", "un nicho claro")} con reputación verificada y pago simple.`,
      customerSegments: targetMarket,
      channels: "Alianzas con oferta ancla, SEO hiperlocal/vertical y referidos de doble punta.",
      revenueStreams: pick(intakeAnswers, "monetization", "Comisión por transacción y planes Pro."),
      costStructure: "Procesamiento de pagos, verificación/soporte, infraestructura y adquisición local.",
      keyMetrics: "Proveedores activos, GMV mensual, Take Rate, tasa de match y recompra.",
      unfairAdvantage: founderSkills
        ? `Dominio operativo o técnico (${founderSkills.slice(0, 90)}).`
        : "Densidad local de oferta y experiencia de confianza difícil de replicar.",
    }),
    evolutionObjective: "Aumentar la tasa de match, liquidez por categoría y retención dentro de la plataforma.",
    evolutionDeliverablePrompt: "Subí GMV, ratio oferta/demanda, tasa de desintermediación estimada y mejoras del ciclo.",
    buildEvolutionSteps: (cycle) => [
      `Auditar zonas o categorías con demanda sin oferta suficiente (Ciclo #${cycle}).`,
      "Reducir un paso de fricción en el flujo de reserva/pago o verificación.",
      "Medir recompra a 60 días y ajustar incentivos de permanencia.",
    ],
  },

  hardware_industrial: {
    id: "hardware_industrial",
    label: "Hardware, IoT & Manufactura",
    shortLabel: "Hardware / IoT",
    description: "Dispositivos físicos, electrónica, IoT, robótica, impresión 3D, prototipos y productos industriales.",
    iconName: "cpu",
    accentClass: "border-cyan-500/35 bg-cyan-500/10 text-cyan-400",
    keywords: [
      "hardware",
      "iot",
      "arduino",
      "esp32",
      "robotica",
      "robótica",
      "impresion 3d",
      "impresión 3d",
      "manufactura",
      "dispositivo",
      "sensor",
      "electronica",
      "electrónica",
      "pcb",
      "industrial",
      "fabrica",
      "fábrica",
      "domotica",
      "domótica",
      "dron",
      "energia",
      "energía",
    ],
    intakeFields: [
      {
        key: "stage",
        label: "Estado actual del prototipo",
        placeholder: "Ej: Concepto CAD / Prototipo breadboard / Lote piloto",
        options: ["Idea / diseño CAD", "Prototipo funcional (breadboard/3D)", "PCB / MVP pre-serie", "Lote piloto ya fabricado"],
      },
      {
        key: "bom",
        label: "Costo estimado de materiales (BOM) vs precio meta",
        placeholder: "Ej: BOM $25 USD → Venta $95 USD",
        options: ["< $30 USD BOM (consumo)", "$30–$150 USD BOM (prosumer)", "$150–$600 USD BOM (comercial)", "> $600 USD BOM (industrial/B2B)"],
      },
      {
        key: "distribution",
        label: "Canal de venta o fabricación inicial",
        placeholder: "Ej: Preventa directa, crowdfunding, B2B",
        options: ["Preventa / lista de espera directa", "Crowdfunding (Kickstarter/Ideame)", "Venta B2B / pilotos industriales", "Impresión 3D / fabricación bajo demanda"],
      },
    ],
    canvasLabels: {
      problem: "Problema Físico / Ineficiencia Operativa",
      solution: "Dispositivo / Arquitectura Hardware + Firmware",
      uniqueValueProp: "Desempeño, Costo o Integración Superior",
      customerSegments: "Usuarios Finales o Empresas Compradoras",
      channels: "Demos Físicas, Preventa, B2B y Distribuidores",
      unfairAdvantage: "Ingeniería, Cadena de Proveedores o Diseño Industrial",
      keyMetrics: "Prototipos Validados, BOM Unitario, Margen Bruto, Preventas",
      costStructure: "BOM, Moldes/PCB, Certificaciones, Logística y Garantía",
      revenueStreams: "Venta de Unidad, Kit o Suscripción de Software/IoT",
    },
    defaultMetrics: [
      { key: "prototypes_validated", label: "Prototipos probados en campo", unit: "uds" },
      { key: "bom_unit_usd", label: "Costo BOM unitario", unit: "USD" },
      { key: "preorders_lois", label: "Preventas / Cartas intención", unit: "pedidos" },
      { key: "gross_margin_pct", label: "Margen bruto proyectado", unit: "%" },
      { key: "units_shipped", label: "Unidades entregadas", unit: "uds" },
    ],
    examples: {
      name: "AgroSense Node",
      idea: "Sensor IoT solar de humedad y pH de suelo con alertas en tiempo real para pequeños productores.",
      market: "Viveros, huertas comerciales y fincas agrícolas en LATAM",
    },
    buildModules: ({ name, targetMarket, intakeAnswers }) => {
      const stage = pick(intakeAnswers, "stage", "diseño/prototipo inicial");
      const bom = pick(intakeAnswers, "bom", "margen objetivo >= 50%");
      const distribution = pick(intakeAnswers, "distribution", "preventa directa o piloto B2B");
      return [
        {
          orderIndex: 1,
          title: "1. Especificaciones Técnicas, Riesgos y Costo BOM",
          objective: `Traducir la necesidad de "${targetMarket}" en requisitos medibles para ${name} partiendo de: ${stage}.`,
          estimatedHours: 6,
          deliverablePrompt: "Subí la tabla de lista de materiales (BOM), proveedores tentativos y cálculo de margen bruto.",
          steps: [
            "Listar componentes críticos, consumo energético, encapsulado y tiempos de entrega (lead times).",
            `Estimar costo total puesto en mano (${bom}) incluyendo ensamblaje, empaque y merma del 10%.`,
            "Identificar piezas con riesgo de desabastecimiento y definir un reemplazo alternativo.",
          ],
        },
        {
          orderIndex: 2,
          title: "2. Prototipo Rápido Funcional y Prueba de Concepto",
          objective: "Demostrar que la función clave resuelve el problema real antes de fabricar moldes o series largas.",
          estimatedHours: 8,
          deliverablePrompt: "Registrá fotos/video del prototipo operando y resultados de las pruebas técnicas base.",
          steps: [
            "Validar con impresión 3D, dev-kits o ensamblaje manual en vez de matricería costosa.",
            "Medir desempeño en condiciones reales (temperatura, batería, conectividad, desgaste).",
            "Corregir fallas mecánicas o de firmware detectadas en banco de pruebas.",
          ],
        },
        {
          orderIndex: 3,
          title: "3. Validación en Campo con Usuarios Piloto",
          objective: "Probar el prototipo en el entorno real de uso para evitar sorpresas antes del lote piloto.",
          estimatedHours: 5,
          deliverablePrompt: "Compartí feedback de al menos 3 pruebas en campo, incidencias y mejoras obligatorias.",
          steps: [
            "Entregar o demostrar el prototipo a 3 usuarios/empresas del segmento objetivo.",
            "Registrar facilidad de instalación, mantenimiento y dudas operativas.",
            "Confirmar por escrito si pagarían el precio objetivo (preventa o carta de intención).",
          ],
        },
        {
          orderIndex: 4,
          title: "4. Diseño para Manufactura (DFM) y Proveedores",
          objective: "Preparar archivos listos para producción repetible reduciendo tiempos y errores de armado.",
          estimatedHours: 6,
          deliverablePrompt: "Documentá archivos CAD/Gerber, tolerancias y cotizaciones comparadas de al menos 2 proveedores.",
          steps: [
            "Simplificar tornillería, conectores y pasos de ensamblaje manual.",
            "Cotizar lote piloto pequeño (10–50 uds) comparando fabricación local vs importación.",
            "Definir un procedimiento de control de calidad (QA) de 5 minutos por unidad.",
          ],
        },
        {
          orderIndex: 5,
          title: "5. Normativa, Seguridad, Empaque y Garantía",
          objective: "Evaluar certificaciones eléctricas/radio (FCC, CE, Ursec u homólogas) y soporte post-venta.",
          estimatedHours: 4,
          deliverablePrompt: "Presentá checklist de cumplimiento aplicable, diseño de empaque protector y política de garantía.",
          steps: [
            "Verificar qué regulaciones aplican al tipo de energía, radiofrecuencia o contacto alimentario.",
            "Diseñar empaque resistente a envíos con guía rápida de inicio claro.",
            "Presupuestar repuestos/RMA (3–5% de unidades) dentro del margen.",
          ],
        },
        {
          orderIndex: 6,
          title: "6. Preventa, Financiación de Lote y Logística",
          objective: `Financiar el primer lote reduciendo inventario ocioso mediante ${distribution}.`,
          estimatedHours: 5,
          deliverablePrompt: "Registrá preventas/LOIs conseguidas, cronograma de fabricación y costos de envío verificados.",
          steps: [
            "Abrir campaña de preventa o piloto pago con fecha de entrega realista (+buffer de 30%).",
            "Comunicar avances de taller/fábrica con fotos y pruebas reales.",
            "Validar aduanas, fletes y tiempos de última milla.",
          ],
        },
        {
          orderIndex: 7,
          title: "7. Entrega de Serie Piloto y Soporte Técnico",
          objective: "Entregar las primeras unidades con baja tasa de fallas y documentar aprendizajes para escalar.",
          estimatedHours: 5,
          deliverablePrompt: "Subí reporte de unidades enviadas, tasa de fallas/RMA y ajustes para la revisión v2.",
          steps: [
            "Serializar cada unidad para rastrear lotes de componentes.",
            "Publicar guía de troubleshooting y soporte rápido en línea.",
            "Recalcular BOM real vs estimado antes de encargar un lote mayor.",
          ],
        },
      ];
    },
    buildScenarios: ({ name, targetMarket, weeklyHours }) => {
      const safeHours = Math.max(4, weeklyHours);
      return [
        {
          id: "bootstrap_zero",
          name: "Ruta Bootstrap $0",
          initialBudget: "$0 – $150 USD",
          timeToValidate: "3 semanas",
          timeToMonetize: "8 a 14 semanas",
          weeklyHoursNeeded: `${safeHours} h/semana`,
          riskLevel: "Bajo",
          summary: `Prototipo artesanal/3D y preventa de ${name} para financiar la primera serie sin deuda.`,
          keyMoves: [
            "Validar concepto con dev-kits/impresión 3D y demo en video.",
            "Conseguir 3–5 cartas de intención o reservas reembolsables.",
            "Usar fabricación bajo demanda en lotes micro.",
          ],
          firstRevenueChannel: "Preventa directa o piloto B2B pagado.",
        },
        {
          id: "low_capital",
          name: "Ruta Capital Bajo",
          initialBudget: "$500 – $2,000 USD",
          timeToValidate: "3 semanas",
          timeToMonetize: "6 a 12 semanas",
          weeklyHoursNeeded: `${Math.max(8, safeHours)} h/semana`,
          riskLevel: "Moderado",
          summary: "Primera tirada de PCBs/piezas de pre-serie y pruebas de campo con empaque básico.",
          keyMoves: [
            "Encargar lote piloto de 10–30 unidades con proveedores evaluados.",
            "Documentar manual de uso y control de calidad unitario.",
            "Recopilar casos de éxito verificables para ampliar pedidos.",
          ],
          firstRevenueChannel: "Venta directa de lote piloto + servicio opcional de soporte/app.",
        },
        {
          id: "accelerated",
          name: "Ruta Acelerada",
          initialBudget: "$5,000+ USD",
          timeToValidate: "2 semanas",
          timeToMonetize: "8 a 16 semanas",
          weeklyHoursNeeded: `${Math.max(12, safeHours)} h/semana`,
          riskLevel: "Medio-Alto",
          summary: `Ingeniería DFM, certificaciones y campaña de escala industrial para "${targetMarket}".`,
          keyMoves: [
            "Cerrar certificación técnica y optimizar BOM por volumen.",
            "Lanzar crowdfunding o acuerdos con distribuidores regionales.",
            "Combinar venta de equipo con suscripción de software/mantenimiento.",
          ],
          firstRevenueChannel: "Crowdfunding o contratos de distribución B2B.",
        },
      ];
    },
    buildCanvas: ({ name, ideaSummary, targetMarket, founderSkills, intakeAnswers }) => ({
      problem: `Falla física o costo operativo en "${targetMarket}": ${ideaSummary.slice(0, 120)}`,
      solution: `${name}: dispositivo físico en etapa ${pick(intakeAnswers, "stage", "prototipo funcional")}.`,
      uniqueValueProp: "Confiabilidad en campo, integración simple y mejor relación costo/desempeño.",
      customerSegments: targetMarket,
      channels: "Demos técnicas, preventas directas, ferias/comunidades maker y venta consultiva B2B.",
      revenueStreams: "Venta de hardware (meta margen >= 50%) + opcional suscripción software/soporte.",
      costStructure: "BOM, ensamblaje, certificaciones, empaque, logística y margen para garantías.",
      keyMetrics: "Prototipos validados, BOM unitario, preventas/LOIs, margen bruto y tasa RMA.",
      unfairAdvantage: founderSkills
        ? `Ingeniería y ejecución técnica (${founderSkills.slice(0, 90)}).`
        : "Conocimiento directo del caso de uso y diseño iterativo con bajo desperdicio.",
    }),
    evolutionObjective: "Reducir costo BOM, mejorar tasa de confiabilidad en campo y perfeccionar la versión v2.",
    evolutionDeliverablePrompt: "Subí métricas de campo, incidencias/RMA detectadas y cambios de diseño DFM.",
    buildEvolutionSteps: (cycle) => [
      `Revisar fallos de campo, soporte y comentarios de instalación (Ciclo #${cycle}).`,
      "Optimizar 1 componente o paso de armado para reducir costo o tiempo de ensamble.",
      "Documentar resultados en el nuevo lote y actualizar el firmware/manual.",
    ],
  },

  health_wellness: {
    id: "health_wellness",
    label: "Salud, Bienestar & Deporte",
    shortLabel: "Salud / Wellness",
    description: "Nutrición, entrenamiento, fitness, salud mental, clínicas, terapia, coaching deportivo o bienestar integral.",
    iconName: "heart",
    accentClass: "border-rose-400/35 bg-rose-500/10 text-rose-300",
    keywords: [
      "salud",
      "bienestar",
      "wellness",
      "fitness",
      "gimnasio",
      "gym",
      "entrenador",
      "personal trainer",
      "nutricion",
      "nutrición",
      "dieta",
      "psicologia",
      "psicología",
      "terapia",
      "clinica",
      "clínica",
      "odontologia",
      "odontología",
      "fisioterapia",
      "yoga",
      "pilates",
      "deporte",
      "running",
      "coaching de salud",
    ],
    intakeFields: [
      {
        key: "specialty",
        label: "Especialidad principal",
        placeholder: "Ej: Entrenamiento de fuerza / Nutrición / Psicología",
        options: ["Fitness / Entrenamiento", "Nutrición / Alimentación", "Salud mental / Coaching", "Clínica / Fisioterapia", "Yoga / Movilidad / Deporte"],
      },
      {
        key: "format",
        label: "Modalidad de atención",
        placeholder: "Ej: Online 1:1, presencial, híbrido, app",
        options: ["Online 1:1 (videollamada + seguimiento)", "Presencial en consultorio/estudio", "Híbrido (presencial + plan app)", "Programas grupales / clases", "Contenido + plan digital"],
      },
      {
        key: "compliance",
        label: "Acreditación / alcance ético",
        placeholder: "Ej: Título habilitante, matrícula o disclaimer bienestar",
        options: ["Profesional habilitado/matriculado", "Certificación deportiva / coaching", "Equipo multidisciplinario", "Enfoque educativo no clínico"],
      },
    ],
    canvasLabels: {
      problem: "Meta de Salud, Hábito o Dolencia del Paciente/Alumno",
      solution: "Protocolo, Plan o Acompañamiento Personalizado",
      uniqueValueProp: "Enfoque Basado en Evidencia y Adherencia Real",
      customerSegments: "Pacientes / Alumnos / Deportistas Objetivo",
      channels: "Contenido Educativo, Derivaciones, Google Maps e Instagram",
      unfairAdvantage: "Resultados Documentados, Empatía y Seguimiento Cercano",
      keyMetrics: "Pacientes/Alumnos Activos, Adherencia (%), Renovación y Sesiones",
      costStructure: "Plataforma de Agenda, Espacio/Equipamiento y Seguros",
      revenueStreams: "Planes Mensuales, Sesiones 1:1, Paquetes o Grupos",
    },
    defaultMetrics: [
      { key: "active_clients", label: "Pacientes / Alumnos activos", unit: "personas" },
      { key: "adherence_pct", label: "Adherencia semanal al plan", unit: "%" },
      { key: "sessions_month", label: "Sesiones completadas/mes", unit: "sesiones" },
      { key: "renewal_pct", label: "Tasa de renovación", unit: "%" },
      { key: "monthly_revenue_usd", label: "Ingresos mensuales", unit: "USD/mes" },
    ],
    examples: {
      name: "FuerzaConsciente",
      idea: "Programa híbrido de entrenamiento de fuerza y hábitos para trabajadores de oficina con poco tiempo.",
      market: "Adultos de 25 a 45 años que trabajan frente a pantalla",
    },
    buildModules: ({ name, targetMarket, intakeAnswers }) => {
      const specialty = pick(intakeAnswers, "specialty", "salud y bienestar");
      const format = pick(intakeAnswers, "format", "seguimiento híbrido/online");
      const compliance = pick(intakeAnswers, "compliance", "alcance ético y profesional claro");
      return [
        {
          orderIndex: 1,
          title: "1. Enfoque, Especialidad y Alcance Ético",
          objective: `Definir a quién ayuda exactamente ${name} (${specialty}) dentro de "${targetMarket}" respetando: ${compliance}.`,
          estimatedHours: 4,
          deliverablePrompt: "Subí tu ficha de enfoque, límites de práctica (cuándo derivar) y consentimiento informado base.",
          steps: [
            "Definir el perfil exacto de paciente/alumno, objetivo medible y contraindicaciones.",
            "Redactar disclaimer claro o datos de matrícula/certificación visible en todos los canales.",
            "Preparar formulario de evaluación inicial (anamnesis/hábitos/horarios).",
          ],
        },
        {
          orderIndex: 2,
          title: "2. Metodología, Programa Base y Material de Apoyo",
          objective: `Estructurar el servicio (${format}) para que genere resultados claros y sostenibles en 8–12 semanas.`,
          estimatedHours: 5,
          deliverablePrompt: "Compartí la estructura semanal de sesiones, guías prácticas y forma de medir progreso.",
          steps: [
            "Diseñar la sesión/evaluación inicial de diagnóstico.",
            "Estandarizar plantillas de plan (rutinas, pautas, ejercicios o seguimiento semanal).",
            "Incorporar un registro simple de progreso (check-in de energía, adherencia o hitos).",
          ],
        },
        {
          orderIndex: 3,
          title: "3. Agenda, Cobros y Experiencia de Bienvenida",
          objective: "Eliminar fricción administrativa para reservar, reprogramar y mantener continuidad.",
          estimatedHours: 4,
          deliverablePrompt: "Mostrá tu enlace de agenda, política de reprogramación y mensaje de bienvenida automatizado.",
          steps: [
            "Configurar calendario online con recordatorios automáticos 24 h antes.",
            "Definir política clara de cancelaciones y planes mensuales vs sesiones sueltas.",
            "Enviar kit de bienvenida explicando qué esperar la primera semana.",
          ],
        },
        {
          orderIndex: 4,
          title: "4. Grupo Piloto y Seguimiento de Adherencia",
          objective: "Acompañar a tus primeros 5 pacientes/alumnos midiendo cumplimiento y evolución real.",
          estimatedHours: 6,
          deliverablePrompt: "Registrá métricas de asistencia/adherencia semanal y aprendizajes sin exponer datos privados.",
          steps: [
            "Lanzar plazas piloto con seguimiento cercano para pulir el método.",
            "Revisar cada semana qué obstáculos impiden cumplir el plan (tiempo, motivación, claridad).",
            "Ajustar carga y comunicación para maximizar adherencia antes de sumar más plazas.",
          ],
        },
        {
          orderIndex: 5,
          title: "5. Autoridad Educativa y Captación Orgánica",
          objective: `Generar confianza en "${targetMarket}" compartiendo información clara basada en evidencia.`,
          estimatedHours: 5,
          deliverablePrompt: "Publicá 4 piezas educativas breves y tu perfil profesional optimizado (Google Maps / IG / web).",
          steps: [
            "Responder en formato corto las 10 dudas o mitos más frecuentes del nicho.",
            "Optimizar ficha local (si es presencial) o landing de evaluación inicial (si es online).",
            "Establecer red de derivación cruzada con otros profesionales complementarios.",
          ],
        },
        {
          orderIndex: 6,
          title: "6. Testimonios Éticos y Tasa de Renovación",
          objective: "Consolidar prueba social genuina y transformar sesiones sueltas en continuidad trimestral.",
          estimatedHours: 4,
          deliverablePrompt: "Subí al menos 3 reseñas/testimonios autorizados y tu tasa de renovación mensual.",
          steps: [
            "Pedir reseña honesta o consentimiento de caso de progreso (anonimizado si aplica).",
            "Realizar revisión formal de hitos al día 30 y día 60 para reforzar logros visibles.",
            "Diseñar plan de mantenimiento para quienes cumplen su objetivo inicial.",
          ],
        },
        {
          orderIndex: 7,
          title: "7. Escala Sostenible (Grupos, Talleres o Digital)",
          objective: "Proteger la calidad de atención aumentando el impacto sin saturar tu agenda personal.",
          estimatedHours: 4,
          deliverablePrompt: "Presentá capacidad máxima 1:1, propuesta de formato grupal/taller y metas del próximo trimestre.",
          steps: [
            "Identificar qué explicaciones repetís siempre y convertirlas en videos/guías reutilizables.",
            "Probar 1 taller grupal o cohorte acotada.",
            "Revisar carga horaria, tarifas y lista de espera.",
          ],
        },
      ];
    },
    buildScenarios: ({ name, targetMarket, weeklyHours }) => {
      const safeHours = Math.max(4, weeklyHours);
      return [
        {
          id: "bootstrap_zero",
          name: "Ruta Bootstrap $0",
          initialBudget: "$0 USD",
          timeToValidate: "1 a 2 semanas",
          timeToMonetize: "2 a 4 semanas",
          weeklyHoursNeeded: `${safeHours} h/semana`,
          riskLevel: "Bajo",
          summary: `Inicio online/híbrido de ${name} con agenda simple, seguimiento 1:1 y red de conocidos.`,
          keyMoves: [
            "Abrir 3–5 plazas piloto con formulario de evaluación inicial.",
            "Compartir contenido educativo breve en un canal principal.",
            "Recoger testimonios reales y ajustar adherencia.",
          ],
          firstRevenueChannel: "Planes mensuales 1:1 o packs de sesiones.",
        },
        {
          id: "low_capital",
          name: "Ruta Capital Bajo",
          initialBudget: "$150 – $500 USD",
          timeToValidate: "1 a 2 semanas",
          timeToMonetize: "3 a 5 semanas",
          weeklyHoursNeeded: `${Math.max(8, safeHours)} h/semana`,
          riskLevel: "Moderado",
          summary: "Landing profesional, software de gestión/agenda, equipamiento básico o alquiler por horas.",
          keyMoves: [
            "Configurar reservas automáticas y recordatorios.",
            "Establecer alianzas con gimnasios, clubes o colegas para derivación.",
            "Probar difusión local geolocalizada.",
          ],
          firstRevenueChannel: "Suscripciones trimestrales + talleres grupales.",
        },
        {
          id: "accelerated",
          name: "Ruta Acelerada",
          initialBudget: "$1,500+ USD",
          timeToValidate: "1 semana",
          timeToMonetize: "4 a 6 semanas",
          weeklyHoursNeeded: `${Math.max(12, safeHours)} h/semana`,
          riskLevel: "Medio-Alto",
          summary: `Estudio/clínica propia o plataforma digital escalable para "${targetMarket}".`,
          keyMoves: [
            "Sumar profesionales asociados por comisión para ampliar agenda.",
            "Producir biblioteca de video/guías para programas asincrónicos.",
            "Medir LTV, adherencia y ocupación por franja.",
          ],
          firstRevenueChannel: "Membresías recurrentes + programas corporativos de bienestar.",
        },
      ];
    },
    buildCanvas: ({ name, ideaSummary, targetMarket, founderSkills, intakeAnswers }) => ({
      problem: `Dificultad para lograr resultados sostenibles en "${targetMarket}": ${ideaSummary.slice(0, 115)}`,
      solution: `${name}: acompañamiento en ${pick(intakeAnswers, "specialty", "bienestar")} (${pick(intakeAnswers, "format", "híbrido")}).`,
      uniqueValueProp: "Enfoque personalizado, realista y basado en evidencia para sostener hábitos a largo plazo.",
      customerSegments: targetMarket,
      channels: "Contenido educativo, Google Maps, derivaciones de colegas y boca a boca.",
      revenueStreams: "Planes mensuales 1:1, packs de sesiones y talleres/programas grupales.",
      costStructure: "Herramientas de agenda, equipamiento/espacio, seguros y formación continua.",
      keyMetrics: "Pacientes/alumnos activos, adherencia (%), sesiones/mes y tasa de renovación.",
      unfairAdvantage: founderSkills
        ? `Formación y experiencia práctica (${founderSkills.slice(0, 90)}).`
        : "Cercanía humana, seguimiento consistente y resultados verificables.",
    }),
    evolutionObjective: "Mejorar resultados y adherencia de pacientes/alumnos optimizando tu tiempo operativo.",
    evolutionDeliverablePrompt: "Subí métricas de adherencia/renovación y mejoras incorporadas al programa.",
    buildEvolutionSteps: (cycle) => [
      `Revisar porcentaje de abandono o baja asistencia del mes (Ciclo #${cycle}).`,
      "Actualizar una guía, rutina o dinámica de check-in.",
      "Documentar aprendizajes y nuevas derivaciones o reseñas.",
    ],
  },

  arts_events: {
    id: "arts_events",
    label: "Arte, Música & Eventos",
    shortLabel: "Arte / Eventos",
    description: "Producción musical, fotografía, cine, ilustración, festivales, teatro, editorial o eventos presenciales/híbridos.",
    iconName: "music",
    accentClass: "border-pink-500/35 bg-pink-500/10 text-pink-400",
    keywords: [
      "musica",
      "música",
      "artista",
      "banda",
      "disco",
      "album",
      "álbum",
      "concierto",
      "evento",
      "eventos",
      "festival",
      "fotografia",
      "fotografía",
      "cine",
      "cortometraje",
      "teatro",
      "ilustracion",
      "ilustración",
      "libro",
      "editorial",
      "feria",
      "fiesta",
      "dj",
      "arte",
    ],
    intakeFields: [
      {
        key: "discipline",
        label: "Disciplina o formato principal",
        placeholder: "Ej: Música, fotografía, ciclo de eventos, libro...",
        options: ["Música / sello / DJ", "Eventos / ciclos / festivales", "Fotografía / video / cine", "Ilustración / arte visual / diseño", "Literatura / editorial independiente"],
      },
      {
        key: "monetization",
        label: "Fuente principal de ingresos",
        placeholder: "Ej: Entradas, streaming, encargos, merch, sponsors",
        options: ["Venta de entradas / tickets", "Encargos / booking / shows", "Merch / obras / copias físicas", "Patrocinios / fondos culturales", "Licencias / streaming / regalías"],
      },
      {
        key: "milestone",
        label: "Próximo lanzamiento o fecha clave",
        placeholder: "Ej: Primer ciclo en 6 semanas / EP en 3 meses",
        options: ["Evento en las próximas 4–8 semanas", "Lanzamiento de obra/EP en 2–3 meses", "Catálogo continuo / encargos mensuales", "Convocatoria / festival anual"],
      },
    ],
    canvasLabels: {
      problem: "Experiencia Cultural / Necesidad de Expresión o Entretenimiento",
      solution: "Obra, Producción o Concepto de Evento",
      uniqueValueProp: "Identidad Artística y Curaduría Distintiva",
      customerSegments: "Público, Fans, Coleccionistas o Marcas Aliadas",
      channels: "Redes Visuales, Prensa Cultural, Playlists y Boca a Boca",
      unfairAdvantage: "Sello Estético Propio, Red de Artistas y Comunidad",
      keyMetrics: "Lanzamientos/Eventos, Tickets o Copias, Audiencia Fiel, Sponsors",
      costStructure: "Producción, Venue/Estudio, Técnica, Difusión y Derechos",
      revenueStreams: "Tickets, Shows/Encargos, Merch, Sponsors y Licencias",
    },
    defaultMetrics: [
      { key: "releases_events", label: "Eventos / Lanzamientos", unit: "ediciones" },
      { key: "tickets_copies", label: "Entradas / Obras vendidas", unit: "uds" },
      { key: "core_fans", label: "Audiencia fiel / mailing", unit: "personas" },
      { key: "sponsors_bookings", label: "Sponsors / Fechas cerradas", unit: "acuerdos" },
      { key: "monthly_revenue_usd", label: "Ingresos mensuales", unit: "USD/mes" },
    ],
    examples: {
      name: "Ciclo Noche Analógica",
      idea: "Ciclo mensual de música electrónica en vivo y visuales en espacios culturales independientes.",
      market: "Público joven adulto interesado en música en vivo y arte visual",
    },
    buildModules: ({ name, targetMarket, intakeAnswers }) => {
      const discipline = pick(intakeAnswers, "discipline", "producción creativa / eventos");
      const monetization = pick(intakeAnswers, "monetization", "entradas, encargos y sponsors");
      const milestone = pick(intakeAnswers, "milestone", "próximo lanzamiento");
      return [
        {
          orderIndex: 1,
          title: "1. Concepto Artístico, Identidad y Curaduría",
          objective: `Definir la identidad inconfundible de ${name} (${discipline}) para conectar con "${targetMarket}".`,
          estimatedHours: 4,
          deliverablePrompt: "Subí tu manifiesto visual/sonoro, moodboard de referencias y propuesta clara para el público.",
          steps: [
            "Definir estética, tono emocional y qué experiencia única recuerda el público.",
            "Mapear 5 referentes locales e internacionales y qué vacío vas a cubrir.",
            "Redactar una bio corta y dosier (EPK / media kit) reutilizable para prensa y venues.",
          ],
        },
        {
          orderIndex: 2,
          title: "2. Presupuesto, Punto de Equilibrio y Riesgos",
          objective: "Asegurar viabilidad financiera real antes de reservar espacio, estudio o imprenta.",
          estimatedHours: 4,
          deliverablePrompt: "Compartí tu planilla de costos fijos/variables y cuántas entradas/unidades cubren gastos.",
          steps: [
            "Listar todos los costos: producción, venue/sonido, equipo, derechos y difusión.",
            "Agregar un fondo imprevisto mínimo del 15%.",
            `Calcular punto de equilibrio con ${monetization} (ej. % de aforo necesario).`,
          ],
        },
        {
          orderIndex: 3,
          title: "3. Pre-producción, Cronograma y Alianzas",
          objective: `Ejecutar paso a paso la preparación hacia "${milestone}" con roles y fechas cerradas.`,
          estimatedHours: 6,
          deliverablePrompt: "Adjuntá cronograma con responsables, checklist técnico (rider) y lista de aliados/venues.",
          steps: [
            "Confirmar lugar, fechas, proveedores técnicos o estudio con condiciones por escrito.",
            "Cerrar alianzas con otros artistas, medios culturales o marcas afines (canje o sponsor).",
            "Validar permisos, horarios de montaje y registro legal/derechos de autor si aplica.",
          ],
        },
        {
          orderIndex: 4,
          title: "4. Campaña de Lanzamiento, Preventa y Prensa",
          objective: "Generar expectativa antes de la fecha para asegurar asistencia o primeras ventas desde early-bird.",
          estimatedHours: 5,
          deliverablePrompt: "Subí tus piezas gráficas/reels, enlace de venta/pre-save y resultado de la primera semana.",
          steps: [
            "Activar lista de correo/WhatsApp o pre-save para captar audiencia propia (no solo algoritmo).",
            "Publicar detrás de escena (ensayos, proceso creativo) 3–4 semanas antes.",
            "Enviar gacetilla corta + kit visual a 10 medios, curadores o agendas culturales.",
          ],
        },
        {
          orderIndex: 5,
          title: "5. Ejecución y Registro Profesional de la Experiencia",
          objective: "Ofrecer una experiencia impecable y capturar material reutilizable para futuras ediciones.",
          estimatedHours: 6,
          deliverablePrompt: "Subí fotos/clips/audio capturado y balance de asistencia/reacción del público.",
          steps: [
            "Chequear sonido, iluminación, señalética y experiencia de ingreso 2 horas antes.",
            "Designar a alguien para registrar fotos y clips verticales de alta calidad.",
            "Facilitar QR/enlace en vivo para que la audiencia te siga o se suscriba.",
          ],
        },
        {
          orderIndex: 6,
          title: "6. Balance Post-Evento / Post-Lanzamiento",
          objective: "Evaluar números reales, feedback del público y márgenes netos sin sesgos.",
          estimatedHours: 3,
          deliverablePrompt: "Documentá ingresos reales, costos totales, margen neto y 3 aprendizajes clave.",
          steps: [
            "Comparar ventas/asistencia contra el punto de equilibrio.",
            "Publicar aftermovie o agradecimiento en las primeras 48–72 horas.",
            "Enviar encuesta breve o leer comentarios para mejorar la próxima edición.",
          ],
        },
        {
          orderIndex: 7,
          title: "7. Continuidad, Merchandising y Sponsors Recurrentes",
          objective: "Convertir un lanzamiento aislado en una comunidad y calendario sostenible.",
          estimatedHours: 4,
          deliverablePrompt: "Compartí tu carpeta de patrocinios con métricas reales y plan de la siguiente edición.",
          steps: [
            "Empaquetar métricas y mejores fotos en un media kit para cerrar sponsors/fechas.",
            "Probar edición limitada de merch, prints, vinilos o material exclusivo para fans fieles.",
            "Fijar fecha de la siguiente edición/lanzamiento antes de que se enfríe la comunidad.",
          ],
        },
      ];
    },
    buildScenarios: ({ name, targetMarket, weeklyHours }) => {
      const safeHours = Math.max(4, weeklyHours);
      return [
        {
          id: "bootstrap_zero",
          name: "Ruta Bootstrap $0",
          initialBudget: "$0 – $100 USD",
          timeToValidate: "2 semanas",
          timeToMonetize: "4 a 6 semanas",
          weeklyHoursNeeded: `${safeHours} h/semana`,
          riskLevel: "Bajo",
          summary: `Edición íntima, lanzamiento digital o colaboración de ${name} minimizando costos fijos.`,
          keyMoves: [
            "Acordar revenue share con un espacio cultural o coproducción entre artistas.",
            "Vender cupos/copias por anticipado para cubrir gastos.",
            "Capturar material audiovisual propio para construir archivo.",
          ],
          firstRevenueChannel: "Preventa de entradas, copias digitales o shows íntimos.",
        },
        {
          id: "low_capital",
          name: "Ruta Capital Bajo",
          initialBudget: "$250 – $800 USD",
          timeToValidate: "2 semanas",
          timeToMonetize: "4 a 8 semanas",
          weeklyHoursNeeded: `${Math.max(8, safeHours)} h/semana`,
          riskLevel: "Moderado",
          summary: "Producción audiovisual profesional, identidad gráfica cuidada y difusión segmentada.",
          keyMoves: [
            "Invertir en registro foto/video de alta calidad.",
            "Lanzar tandas early-bird + general y micro-pauta a público afín.",
            "Sumar pequeños patrocinadores locales (bebidas, tiendas, marcas).",
          ],
          firstRevenueChannel: "Taquilla/encargos + merch + sponsor local.",
        },
        {
          id: "accelerated",
          name: "Ruta Acelerada",
          initialBudget: "$2,000+ USD",
          timeToValidate: "2 semanas",
          timeToMonetize: "6 a 12 semanas",
          weeklyHoursNeeded: `${Math.max(12, safeHours)} h/semana`,
          riskLevel: "Medio-Alto",
          summary: `Producción mayor, prensa ampliada y gira/temporada para "${targetMarket}".`,
          keyMoves: [
            "Postular a fondos culturales, becas o patrocinadores principales.",
            "Delegar prensa, técnica y ticketing profesional.",
            "Planificar calendario anual de lanzamientos o fechas.",
          ],
          firstRevenueChannel: "Sponsors ancla + gira/temporada con boletería.",
        },
      ];
    },
    buildCanvas: ({ name, ideaSummary, targetMarket, founderSkills, intakeAnswers }) => ({
      problem: `Falta de propuestas culturales auténticas para "${targetMarket}": ${ideaSummary.slice(0, 115)}`,
      solution: `${name}: proyecto de ${pick(intakeAnswers, "discipline", "arte y eventos")}.`,
      uniqueValueProp: "Identidad estética diferenciada y experiencia memorable para la comunidad.",
      customerSegments: targetMarket,
      channels: "Redes visuales, agendas culturales, mailing propio, playlists y alianzas entre artistas.",
      revenueStreams: pick(intakeAnswers, "monetization", "Entradas, encargos, merch y patrocinios."),
      costStructure: "Producción, venue/estudio, técnica, gráfica, derechos y difusión.",
      keyMetrics: "Lanzamientos/ediciones, entradas o copias vendidas, audiencia fiel y sponsors.",
      unfairAdvantage: founderSkills
        ? `Talento creativo y red propia (${founderSkills.slice(0, 90)}).`
        : "Curaduría genuina, comunidad cercana y estética reconocible.",
    }),
    evolutionObjective: "Consolidar una audiencia recurrente, mejorar margen por edición y sumar aliados estables.",
    evolutionDeliverablePrompt: "Subí balance de la última edición/lanzamiento, audiencia ganada y mejoras previstas.",
    buildEvolutionSteps: (cycle) => [
      `Evaluar punto de equilibrio y asistencia/reproducciones del último hito (Ciclo #${cycle}).`,
      "Actualizar el media kit con el mejor material visual reciente.",
      "Cerrar 1 alianza nueva con marca, medio o espacio cultural.",
    ],
  },

  nonprofit_impact: {
    id: "nonprofit_impact",
    label: "Impacto Social, ONG & Agro/Sustentabilidad",
    shortLabel: "Impacto / Agro",
    description: "Fundaciones, proyectos cívicos, economía circular, reciclaje, energías limpias, agrotech o educación comunitaria.",
    iconName: "sprout",
    accentClass: "border-emerald-500/35 bg-emerald-500/10 text-emerald-400",
    keywords: [
      "ong",
      "fundacion",
      "fundación",
      "social",
      "impacto",
      "sustentable",
      "sustentabilidad",
      "sostenible",
      "reciclaje",
      "ecologia",
      "ecología",
      "clima",
      "ambiental",
      "agro",
      "agricultura",
      "huerta",
      "compost",
      "economia circular",
      "economía circular",
      "voluntariado",
      "comunitario",
      "nonprofit",
      "donaciones",
    ],
    intakeFields: [
      {
        key: "cause",
        label: "Causa o problema socioambiental",
        placeholder: "Ej: Reducción de residuos, acceso educativo, agro local",
        options: ["Sustentabilidad / economía circular", "Agro / producción de alimentos", "Inclusión educativa / social", "Energía limpia / eficiencia", "Salud comunitaria / cívico"],
      },
      {
        key: "sustainabilityModel",
        label: "Modelo de sostenibilidad financiera",
        placeholder: "Ej: Subvenciones, venta de producto con impacto, donaciones",
        options: ["Empresa social (venta + impacto)", "Donaciones recurrentes / membresías", "Subvenciones / grants / cooperación", "RSE y patrocinios corporativos", "Modelo mixto"],
      },
      {
        key: "beneficiaries",
        label: "Quiénes son los beneficiarios directos",
        placeholder: "Ej: Escuelas rurales, familias urbanas, cooperativas",
        options: ["Comunidades locales / barrios", "Pequeños productores / cooperativas", "Escuelas / jóvenes", "Empresas que reducen huella", "Público general consciente"],
      },
    ],
    canvasLabels: {
      problem: "Problema Socioambiental o Productivo a Resolver",
      solution: "Intervención, Programa o Producto de Impacto",
      uniqueValueProp: "Cambio Medible y Sostenibilidad Comprobada",
      customerSegments: "Beneficiarios Directos + Aliados / Financiadores",
      channels: "Alianzas Institucionales, Comunidad Local y Reportes",
      unfairAdvantage: "Presencia en Territorio, Confianza y Evidencia de Impacto",
      keyMetrics: "Beneficiarios, Aliados/Donantes, Fondos e Indicador de Impacto",
      costStructure: "Operación en Campo, Materiales, Logística y Medición",
      revenueStreams: "Ventas con Impacto, Grants, RSE o Donaciones Recurrentes",
    },
    defaultMetrics: [
      { key: "beneficiaries", label: "Beneficiarios directos", unit: "personas" },
      { key: "impact_units", label: "Unidades de impacto (kg/ha/horas)", unit: "uds" },
      { key: "active_partners", label: "Aliados / Donantes activos", unit: "organizaciones" },
      { key: "volunteers", label: "Voluntarios / Red activa", unit: "personas" },
      { key: "funds_usd", label: "Fondos / Ingresos gestionados", unit: "USD/mes" },
    ],
    examples: {
      name: "CicloVerde",
      idea: "Servicio comunitario de recolección y compostaje de residuos orgánicos para edificios y cafeterías.",
      market: "Edificios residenciales, cafeterías y huertas urbanas locales",
    },
    buildModules: ({ name, targetMarket, intakeAnswers }) => {
      const cause = pick(intakeAnswers, "cause", "impacto socioambiental");
      const model = pick(intakeAnswers, "sustainabilityModel", "modelo mixto sostenible");
      const beneficiaries = pick(intakeAnswers, "beneficiaries", targetMarket);
      return [
        {
          orderIndex: 1,
          title: "1. Diagnóstico en Territorio y Teoría de Cambio",
          objective: `Definir con evidencia el problema de ${cause} y cómo ${name} mejora mediblemente la vida de ${beneficiaries}.`,
          estimatedHours: 5,
          deliverablePrompt: "Subí tu mapa del problema (causa → acción → resultado) y 3 indicadores objetivos de impacto.",
          steps: [
            "Entrevistar al menos a 5 personas beneficiarias o actores locales antes de diseñar soluciones.",
            "Formular tu Teoría de Cambio en 1 página (actividades, productos, resultados e impacto).",
            "Evitar duplicar esfuerzos: mapear qué organizaciones o programas ya actúan en la zona.",
          ],
        },
        {
          orderIndex: 2,
          title: "2. Modelo de Sostenibilidad Económica",
          objective: `Diseñar cómo financiar la operación en el tiempo usando: ${model}.`,
          estimatedHours: 4,
          deliverablePrompt: "Compartí tu presupuesto mensual mínimo viable y las 2 fuentes prioritarias de recursos.",
          steps: [
            "Separar costos de arranque único vs costos operativos mensuales.",
            "Evaluar si el formato legal óptimo es emprendimiento de impacto, cooperativa, asociación o proyecto piloto.",
            "Alinear el ingreso con la continuidad del impacto (no depender de una sola donación puntual).",
          ],
        },
        {
          orderIndex: 3,
          title: "3. Alianza Ancla y Voluntariado / Equipo Núcleo",
          objective: "Sumar al menos 1–2 organizaciones aliadas (escuela, municipio, empresa o cooperativa) que respalden el piloto.",
          estimatedHours: 4,
          deliverablePrompt: "Registrá acuerdos iniciales, aportes en especie y roles del equipo operativo.",
          steps: [
            "Preparar una presentación de 5 diapositivas clara con problema, piloto y qué necesitás del aliado.",
            "Definir acuerdos simples por escrito con metas y plazos.",
            "Organizar tareas claras para voluntarios o colaboradores evitando sobrecarga.",
          ],
        },
        {
          orderIndex: 4,
          title: "4. Piloto Controlado y Medición de Línea Base",
          objective: "Ejecutar una intervención pequeña y medible que demuestre eficacia real.",
          estimatedHours: 6,
          deliverablePrompt: "Subí datos antes/después del piloto (ej. kg reciclados, horas impartidas o rendimiento productivo).",
          steps: [
            "Registrar la línea base (situación inicial) antes de empezar.",
            "Ejecutar el piloto durante 2–4 semanas en una escala manejable.",
            "Documentar evidencias fotográficas y testimonios directos con consentimiento.",
          ],
        },
        {
          orderIndex: 5,
          title: "5. Reporte de Transparencia e Historias de Impacto",
          objective: "Convertir los resultados del piloto en un informe creíble para donantes, clientes o convocatorias.",
          estimatedHours: 4,
          deliverablePrompt: "Publicá un resumen visual de 1 página con fondos usados, resultados logrados y próximos pasos.",
          steps: [
            "Mostrar claramente cuánto impacto se logra por cada dólar o hora invertida.",
            "Publicar una rendición simple y honesta de ingresos y gastos.",
            "Compartir casos concretos en redes y con cada aliado estratégico.",
          ],
        },
        {
          orderIndex: 6,
          title: "6. Captación de Fondos, Grants o Clientes de Impacto",
          objective: `Asegurar recursos recurrentes alineados con ${model}.`,
          estimatedHours: 5,
          deliverablePrompt: "Listá al menos 5 convocatorias, programas RSE o clientes institucionales contactados y su estado.",
          steps: [
            "Armar carpeta lista para postular a fondos/grants locales e internacionales.",
            "Diseñar paquetes claros de patrocinio/RSE o venta recurrente para empresas.",
            "Facilitar aporte mensual simple para personas comprometidas con la causa.",
          ],
        },
        {
          orderIndex: 7,
          title: "7. Replicabilidad y Gobernanza Comunitaria",
          objective: "Preparar un manual simple para replicar el proyecto en otro barrio, finca o institución.",
          estimatedHours: 4,
          deliverablePrompt: "Compartí tu guía operativa v1, KPIs trimestrales y plan de crecimiento responsable.",
          steps: [
            "Documentar procesos clave en checklists reutilizables.",
            "Crear un comité o espacio de escucha con beneficiarios para evaluar efectos no deseados.",
            "Planificar expansión recién cuando el piloto sea replicable con costos estables.",
          ],
        },
      ];
    },
    buildScenarios: ({ name, targetMarket, weeklyHours }) => {
      const safeHours = Math.max(4, weeklyHours);
      return [
        {
          id: "bootstrap_zero",
          name: "Ruta Bootstrap $0",
          initialBudget: "$0 USD",
          timeToValidate: "2 semanas",
          timeToMonetize: "4 a 8 semanas",
          weeklyHoursNeeded: `${safeHours} h/semana`,
          riskLevel: "Bajo",
          summary: `Piloto comunitario de ${name} con voluntarios, aliados locales y aportes en especie.`,
          keyMoves: [
            "Mapear necesidades reales en territorio junto a beneficiarios.",
            "Ejecutar un micro-piloto medible de 2–4 semanas.",
            "Publicar un primer reporte visual de impacto y transparencia.",
          ],
          firstRevenueChannel: "Aportes voluntarios, preventa de producto/servicio o micro-fondo local.",
        },
        {
          id: "low_capital",
          name: "Ruta Capital Bajo",
          initialBudget: "$200 – $750 USD",
          timeToValidate: "2 semanas",
          timeToMonetize: "6 a 10 semanas",
          weeklyHoursNeeded: `${Math.max(8, safeHours)} h/semana`,
          riskLevel: "Moderado",
          summary: "Materiales operativos, identidad clara y postulación a convocatorias o clientes RSE.",
          keyMoves: [
            "Formalizar acuerdos con 2 organizaciones ancla.",
            "Presentar evidencias del piloto a fondos semilla/grants.",
            "Implementar suscripción o servicio recurrente para sostener la operación.",
          ],
          firstRevenueChannel: "Fondo semilla / patrocinio RSE + línea recurrente.",
        },
        {
          id: "accelerated",
          name: "Ruta Acelerada",
          initialBudget: "$2,000+ USD",
          timeToValidate: "2 semanas",
          timeToMonetize: "8 a 14 semanas",
          weeklyHoursNeeded: `${Math.max(12, safeHours)} h/semana`,
          riskLevel: "Medio-Alto",
          summary: `Operación formal multi-comunidad y cooperación institucional enfocada en "${targetMarket}".`,
          keyMoves: [
            "Constituir vehículo legal apropiado (cooperativa/fundación/empresa B).",
            "Medir impacto con métricas estandarizadas y auditoría transparente.",
            "Replicar el modelo en nuevas localidades con manuales operativos.",
          ],
          firstRevenueChannel: "Contratos institucionales, cooperación internacional y ventas B2B/B2C.",
        },
      ];
    },
    buildCanvas: ({ name, ideaSummary, targetMarket, founderSkills, intakeAnswers }) => ({
      problem: `Desafío socioambiental/productivo en "${targetMarket}": ${ideaSummary.slice(0, 115)}`,
      solution: `${name}: acción sobre ${pick(intakeAnswers, "cause", "impacto positivo")}.`,
      uniqueValueProp: "Impacto verificable en territorio con sostenibilidad económica y transparencia.",
      customerSegments: targetMarket,
      channels: "Alianzas territoriales, instituciones educativas, reportes abiertos y comunidad.",
      revenueStreams: pick(intakeAnswers, "sustainabilityModel", "Ventas con impacto, grants, RSE o donaciones."),
      costStructure: "Operación en campo, insumos, logística, coordinación y medición de impacto.",
      keyMetrics: "Beneficiarios directos, unidades de impacto, aliados/donantes y fondos.",
      unfairAdvantage: founderSkills
        ? `Arraigo y capacidades propias (${founderSkills.slice(0, 90)}).`
        : "Confianza construida en la comunidad y evidencia medible del piloto.",
    }),
    evolutionObjective: "Profundizar el impacto verificable por recurso invertido y fortalecer aliados recurrentes.",
    evolutionDeliverablePrompt: "Subí reporte de impacto actualizado, fondos asegurados y aprendizaje de beneficiarios.",
    buildEvolutionSteps: (cycle) => [
      `Comparar impacto real del periodo contra la línea base (Ciclo #${cycle}).`,
      "Publicar resumen de transparencia para aliados y comunidad.",
      "Fortalecer o sumar 1 nueva fuente de sostenibilidad económica.",
    ],
  },
};

export const VENTURE_ARCHETYPE_LIST: VentureArchetypeBlueprint[] = [
  VENTURE_ARCHETYPES.creator_media,
  VENTURE_ARCHETYPES.saas_software,
  VENTURE_ARCHETYPES.ecommerce_d2c,
  VENTURE_ARCHETYPES.mobile_gaming,
  VENTURE_ARCHETYPES.marketplace_platform,
  VENTURE_ARCHETYPES.agency_services,
  VENTURE_ARCHETYPES.education_community,
  VENTURE_ARCHETYPES.local_physical,
  VENTURE_ARCHETYPES.health_wellness,
  VENTURE_ARCHETYPES.arts_events,
  VENTURE_ARCHETYPES.hardware_industrial,
  VENTURE_ARCHETYPES.nonprofit_impact,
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
