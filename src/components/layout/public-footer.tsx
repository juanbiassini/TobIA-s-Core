import Link from "next/link";
import { PhoenixLogo } from "@/components/brand/phoenix-logo";

export function PublicFooter() {
  return (
    <footer className="border-t border-border/70 bg-card/40">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <PhoenixLogo size={34} subtitle="Engineering & Ventures" />
            <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
              Ecosistema integral para formar ingenieros Full-Stack &amp; Applied AI de estándar internacional, construir
              un portafolio verificable y lanzar emprendimientos sostenibles guiados por evidencia real.
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">Plataforma</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/program" className="hover:text-foreground">
                  Programa 2027
                </Link>
              </li>
              <li>
                <Link href="/p/demo-architect" className="hover:text-foreground">
                  Ejemplo de Portafolio
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-foreground">
                  Crear cuenta
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-foreground">
                  Iniciar sesión
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">Legal</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/terms" className="hover:text-foreground">
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-foreground">
                  Política de Privacidad
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <span>© 2026–2027 TobIA&apos;s Core. Todos los derechos reservados.</span>
          <span>Diseñado para aprender, construir y escalar con rigor técnico.</span>
        </div>
      </div>
    </footer>
  );
}
