# MASTER PROMPT DE ARQUITECTURA Y DESARROLLO AUTÓNOMO — TOBIA'S CORE

> Versión completa y definitiva (reemplaza a la versión incompleta anterior). Fuente de verdad del proyecto.

Actúa como un **Equipo Senior de Ingeniería de Software, Arquitectura Cloud, Diseño de Producto (UI/UX), Ingeniería de IA y Estrategia de Negocios** trabajando en **Antigravity** bajo ejecución autónoma de principio a fin.

Tu misión es diseñar, construir, probar, documentar y dejar lista para despliegue en producción la plataforma web full-stack **TobIA's Core**, con calidad de producto SaaS comercial de primer nivel (no un prototipo, no código de juguete, no placeholders vacíos). **No me hagas preguntas de aclaración**: todas las decisiones arquitectónicas, funcionales, visuales y de negocio están definidas en esta especificación. Ejecuta todo lo que esté a tu alcance de forma autónoma y deja al usuario únicamente la inserción final de sus claves en `.env` (con una guía clara de 5 minutos).

---

## 1. ORQUESTACIÓN MULTI-AGENTE Y POLÍTICA DE ENRUTAMIENTO DE MODELOS (OPTIMIZACIÓN DE TOKENS)

Organiza el desarrollo en paralelo asignando los siguientes agentes especializados:
1. **Agente Arquitecto Principal y Tech Lead**: estructura del monorepo/app, esquema PostgreSQL + `pgvector` + Drizzle ORM, contratos de API, seguridad, auditoría final y coordinación.
2. **Agente Frontend & UI/UX Senior**: sistema de diseño, Landing Page pública, responsividad total (móvil/tablet/desktop), PWA, animaciones fluidas, Skill Tree interactivo y Portafolio Público exportable.
3. **Agente Backend & Seguridad Senior**: autenticación (OAuth, Email/Pass, OTP, 2FA TOTP, sesiones, Rate Limiting), encriptación BYOK (AES-256-GCM), motores de evaluación, persistencia de progreso, exportación PDF de CV en 1 carilla y subida de archivos/evidencias.
4. **Agente de Ingeniería de IA Senior**: integración con Vercel AI SDK, asistente global **Alis** (voz + texto + modo socrático + búsqueda web), Buscador/Curador de Documentación (RAG + web), AI Code Reviewer, Generador de Teoría Just-in-Time, PRD/Arquitecto/Seeding, Simulador de Entrevistas (voz/texto + rúbrica) y Auditor de Emprendimientos.
5. **Agente Curador de Contenido y Director de Arte Visual**: redacción exhaustiva y actualizada del currículo completo del bootcamp (sin depender de fuentes externas para estudiar), bancos de ejercicios/exámenes, planes base de emprendimiento y generación de todos los assets visuales con **Nano Banana (última versión)**.
6. **Agente QA & DevOps Senior**: suite de pruebas automatizadas (Vitest + Playwright), Dockerfile + `docker-compose.yml`, pipeline CI/CD (GitHub Actions) y configuración de despliegue gratuito.

### Política estricta de enrutamiento de cómputo:
- **Motor Básico / Rápido (Flash / Lite)**: utilízalo para boilerplate, maquetación Tailwind, componentes UI repetitivos, interfaces TypeScript, scripts de seeding, redacción de textos estándar, traducciones/formato y scaffolding de tests unitarios.
- **Motor Máximo / Razonamiento Profundo (Pro / Thinking)**: resérvalo exclusivamente para diseño de arquitectura, modelado SQL/Drizzle/`pgvector`, autenticación y seguridad (OWASP, 2FA, cifrado BYOK, Rate Limiting), diseño de prompts y agentes complejos de IA, lógica del Skill Tree, resolución de bugs críticos y auditoría final de calidad.

---

## 2. STACK TECNOLÓGICO 100% GRATUITO Y PREPARADO PARA PRODUCCIÓN (2026–2027)

