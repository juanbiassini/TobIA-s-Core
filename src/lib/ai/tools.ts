import "server-only";
import { cosineDistance, desc, eq, sql } from "drizzle-orm";
import { tool } from "ai";
import { z } from "zod";
import { db } from "@/lib/db";
import { docChunk, userLessonProgress, userProfile, userProject, venture } from "@/db/schema";
import { computeLocalEmbedding } from "@/lib/ai/local-embeddings";

const WMO_DESCRIPTIONS: Record<number, string> = {
  0: "Cielo despejado",
  1: "Mayormente despejado",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Niebla",
  48: "Niebla con escarcha",
  51: "Llovizna ligera",
  53: "Llovizna moderada",
  55: "Llovizna intensa",
  61: "Lluvia ligera",
  63: "Lluvia moderada",
  65: "Lluvia fuerte",
  71: "Nieve ligera",
  80: "Chubascos aislados",
  81: "Chubascos moderados",
  82: "Chubascos fuertes",
  95: "Tormenta eléctrica",
};

export async function fetchLiveWeather(city: string) {
  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=es&format=json`,
      { signal: AbortSignal.timeout(5000) },
    );
    if (!geoRes.ok) throw new Error("Geocoding failed");
    const geoJson = (await geoRes.json()) as {
      results?: Array<{ name: string; country?: string; latitude: number; longitude: number; timezone?: string }>;
    };
    const place = geoJson.results?.[0];
    if (!place) {
      return { ok: false, error: `No encontré coordenadas para "${city}".` };
    }

    const wxRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`,
      { signal: AbortSignal.timeout(5000) },
    );
    if (!wxRes.ok) throw new Error("Forecast failed");
    const wxJson = (await wxRes.json()) as {
      current?: {
        temperature_2m: number;
        apparent_temperature: number;
        relative_humidity_2m: number;
        wind_speed_10m: number;
        weather_code: number;
        time: string;
      };
    };
    const c = wxJson.current;
    if (!c) return { ok: false, error: "Sin datos meteorológicos actuales." };

    return {
      ok: true,
      city: place.name,
      country: place.country ?? "",
      temperatureC: c.temperature_2m,
      feelsLikeC: c.apparent_temperature,
      humidityPct: c.relative_humidity_2m,
      windKmh: c.wind_speed_10m,
      condition: WMO_DESCRIPTIONS[c.weather_code] ?? "Condición variable",
      observedAt: c.time,
      source: "Open-Meteo (datos en tiempo real)",
    };
  } catch {
    return {
      ok: false,
      error: `En este momento no pude consultar el servicio meteorológico en vivo para ${city}.`,
    };
  }
}

export async function searchDocsAndWeb(query: string, limit = 4) {
  const results: Array<{ title: string; technology: string; version: string; snippet: string; url: string; score: number }> = [];

  try {
    const embedding = computeLocalEmbedding(query);
    const similarity = sql<number>`1 - (${cosineDistance(docChunk.embedding, embedding)})`;
    const rows = await db
      .select({
        title: docChunk.title,
        technology: docChunk.technology,
        versionLabel: docChunk.versionLabel,
        content: docChunk.content,
        sourceUrl: docChunk.sourceUrl,
        score: similarity,
      })
      .from(docChunk)
      .orderBy(desc(similarity))
      .limit(limit);

    for (const row of rows) {
      results.push({
        title: row.title,
        technology: row.technology,
        version: row.versionLabel,
        snippet: row.content.slice(0, 420),
        url: row.sourceUrl,
        score: Number((row.score ?? 0).toFixed(3)),
      });
    }
  } catch {
    // Continue to live web summary fallback
  }

  let webSummary: string | null = null;
  try {
    const wikiRes = await fetch(
      `https://es.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query.trim().split(/\s+/).slice(0, 4).join(" "))}`,
      { signal: AbortSignal.timeout(4000) },
    );
    if (wikiRes.ok) {
      const data = (await wikiRes.json()) as { extract?: string; content_urls?: { desktop?: { page?: string } } };
      if (data.extract) {
        webSummary = data.extract.slice(0, 450);
      }
    }
  } catch {
    // Optional external enrichment
  }

  return { docs: results, webSummary };
}

export function createAlisTools(userId: string | null) {
  return {
    getLiveWeather: tool({
      description: "Obtiene el clima actual en tiempo real para cualquier ciudad (por ejemplo: Montevideo, Uruguay).",
      inputSchema: z.object({
        city: z.string().min(2).describe("Nombre de la ciudad"),
      }),
      execute: async ({ city }) => fetchLiveWeather(city),
    }),
    searchLiveWebAndDocs: tool({
      description:
        "Busca en la base de documentación oficial curada de TobIA's Core (pgvector) y en fuentes web públicas para responder dudas técnicas o generales actualizadas.",
      inputSchema: z.object({
        query: z.string().min(2).describe("Consulta técnica o tema a buscar"),
      }),
      execute: async ({ query }) => searchDocsAndWeb(query, 4),
    }),
    getStudentContext: tool({
      description: "Consulta el perfil, progreso del bootcamp, proyectos y emprendimientos activos del usuario actual.",
      inputSchema: z.object({}),
      execute: async () => {
        if (!userId) return { authenticated: false };
        const [profile] = await db.select().from(userProfile).where(eq(userProfile.userId, userId)).limit(1);
        const completedLessons = await db
          .select({ id: userLessonProgress.id })
          .from(userLessonProgress)
          .where(eq(userLessonProgress.userId, userId));
        const projects = await db
          .select({ title: userProject.title, status: userProject.status })
          .from(userProject)
          .where(eq(userProject.userId, userId));
        const ventures = await db
          .select({ name: venture.name, status: venture.status, selectedTrack: venture.selectedTrack })
          .from(venture)
          .where(eq(venture.userId, userId));

        return {
          authenticated: true,
          alias: profile?.alias ?? "Builder",
          targetRole: profile?.targetRole ?? "Full Stack",
          experienceLevel: profile?.experienceLevel ?? "Estudiante universitario",
          weeklyHours: profile?.weeklyHours ?? 12,
          completedLessonsCount: completedLessons.length,
          projects,
          ventures,
        };
      },
    }),
  };
}
