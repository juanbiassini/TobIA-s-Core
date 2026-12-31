import Image from "next/image";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { venture } from "@/db/schema";
import { VenturesListClient } from "@/components/ventures/ventures-list-client";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Estudio de Emprendimientos — 13 Categorías Globales" };

export default async function VenturesPage() {
  const session = await requireUser();
  const list = await db
    .select({
      id: venture.id,
      name: venture.name,
      tagline: venture.tagline,
      ideaSummary: venture.ideaSummary,
      targetMarket: venture.targetMarket,
      founderSkills: venture.founderSkills,
      capitalAvailable: venture.capitalAvailable,
      weeklyHours: venture.weeklyHours,
      archetype: venture.archetype,
      intakeAnswers: venture.intakeAnswers,
      selectedTrack: venture.selectedTrack,
      estimatedMonthsToLaunch: venture.estimatedMonthsToLaunch,
      status: venture.status,
    })
    .from(venture)
    .where(eq(venture.userId, session.user.id))
    .orderBy(desc(venture.updatedAt));

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card">
        <Image
          src="/images/ventures/venture-cover.jpg"
          alt="Venture Builder Studio"
          width={1200}
          height={420}
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1120] via-[#0B1120]/88 to-[#0B1120]/55" />
        <div className="relative z-10 flex min-h-44 flex-col justify-center p-5 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
            Venture Builder Adaptativo · 13 Categorías Globales
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Estudio de Emprendimientos
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-300">
            Cubre software SaaS, YouTube/media, e-commerce, apps y videojuegos, marketplaces, hardware/IoT, salud y
            bienestar, arte y eventos, impacto social/agro, agencias, educación, comercio físico o ideas personalizadas.
            Editá, eliminá o regenerá cualquier plan desde cero cuando tu idea evolucione.
          </p>
        </div>
      </div>

      <VenturesListClient initialVentures={list} />
    </div>
  );
}