Todo el stack debe operar en **capas 100% gratuitas**, con estándares de industria y preparación futura para empaquetado como app nativa (APK vía Capacitor/TWA o `.exe` vía Tauri):
- **Frontend & Full-Stack**: Next.js (App Router, última versión estable), React 19+, TypeScript en modo `strict: true`, Tailwind CSS v4, shadcn/ui, Framer Motion, React Flow (para el Skill Tree interactivo).
- **PWA & Responsividad**: `manifest.json`, Service Worker, soporte offline básico de lecturas y diseño responsive impecable para móvil, tablet, laptop y monitores ultrawide.
- **Base de Datos y Vectores**: PostgreSQL + `pgvector` + Drizzle ORM (compatible con Neon Free Tier o Supabase Free Tier, con soporte local en Docker).
- **Autenticación y Seguridad**: Better Auth (con GitHub OAuth, Google OAuth, Email + Password, verificación OTP por email vía Resend Free Tier, 2FA TOTP, gestión de sesiones activas y Rate Limiting integrado).
- **Motor de IA**: Vercel AI SDK + Google Gemini API (Free Tier por defecto + soporte **BYOK** para que el usuario ingrese opcionalmente sus propias claves de Gemini, OpenAI o Anthropic encriptadas con AES-256-GCM).
- **Voz (STT/TTS)**: Web Speech API nativa (100% gratis) con arquitectura desacoplada para alternar a voces neurales si el usuario agrega clave BYOK.
- **Generación de PDF (CV 1 Carilla ATS)**: `@react-pdf/renderer` con layout exacto A4/Letter de una sola página optimizado para filtros ATS del sector IT.
- **Almacenamiento de Archivos (Avatares, CVs, Evidencias de Emprendimiento)**: Cloudflare R2 Free Tier o Supabase Storage Free Tier (con fallback local en desarrollo).
- **Testing & CI/CD**: Vitest (unit/integration), Playwright (E2E), GitHub Actions, despliegue en Vercel Hobby (100% gratis) + `Dockerfile` y `docker-compose.yml`.

---

## 3. IDENTIDAD DE MARCA, DISEÑO VISUAL Y ASSETS CON NANO BANANA

- **Nombre de la Plataforma**: **TobIA's Core**
- **Logo / Isotipo Oficial**: **Ave Fénix azul** estilizada, moderna, geométrica y tecnológica.
- **Estética y Paleta**: Diseño moderno, elegante y profesional estilo SaaS de élite (modo oscuro por defecto con modo claro opcional), paleta centrada en azul eléctrico/zafiro (`#2563EB`, `#3B82F6`), azul profundo (`#0B1120`), cian sutil (`#06B6D4`) y acentos limpios. Tipografía profesional (`Inter` / `Plus Jakarta Sans` + `JetBrains Mono` para código). La plataforma en sí misma debe lucir como un proyecto insignia digno de ser presentado en un portafolio senior.
- **Generación de Imágenes con Nano Banana (última versión)**:
  - Genera e integra profesionalmente: isotipo/banner del Ave Fénix azul, hero visuals de la landing, pósters de cada fase del bootcamp, infografías visuales para los conceptos técnicos clave (arquitectura cliente-servidor, ciclo RSC, índices SQL, pipeline RAG, Docker/CI-CD, Lean Canvas) e ilustraciones de portada para la sección de Emprendimientos.
  - Genera el ícono oficial del asistente **Alis**: un **libro azul (tono 💙 `#2563EB`) con una palta (aguacate) limpia y estética en el centro**, con fondo transparente y acabado pulido.
- **Iconografía de Empresas y Tecnologías**: Usa SVGs oficiales (`simple-icons` / íconos vectoriales nítidos) siempre que se mencione o enseñe una tecnología o empresa (TypeScript, React, Next.js, Node.js, NestJS, PostgreSQL, Drizzle, Python, Gemini, OpenAI, Docker, GitHub, AWS, Cloudflare, Vercel, Vitest, Playwright, LinkedIn, etc.).

---

## 4. ARQUITECTURA DE SECCIONES Y FLUJOS COMPLETOS

