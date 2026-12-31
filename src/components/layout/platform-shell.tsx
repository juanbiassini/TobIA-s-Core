"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookMarked,
  BookOpen,
  CalendarRange,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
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
  Search,
  Settings,
  ShieldAlert,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AlisFloatingWidget } from "@/components/alis/alis-floating-widget";
import { PhoenixLogo } from "@/components/brand/phoenix-logo";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { StreakBadge } from "@/components/layout/streak-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import type { StreakState } from "@/lib/streak";
import { cn } from "@/lib/utils";

interface PlatformShellProps {
  user: {
    name: string;
    email: string;
    username: string | null;
    image: string | null;
    alias: string;
    targetRole: string;
    weeklyHours: number;
  };
  streak: StreakState;
  children: React.ReactNode;
}

const NAV_GROUPS = [
  {
    title: "Principal",
    items: [
      { href: "/dashboard", label: "Panel General", icon: LayoutDashboard },
      { href: "/notes", label: "Cuaderno Técnico", icon: NotebookPen },
    ],
  },
  {
    title: "Bootcamp 2027",
    items: [
      { href: "/bootcamp", label: "Plan Semanal y Fases", icon: GraduationCap },
      { href: "/bootcamp/skill-tree", label: "Skill Tree", icon: GitBranch },
      { href: "/bootcamp/projects", label: "Fábrica de Proyectos", icon: FolderGit2 },
      { href: "/bootcamp/lab", label: "Lab & Code Review", icon: Code2 },
      { href: "/bootcamp/accelerator", label: "AI Accelerator", icon: ShieldAlert },
      { href: "/bootcamp/docs", label: "Docs RAG & Deltas", icon: BookMarked },
      { href: "/bootcamp/interviews", label: "Entrevistas Técnicas", icon: Mic },
      { href: "/bootcamp/cv", label: "CV ATS (1 Página)", icon: FileText },
    ],
  },
  {
    title: "Emprendimiento & Programa",
    items: [
      { href: "/ventures", label: "Venture Builder", icon: Rocket },
      { href: "/program", label: "Programa Público", icon: BookOpen },
    ],
  },
];

const ROUTE_LABELS: Record<string, string> = {
  dashboard: "Panel General",
  bootcamp: "Plan Semanal",
  lessons: "Lección",
  exams: "Evaluación",
  "skill-tree": "Skill Tree",
  projects: "Proyectos",
  lab: "Laboratorio",
  accelerator: "AI Accelerator",
  docs: "Documentación RAG",
  interviews: "Entrevistas",
  cv: "CV ATS",
  ventures: "Venture Builder",
  notes: "Cuaderno",
  settings: "Perfil y Seguridad",
};

function getBreadcrumbs(pathname: string): Array<{ label: string; href: string }> {
  const parts = pathname.split("/").filter(Boolean);
  const crumbs: Array<{ label: string; href: string }> = [];
  let acc = "";
  for (const part of parts) {
    acc += `/${part}`;
    const label =
      ROUTE_LABELS[part] ??
      part
        .replace(/-/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase())
        .slice(0, 28);
    crumbs.push({ label, href: acc });
  }
  return crumbs.slice(0, 3);
}

