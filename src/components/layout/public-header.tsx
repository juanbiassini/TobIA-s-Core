"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LayoutDashboard, Menu, X } from "lucide-react";
import * as React from "react";
import { PhoenixLogo } from "@/components/brand/phoenix-logo";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

const NAV_LINKS = [
  { href: "/program", label: "Programa" },
  { href: "/#skill-tree", label: "Skill Tree" },
  { href: "/#laboratorio", label: "Laboratorio IA" },
  { href: "/#portafolio", label: "Portafolio" },
  { href: "/#ventures", label: "Emprendimientos" },
];

export function PublicHeader() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const { data: session, isPending } = authClient.useSession();
  const isLoggedIn = !isPending && Boolean(session?.user);

  React.useEffect(() => {
    if (!isLoggedIn || typeof window === "undefined") return;
    if (window.location.pathname !== "/") return;
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.matchMedia("(display-mode: fullscreen)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true ||
      new URLSearchParams(window.location.search).get("pwa") === "1";
    if (isStandalone) {
      router.replace("/dashboard");
    }
  }, [isLoggedIn, router]);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 pt-[env(safe-area-inset-top,0px)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0">
          <PhoenixLogo size={34} subtitle="Full-Stack & AI Core" />
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <ThemeToggle />
          {isLoggedIn ? (
            <Button asChild className="bg-primary text-primary-foreground shadow-sm shadow-primary/30 hover:bg-primary/90">
              <Link href="/dashboard">
                <LayoutDashboard className="mr-1.5 h-4 w-4" />
                Ir a mi Panel
              </Link>
            </Button>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link href="/login">Iniciar sesión</Link>
              </Button>
              <Button asChild className="bg-primary text-primary-foreground shadow-sm shadow-primary/30 hover:bg-primary/90">
                <Link href="/register">
                  Crear cuenta
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Abrir menú"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-border bg-background px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-1.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
              {isLoggedIn ? (
                <Button asChild className="h-11">
                  <Link href="/dashboard" onClick={() => setOpen(false)}>
                    <LayoutDashboard className="mr-1.5 h-4 w-4" />
                    Ir a mi Panel
                  </Link>
                </Button>
              ) : (
                <>
                  <Button variant="outline" asChild className="h-11">
                    <Link href="/login" onClick={() => setOpen(false)}>
                      Iniciar sesión
                    </Link>
                  </Button>
                  <Button asChild className="h-11">
                    <Link href="/register" onClick={() => setOpen(false)}>
                      Crear cuenta
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