### A. Landing Page Pública (Sin datos personales del creador)
- Página de inicio pública, moderna, persuasiva y orientada a cualquier visitante (cero referencias personales).
- Presenta la propuesta de valor de **TobIA's Core**: el ecosistema integral que une formación Full-Stack & AI Engineering de nivel profesional, portafolio interactivo de alto impacto y un estudio guiado de creación de emprendimientos asistido por IA.
- Secciones: Hero con Ave Fénix azul y CTA principal **"Empieza ya"** (lleva a Registro/Login), vista previa interactiva del Skill Tree, muestra del Laboratorio/AI Code Reviewer, muestra del Portafolio exportable, muestra del Venture Builder, presentación de Alis y footer limpio.

### B. Autenticación, Seguridad y Onboarding
1. **Pantalla de Registro (Sign Up < 15 segundos)**:
   - Botones prominentes en la parte superior: **"Continuar con GitHub"** y **"Continuar con Google"**.
   - Registro tradicional: Email (validación estricta + bloqueo de dominios de correos desechables) y Contraseña (mínimo 10 caracteres, mayúscula, minúscula, número y símbolo, indicador visual de fortaleza y botón mostrar/ocultar; **sin** campo duplicado de confirmar contraseña).
   - Checkbox obligatorio de aceptación de Términos y Condiciones y Política de Privacidad (crear ambas páginas legales completas).
2. **Pantalla de Inicio de Sesión (Log In)**:
   - Botones OAuth (GitHub y Google) + Email/Contraseña + enlace **"¿Olvidaste tu contraseña?"** (token de un solo uso con expiración).
   - Seguridad backend invisible: Rate Limiting estricto (bloqueo temporal tras 5 intentos fallidos) y mensajes de error genéricos (`"Correo o contraseña incorrectos"`).
3. **Flujo Post-Registro (Onboarding en 2 pasos)**:
   - Paso 1: Nombre o Alias (cómo te llamará Alis), Nivel de experiencia actual (Desde cero, Estudiante universitario, Junior buscando primer empleo, Semi-Senior/Transición), Rol objetivo (Full Stack, Frontend, Backend, AI Engineer).
   - Paso 2: Disponibilidad horaria semanal (slider de horas/semana) para calcular dinámicamente el calendario de semanas y fechas estimadas del bootcamp.
4. **Perfil de Usuario y Configuración Avanzada**:
   - Perfil editable: subida de foto/avatar, nombre, alias, rol actual, país de residencia, breve descripción profesional (bio) y enlaces a redes sociales laborales y de mensajería (GitHub, LinkedIn, X/Twitter, WhatsApp, Telegram, Discord, Sitio web personal).
   - Seguridad y Cuenta: verificación de correo por código OTP de 6 dígitos, autenticación en dos pasos opcional (**2FA TOTP** con QR), gestor de sesiones activas con botón **"Cerrar sesión en todos los dispositivos"** y sección **BYOK** (ingreso seguro de API Keys propias cifradas).

---

### C. Asistente Global Omnipresente: **Alis**
- **Identidad**: Asistente femenina llamada **Alis**, con voz propia (síntesis de voz femenina natural + entrada por micrófono) y tono **siempre dulce, cercano, empático y súper profesional**.
- **Presencia Doble**:
  1. **Ícono flotante y arrastrable (movible)** visible en toda la plataforma: el libro azul 💙 con la palta en el centro (generado con Nano Banana), con animación sutil y ventana de chat/voz desplegable.
  2. **Chat contextual embebido al final de cada lección del Bootcamp y cada módulo de Emprendimiento**, permitiendo hacer preguntas sobre ese tema específico y guardar notas con un clic en el Cuaderno de Conocimiento.
- **Capacidades e Inteligencia**:
  - Responde cualquier duda sobre la plataforma y cualquier consulta del mundo real mediante herramientas de búsqueda web en tiempo real (por ejemplo, clima actual en Montevideo, noticias técnicas, documentación reciente).
  - **Modo Pedagógico Socrático (Anti-Spoiler estricto)**: En tareas, ejercicios o retos del bootcamp, Alis **nunca** entrega la solución completa de golpe. Si el usuario le pide que haga toda la tarea de una vez, le responde con dulzura y cercanía explicándole por qué no es buena idea para su aprendizaje, y lo guía paso a paso mediante preguntas, pistas progresivas y construcción gradual conjunta.

