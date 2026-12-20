"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookMarked,
  BookOpen,
  Code2,
  ExternalLink,
  FileText,
  FolderGit2,
  GitBranch,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic,
  NotebookPen,
  Rocket,
  Settings,
  ShieldAlert,
  X,
} from "lucide-react";
import { AlisFloatingWidget } from "@/components/alis/alis-floating-widget";
import { PhoenixLogo } from "@/components/brand/phoenix-logo";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

interface PlatformShellProps {
  user: {
    name: string;
    email: string;
    username: string | null;
    image: string | null;
    alias: string;
    targetRole: string;
  };
  children: React.ReactNode;
}

const NAV_GROUPS = [
  {
    title: "Principal",
    items: [
      { href: "/dashboard", label: "Command Center", icon: LayoutDashboard },
      { href: "/notes", label: "Cuaderno de Notas", icon: NotebookPen },
    ],
  },
  {
    title: "Bootcamp 2027",
    items: [
      { href: "/bootcamp", label: "Temario y Fases", icon: GraduationCap },
      { href: "/bootcamp/skill-tree", label: "Skill Tree", icon: GitBranch },
      { href: "/bootcamp/projects", label: "Fábrica de Proyectos", icon: FolderGit2 },
      { href: "/bootcamp/lab", label: "Lab & Code Review", icon: Code2 },
      { href: "/bootcamp/accelerator", label: "AI Accelerator", icon: ShieldAlert },
      { href: "/bootcamp/docs", label: "Docs RAG & Deltas", icon: BookMarked },
      { href: "/bootcamp/interviews", label: "Entrevistas IA", icon: Mic },
      { href: "/bootcamp/cv", label: "CV ATS (PDF)", icon: FileText },
    ],
  },
  {
    title: "Crecimiento",
    items: [
      { href: "/ventures", label: "Venture Builder", icon: Rocket },
      { href: "/program", label: "Programa Público", icon: BookOpen },
      { href: "/settings", label: "Perfil y Seguridad", icon: Settings },
    ],
  },
];

export function PlatformShell({ user, children }: PlatformShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const initials = (user.alias || user.name || "TC")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  const renderNav = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b border-sidebar-border px-4">
        <Link href="/dashboard" onClick={onNavigate}>
          <PhoenixLogo size={32} subtitle="Core Workspace" />
        </Link>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              {group.title}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/bootcamp"
                    ? pathname === "/bootcamp" || pathname.startsWith("/bootcamp/lessons") || pathname.startsWith("/bootcamp/exams")
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary/15 text-primary"
                        : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-3 space-y-2">
        {user.username ? (
          <Link
            href={`/p/${user.username}`}
            target="_blank"
            onClick={onNavigate}
            className="flex items-center justify-between rounded-lg border border-border/70 bg-card/70 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-primary/50"
          >
            <span className="truncate">Ver mi Portafolio</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-primary" />
          </Link>
        ) : null}

        <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
          <Avatar className="h-8 w-8 border border-border">
            <AvatarImage src={user.image ?? undefined} alt={user.name} />
            <AvatarFallback className="bg-primary/15 text-xs font-bold text-primary">{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-foreground">{user.alias}</p>
            <p className="truncate text-[10px] text-muted-foreground">{user.targetRole}</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            title="Cerrar sesión"
            className="h-7 w-7 text-muted-foreground hover:text-destructive"
          >
            <LogOut className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
        <div className="sticky top-0 h-screen">{renderNav()}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 w-68 max-w-[82vw] border-r border-sidebar-border bg-sidebar shadow-2xl">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Cerrar menú"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3.5 right-3 h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
            {renderNav(() => setMobileOpen(false))}
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border/70 bg-background/85 px-4 backdrop-blur-lg lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Abrir navegación"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <span className="text-xs font-medium text-muted-foreground sm:text-sm">
              Hola, <strong className="text-foreground">{user.alias}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
              <Link href="/bootcamp/cv">
                <FileText className="mr-1.5 h-3.5 w-3.5" />
                CV ATS
              </Link>
            </Button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>

      {/* Omnipresent draggable Alis */}
      <AlisFloatingWidget />
    </div>
  );
}
