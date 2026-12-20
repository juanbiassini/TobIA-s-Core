import Image from "next/image";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { venture } from "@/db/schema";
import { VenturesListClient } from "@/components/ventures/ventures-list-client";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Estudio de Emprendimientos — Venture Builder" };

export default async function VenturesPage() {
  const session = await requireUser();
  const list = await db
    .select()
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
          className="h-44 w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1120] via-[#0B1120]/85 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
            Venture Builder Continuo
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">Estudio de Emprendimientos</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
            Basado en Lean Canvas, Strategyzer y YC Startup School: 3 rutas viables ($0, capital bajo y acelerada),
            ejecución por módulos, auditoría crítica de evidencias y ciclos perpetuos de mejora.
          </p>
        </div>
      </div>

      <VenturesListClient initialVentures={list} />
    </div>
  );
}