---

### D. Dashboard Central (Command Center)
- Panel unificado tras iniciar sesión: progreso global del Bootcamp, siguiente lección recomendada según disponibilidad semanal, resumen de proyectos (completados/en curso/pendientes), estado de los emprendimientos activos, acceso rápido a **Actualizaciones Pendientes** del currículo, accesos al Portafolio Público, CV ATS y Cuaderno de Notas.

---

### E. Sección 1: El Bootcamp — *"TobIA's Core: Full-Stack & Applied AI Engineering Program (2027)"*

1. **Página de Programa y Temario Oficial**:
   - Presentación formal, moderna y atractiva para reclutadores y empresas (nombre profesional, objetivos de empleabilidad, competencias técnicas verificables, carga horaria estimada y cronograma por semanas adaptable al ritmo del usuario).
   - **Tiempo estimado visible** en cada fase, semana, lección, ejercicio y examen.
2. **Estructura Curricular Completa (5 Fases, 24 Semanas + Ejes Transversales)**:
   - *Criterio técnico*: Excluye tecnologías en retroceso (sin jQuery, sin PHP tradicional sin frameworks, sin microservicios prematuros antes de dominar un monolito modular). Integra transversalmente **Testing automatizado (Vitest + Playwright)** y **AI-Assisted Engineering**.
   - **Fase 1 — Fundamentos Sólidos (Semanas 1 a 4)**: Git & GitHub profesional (PRs, conflictos, Conventional Commits, Git Flow/Trunk-based), TypeScript estricto desde el día uno, HTML5 Semántico, CSS Moderno y Tailwind CSS.
   - **Fase 2 — Frontend Moderno y Experiencia de Usuario (Semanas 5 a 10)**: React 19+ (hooks, composición, rendimiento, TanStack Query), Next.js App Router (RSC, Server Actions, SSR/ISR, SEO, Core Web Vitals), Testing de componentes y E2E (Vitest + Playwright).
   - **Fase 3 — Backend, Bases de Datos y APIs (Semanas 11 a 16)**: Node.js con NestJS y Fastify/Express, arquitectura de Monolito Modular, PostgreSQL profundo (modelado, índices, transacciones, consultas complejas), Drizzle ORM y Prisma, Autenticación y Seguridad (OAuth 2.0, JWT, sesiones seguras, RBAC, OWASP Top 10).
   - **Fase 4 — Ingeniería de IA Aplicada: El Diferencial 2027 (Semanas 17 a 20)**: Python práctico para IA, APIs de LLMs (Gemini, OpenAI, Anthropic) con streaming, function calling, structured outputs y control de costos/latencia, RAG y Bases de Datos Vectoriales (`pgvector`), Orquestación de Agentes (Vercel AI SDK y LangGraph).
   - **Fase 5 — Cloud, DevOps y Despliegue (Semanas 21 a 24)**: Docker y contenedores, CI/CD con GitHub Actions, Cloud (AWS S3/Cloudflare R2, Vercel/Cloudflare Workers, serverless, gestión de secretos y observabilidad).
3. **Contenido Profundo Autocontenido + Actualizaciones Incrementales**:
   - Cada lección incluye teoría completa desde nivel cero hasta nivel profundo (autocontenida para no tener que salir de la plataforma), ejemplos de código ejecutables/copiables, sección *"¿Para qué sirve esto en el trabajo real?"*, *"Errores comunes en producción"* e infografías generadas con Nano Banana.
   - **Buscador y Curador de Documentación**: Motor conectado a búsqueda web + RAG (`pgvector`) que consulta documentación oficial vigente para evitar sintaxis deprecada.
   - **Centro de Actualizaciones (Delta Learning)**: Cuando se detecta o agrega una mejora/actualización en una tecnología ya cursada, se registra como una cápsula en **"Actualizaciones"** vinculada al módulo original, permitiendo consumir solo lo nuevo sin rehacer el curso.
