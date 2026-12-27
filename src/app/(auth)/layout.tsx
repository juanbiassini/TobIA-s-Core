import Link from "next/link";
import Image from "next/image";
import { PhoenixLogo } from "@/components/brand/phoenix-logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-between px-4 py-8 sm:px-8 lg:px-12">
        <div>
          <Link href="/">
            <PhoenixLogo size={34} subtitle="Full-Stack & AI Core" />
          </Link>
        </div>
        <div className="mx-auto my-8 w-full max-w-md">{children}</div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>© 2026–2027 TobIA&apos;s Core</span>
          <div className="flex gap-4">
            <Link href="/terms" className="hover:text-foreground">
              Términos
            </Link>
            <Link href="/privacy" className="hover:text-foreground">
              Privacidad
            </Link>
          </div>
        </div>
      </div>

      <div className="relative hidden overflow-hidden border-l border-border bg-[#070B14] lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 opacity-60">
          <Image
            src="/images/landing/hero-visual.jpg"
            alt="TobIA's Core Ecosystem"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/65 to-[#070B14]/40" />
        </div>
        <div className="relative z-10 max-w-md">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
            Control de acceso y verificación
          </p>
          <h2 className="mt-3 font-heading text-3xl font-bold leading-tight text-white">
            Un entorno integrado para formación técnica, portafolio verificable y proyectos.
          </h2>
        </div>
        <div className="relative z-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-white/90">
          <div>
            <p className="text-xl font-bold">5</p>
            <p className="text-xs text-slate-300">Fases técnicas</p>
          </div>
          <div>
            <p className="text-xl font-bold">15</p>
            <p className="text-xs text-slate-300">Lecciones con diagramas</p>
          </div>
          <div>
            <p className="text-xl font-bold">2FA</p>
            <p className="text-xs text-slate-300">OTP + TOTP + BYOK</p>
          </div>
        </div>
      </div>
    </div>
  );
}
