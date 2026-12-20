import Link from "next/link";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";

export const metadata = {
  title: "Política de Privacidad",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight">Política de Privacidad</h1>
        <p className="mt-2 text-sm text-muted-foreground">Última actualización: diciembre de 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-7 text-foreground/85">
          <section>
            <h2 className="text-lg font-semibold text-foreground">1. Datos que recopilamos</h2>
            <p className="mt-2">
              Recopilamos únicamente los datos necesarios para operar tu cuenta: nombre, correo electrónico, perfil
              profesional opcional (país, bio, enlaces sociales, CV), progreso del bootcamp, evaluaciones, notas y los
              emprendimientos que vos decidas registrar.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground">2. Seguridad y cifrado</h2>
            <p className="mt-2">
              Las contraseñas se almacenan con hash seguro mediante Better Auth. Las claves API personales (BYOK) se
              cifran en reposo con AES-256-GCM y vector de inicialización único. Aplicamos rate limiting en servidor y
              autenticación de dos pasos (TOTP) opcional.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground">3. Uso de proveedores de IA</h2>
            <p className="mt-2">
              Cuando interactuás con Alis, el Revisor de Código, el Simulador de Entrevistas o el Auditor de
              Emprendimientos, únicamente se envía el contexto indispensable para responder tu solicitud al proveedor
              configurado (Gemini o tu clave BYOK).
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground">4. Control total y portabilidad</h2>
            <p className="mt-2">
              Podés exportar tu CV en PDF, tus notas en Markdown, ocultar tu portafolio público en cualquier momento o
              revocar tus sesiones activas desde la sección de Configuración.
            </p>
          </section>
        </div>

        <div className="mt-10">
          <Link href="/register" className="text-sm font-medium text-primary hover:underline">
            ← Volver al registro
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