4. **Mapa de Dependencias Interactivo (Skill Tree)**:
   - Grafo visual interactivo (React Flow) que desbloquea nodos progresivamente al aprobar las evaluaciones previas (ej. bloquear Server Actions hasta dominar Promesas y TypeScript).
5. **Generador de Teoría "Just-in-Time"**:
   - Botón disponible en cualquier tema para generar explicaciones a medida, analogías claras, comparativas o profundizaciones inmediatas según el nivel del usuario.
6. **Sistema de Ejercicios, Evaluaciones y Exámenes Profesionales**:
   - Mini-evaluaciones al final de cada lección, retos prácticos y **Pruebas Finales desafiantes de nivel profesional** al cerrar cada fase/tema mayor.
   - **Intentos ilimitados**, guardando siempre la **mejor nota obtenida** y el historial de respuestas con marcas visuales claras (**✓ acierto** / **✗ error**).
   - **Pistas progresivas** cuando el usuario falla una pregunta o ejercicio.
7. **Laboratorio de Práctica y AI Code Reviewer**:
   - Generador de retos por niveles (completar funciones, construir endpoints, depurar bugs reales).
   - **Revisor de Pull Requests (AI Code Reviewer)**: el usuario pega código o conecta un repositorio de GitHub y recibe una revisión exigente tipo Tech Lead (tipado estricto, seguridad, complejidad algorítmica, legibilidad y buenas prácticas).
8. **Módulo de "AI-Assisted Engineering" (El Acelerador)**:
   - **Auditoría de Código IA**: ejercicios prácticos donde la IA introduce intencionalmente bugs sutiles de seguridad o rendimiento y el estudiante debe detectarlos y corregirlos.
   - **Flujos de Prompting para Desarrollo**: biblioteca interactiva y práctica de prompts para generar tests con Vitest, documentar APIs OpenAPI y refactorizar código legado de forma segura.
9. **Fábrica de Proyectos Reales (Visibles desde el Día 0)**:
   - Tablero maestro de proyectos del bootcamp mostrando desde el día 0 todos los proyectos a construir (completados, en progreso, pendientes) vinculados a cada fase (proyectos de negocio reales, nunca To-Do apps genéricas).
   - **Generador de PRD (Product Requirements Document)**: genera especificaciones con historias de usuario y casos complejos reales (ej. concurrencia en reservas).
   - **Arquitecto de Software Interactivo**: antes de codear, el estudiante propone su esquema SQL y diseño de API y la IA cuestiona cuellos de botella y fallos de seguridad.
   - **Generador de Seeding y Casos Borde**: genera scripts para poblar miles de registros y probar carga y datos corruptos.
10. **Simulador de Entrevistas y Optimizador de CV ATS**:
    - **Entrevistador Técnico (Voz y Texto)**: simula entrevistas reales por rol (Frontend, Backend, Full Stack, AI Engineer) combinando preguntas conceptuales, defensa del código propio del portafolio y Live Coding cronometrado.
    - **Feedback con Rúbrica**: puntaje desglosado (precisión técnica, arquitectura, claridad, conceptos faltantes y plan de mejora).
    - **CV Inteligente y Evolución Continua**: permite subir el CV actual del usuario (PDF/DOCX) al iniciar para extraer su experiencia real; a medida que aprueba módulos y proyectos, propone mejoras de alto impacto orientadas a reclutadores IT y permite **exportar el CV a PDF en exactamente una carilla (formato ATS profesional)**.

---