export function PlatformShell({ user, streak, children }: PlatformShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [cmdOpen, setCmdOpen] = React.useState(false);

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCmdOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const breadcrumbs = React.useMemo(() => getBreadcrumbs(pathname), [pathname]);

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

  const handleCopyPortfolioUrl = async () => {
    if (!user.username) return;
    const url = `${window.location.origin}/p/${user.username}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Enlace público del portafolio copiado.");
    } catch {
      toast.error(`No se pudo copiar. URL: ${url}`);
    }
  };

  const navigateFromCmd = (href: string) => {
    setCmdOpen(false);
    router.push(href);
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
            <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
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
                      "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
                      active
                        ? "bg-primary/14 text-primary ring-1 ring-primary/25"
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

      <div className="border-t border-sidebar-border p-3">
        <Link
          href="/bootcamp"
          onClick={onNavigate}
          className="flex items-center justify-between rounded-lg border border-sky-500/25 bg-sky-500/8 px-3 py-2 text-[11px] font-medium text-sky-400 transition-colors hover:bg-sky-500/15"
        >
          <span className="flex items-center gap-1.5">
            <CalendarRange className="h-3.5 w-3.5" />
            Plan activo
          </span>
          <span className="font-mono font-bold tabular-nums">{user.weeklyHours} h/sem</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh flex bg-background">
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
        <header className="sticky top-0 z-30 flex min-h-14 items-center justify-between gap-2 border-b border-border/70 bg-background/85 px-3 pt-[env(safe-area-inset-top,0px)] backdrop-blur-lg sm:gap-3 sm:px-4 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Abrir navegación"
              onClick={() => setMobileOpen(true)}
              className="h-9 w-9 shrink-0 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </Button>

            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
              {breadcrumbs.map((crumb, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={crumb.href}>
                    {idx > 0 ? <ChevronRight className="h-3.5 w-3.5 opacity-50" /> : null}
                    {isLast ? (
                      <span className="truncate font-semibold text-foreground">{crumb.label}</span>
                    ) : (
                      <Link href={crumb.href} className="truncate transition-colors hover:text-foreground">
                        {crumb.label}
                      </Link>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>

            <span className="truncate text-xs font-semibold text-foreground sm:hidden">
              {breadcrumbs[breadcrumbs.length - 1]?.label ?? "TobIA's Core"}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Mobile Search trigger */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Buscar sección"
              data-testid="mobile-search-trigger"
              onClick={() => setCmdOpen(true)}
              className="h-9 w-9 shrink-0 md:hidden"
            >
              <Search className="h-4 w-4" />
            </Button>

            {/* Command Palette trigger */}
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              data-testid="command-palette-trigger"
              className="hidden h-8 items-center gap-2 rounded-lg border border-border/80 bg-muted/40 px-2.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground md:inline-flex"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Buscar sección...</span>
              <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px]">
                Ctrl K
              </kbd>
            </button>

            <StreakBadge streak={streak} />

            <ThemeToggle />

            {/* Top-right Profile & Account Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  data-testid="user-profile-menu-trigger"
                  aria-label="Menú de perfil y cuenta"
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-border/80 bg-card/80 pl-1 pr-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Avatar className="h-7 w-7 border border-border/70">
                    <AvatarImage src={user.image ?? undefined} alt={user.name} className="object-cover" />
                    <AvatarFallback className="bg-primary/15 text-[11px] font-bold text-primary">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-[110px] truncate sm:inline">{user.alias}</span>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={8} className="w-64 p-1.5">
                <DropdownMenuLabel className="px-2.5 py-2 font-normal">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="h-9 w-9 border border-border">
                      <AvatarImage src={user.image ?? undefined} alt={user.name} className="object-cover" />
                      <AvatarFallback className="bg-primary/15 text-xs font-bold text-primary">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{user.name || user.alias}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-sky-500/25 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-400">
                    <span className="truncate">{user.targetRole}</span>
                    <span>·</span>
                    <span className="font-mono tabular-nums">{user.weeklyHours} h/sem</span>
                  </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <DropdownMenuGroup>
                  <DropdownMenuItem asChild className="cursor-pointer py-2">
                    <Link href="/settings">
                      <Settings className="h-4 w-4 text-muted-foreground" />
                      <span>Perfil y Seguridad</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer py-2">
                    <Link href="/bootcamp/cv">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span>CV ATS (1 Página)</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer py-2">
                    <Link href="/bootcamp">
                      <CalendarRange className="h-4 w-4 text-muted-foreground" />
                      <span>Plan Semanal ({user.weeklyHours} h/sem)</span>
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuGroup>

                {user.username ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <DropdownMenuItem asChild className="cursor-pointer py-2">
                        <Link href={`/p/${user.username}`} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4 text-primary" />
                          <span>Ver portafolio público</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() => {
                          void handleCopyPortfolioUrl();
                        }}
                        className="cursor-pointer py-2"
                      >
                        <Copy className="h-4 w-4 text-muted-foreground" />
                        <span>Copiar enlace del portafolio</span>
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </>
                ) : null}

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  variant="destructive"
                  data-testid="profile-menu-logout"
                  onSelect={() => {
                    void handleLogout();
                  }}
                  className="cursor-pointer py-2"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Cerrar sesión</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 px-3.5 pt-4 pb-24 sm:px-6 sm:pt-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>

      {/* Native-style Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navegación principal móvil"
        data-testid="mobile-bottom-nav"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/95 backdrop-blur-xl lg:hidden"
        style={{ paddingBottom: "max(0.35rem, env(safe-area-inset-bottom, 0px))" }}
      >
        <div className="grid grid-cols-5">
          {[
            {
              href: "/dashboard",
              label: "Panel",
              icon: LayoutDashboard,
              active: pathname === "/dashboard",
            },
            {
              href: "/bootcamp",
              label: "Plan",
              icon: GraduationCap,
              active:
                pathname === "/bootcamp" ||
                pathname.startsWith("/bootcamp/lessons") ||
                pathname.startsWith("/bootcamp/exams") ||
                pathname.startsWith("/bootcamp/skill-tree"),
            },
            {
              href: "/bootcamp/projects",
              label: "Proyectos",
              icon: FolderGit2,
              active: pathname === "/bootcamp/projects" || pathname.startsWith("/bootcamp/projects/"),
            },
            {
              href: "/ventures",
              label: "Ventures",
              icon: Rocket,
              active: pathname === "/ventures" || pathname.startsWith("/ventures/"),
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={cn(
                  "flex min-h-[52px] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-semibold transition-colors",
                  item.active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className={cn("h-5 w-5", item.active && "scale-105")} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            aria-label="Más secciones"
            onClick={() => setMobileOpen(true)}
            className={cn(
              "flex min-h-[52px] flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-semibold transition-colors",
              mobileOpen ||
                pathname.startsWith("/notes") ||
                pathname.startsWith("/bootcamp/lab") ||
                pathname.startsWith("/bootcamp/accelerator") ||
                pathname.startsWith("/bootcamp/docs") ||
                pathname.startsWith("/bootcamp/interviews") ||
                pathname.startsWith("/bootcamp/cv") ||
                pathname.startsWith("/settings")
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Menu className="h-5 w-5" />
            <span>Más</span>
          </button>
        </div>
      </nav>

      {/* Command Palette Dialog */}
      <CommandDialog
        open={cmdOpen}
        onOpenChange={setCmdOpen}
        title="Navegación rápida"
        description="Buscá secciones, herramientas o acciones del espacio de trabajo."
      >
        <Command>
          <CommandInput placeholder="Ir a lecciones, CV, Venture Builder, ajustes..." />
          <CommandList>
            <CommandEmpty>No se encontraron resultados.</CommandEmpty>
            {NAV_GROUPS.map((group, idx) => (
              <React.Fragment key={group.title}>
                {idx > 0 ? <CommandSeparator /> : null}
                <CommandGroup heading={group.title}>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <CommandItem
                        key={item.href}
                        value={item.label}
                        onSelect={() => navigateFromCmd(item.href)}
                        className="cursor-pointer gap-2.5"
                      >
                        <Icon className="h-4 w-4 text-primary" />
                        <span>{item.label}</span>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </React.Fragment>
            ))}
            <CommandSeparator />
            <CommandGroup heading="Cuenta y Perfil">
              <CommandItem
                value="Perfil y Seguridad ajustes cuenta foto avatar"
                onSelect={() => navigateFromCmd("/settings")}
                className="cursor-pointer gap-2.5"
              >
                <Settings className="h-4 w-4 text-primary" />
                <span>Perfil y Seguridad</span>
              </CommandItem>
              {user.username ? (
                <CommandItem
                  value="Abrir mi portafolio publico compartir"
                  onSelect={() => {
                    setCmdOpen(false);
                    window.open(`/p/${user.username}`, "_blank", "noopener,noreferrer");
                  }}
                  className="cursor-pointer gap-2.5"
                >
                  <ExternalLink className="h-4 w-4 text-sky-400" />
                  <span>Abrir portafolio público (/p/{user.username})</span>
                </CommandItem>
              ) : null}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>

      {/* Omnipresent draggable Alis */}
      <AlisFloatingWidget />
    </div>
  );
}
