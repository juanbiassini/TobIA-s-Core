import Link from "next/link";
import { PublicHeader } from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";

export const metadata = {
  title: "Términos y Condiciones",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <PublicHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight">Términos y Condiciones de Uso</h1>
        <p className="mt-2 text-sm text-muted-foreground">Última actualización: diciembre de 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-7 text-foreground/85">
          <section>
            <h2 className="text-lg font-semibold text-foreground">1. Objeto de la plataforma</h2>
            <p className="mt-2">
              TobIA&apos;s Core es un ecosistema educativo y de productividad orientado a la formación en ingeniería de
              software Full-Stack &amp; Applied AI, la gestión de portafolios profesionales y la planificación estructurada
              de emprendimientos.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground">2. Cuenta y seguridad</h2>
            <p className="mt-2">
              Sos responsable de mantener la confidencialidad de tus credenciales, códigos 2FA y cualquier clave API
              propia (BYOK) que decidas almacenar. Las claves BYOK se cifran en servidor mediante AES-256-GCM y nunca se
              exponen en texto plano.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground">3. Propiedad del contenido generado por el usuario</h2>
            <p className="mt-2">
              Todo código, proyecto, CV, nota, evidencia y plan de emprendimiento que cargues o generes en tu cuenta te
              pertenece exclusivamente. Al activar tu portafolio público (`/p/[username]`), autorizás su visualización
              pública únicamente respecto a los elementos marcados como visibles.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground">4. Uso aceptable y límites de IA</h2>
            <p className="mt-2">
              No se permite el uso automatizado abusivo, la creación de cuentas con correos temporales desechables ni el
              intento de eludir controles de seguridad. Las respuestas generadas por modelos de IA son apoyo pedagógico
              y estratégico, y deben validarse antes de decisiones críticas legales, financieras o médicas.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-foreground">5. Modificaciones</h2>
            <p className="mt-2">
              Podemos actualizar estos términos para reflejar mejoras técnicas o requisitos regulatorios. El uso
              continuado de TobIA&apos;s Core tras la publicación implica su aceptación.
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