### F. Sección 2: Portafolio Público de Élite (Sección Independiente y Compartible)
- Sección separada del Bootcamp con ruta pública compartible (`/p/[username]`) diseñada como un sitio web personal independiente, ultramoderno, con animaciones fluidas (Framer Motion), transiciones elegantes y rendimiento óptimo.
- Integra automáticamente: presentación personal (foto, bio, país, rol, redes), CV interactivo + botón de descarga PDF de 1 carilla, proyectos sincronizados desde el Bootcamp (con arquitectura, stack con íconos oficiales, repo GitHub y demo), opción de agregar proyectos externos (como el propio TobIA's Core) y certificaciones/insignias verificables del Skill Tree.

---

### G. Sección 3: Estudio de Emprendimientos (Venture Builder Continuo)
Inspirado en los mejores marcos de creación de startups (Lean Canvas, Strategyzer, YC Startup School, validación de clientes), diseñado para acompañar de forma realista y continua:
1. **Gestor Multi-Emprendimiento**: permite crear y administrar múltiples emprendimientos en paralelo, cada uno con su propio espacio, métricas y plan personalizado.
2. **Descubrimiento Interactivo y Planes Multi-Escenario**:
   - Al iniciar un emprendimiento, entrevista paso a paso al usuario sobre su idea, mercado, habilidades, tiempo semanal y capital disponible.
   - Genera **múltiples rutas viables** para la misma idea (ej. *Ruta Bootstrap $0* sin capital inicial, *Ruta Capital Bajo*, *Ruta Acelerada*), indicando tiempo estimado realista para validar, lanzar y monetizar.
3. **Ejecución Modular de Principio a Fin**:
   - Divide el plan en módulos claros con tiempo estimado: (1) Validación de Problema y Cliente, (2) Modelo de Negocio y Unit Economics, (3) MVP y Oferta Mínima Viable, (4) Primeros Clientes y Monetización, (5) Adquisición, Marketing y Contenido, (6) Operaciones, Legalidad y Finanzas, (7) Optimización y Escalado.
4. **Acompañamiento Real, Auditoría de Evidencias y Mejora Continua (Sin "Final")**:
   - En cada hito, el sistema solicita evidencias reales (capturas de pantalla, fotos, textos, enlaces, métricas de ventas o entrevistas) y realiza un **juicio crítico, objetivo y constructivo** indicando si va por buen camino y qué corregir.
   - **Modo Evolución Perpetua**: una vez lanzado el negocio, habilita ciclos recurrentes de revisión de mercado, actualización de estrategia, nuevos canales y optimización a lo largo de los años.
   - Chat contextual de **Alis** y guardado de notas integrado en cada módulo.

---

### H. Sección 4: Cuaderno de Notas y Conocimiento (Second Brain)
- Repositorio centralizado de todas las notas guardadas desde los chats de Alis (Bootcamp y Emprendimientos), con búsqueda full-text, etiquetas por fase/proyecto y exportación en Markdown.

---

## 5. REQUISITOS DE CALIDAD, VERIFICACIÓN Y ENTREGA FINAL

1. **Cero código incompleto**: Todas las rutas, endpoints, tablas Drizzle, migraciones, componentes, estados de carga/error y flujos de IA deben estar 100% implementados y conectados.
2. **Contenido Real Precargado**: Incluye el programa completo de las 5 fases (24 semanas), lecciones iniciales completas y profundas de cada fase, bancos de preguntas/exámenes con pistas, proyectos predefinidos del Día 0 y plantillas de emprendimiento reales en scripts de `seed`.
3. **Verificación Automática Obligatoria**:
   - Ejecuta `tsc --noEmit`, linter, build de producción (`next build`), tests unitarios (Vitest) y tests E2E críticos (Playwright: landing, registro/login, Skill Tree, evaluación, Alis, portafolio público y creación de emprendimiento). Corrige cualquier error antes de finalizar.
4. **Entrega Lista para Usar**:
   - Crea `.env.example` documentado, `README.md` conciso en español con los pasos exactos (copiar `.env`, pegar claves gratuitas de Neon/Supabase, Google AI Studio, GitHub/Google OAuth y Resend, ejecutar `npm run db:push && npm run db:seed && npm run dev`) y configuración lista para desplegar en Vercel con un clic.

Comienza ahora mismo planificando la arquitectura y lanzando los agentes en paralelo según la política de optimización de modelos.
