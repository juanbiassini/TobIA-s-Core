import { AcceleratorClient } from "@/components/bootcamp/accelerator-client";
import { requireUser } from "@/lib/session";

export const metadata = { title: "AI Accelerator — Auditoría y Prompting" };

export default async function BootcampAcceleratorPage() {
  await requireUser();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          AI-Assisted Engineering
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">AI Accelerator: Auditoría &amp; Prompting</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Entrená tu ojo crítico auditando código vulnerable generado por IA y utilizá flujos de prompting de nivel
          senior para acelerar sin perder calidad.
        </p>
      </div>

      <AcceleratorClient />
    </div>
  );
}
