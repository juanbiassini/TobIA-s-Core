"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  Award,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Flame,
  Globe,
  GraduationCap,
  MapPin,
} from "lucide-react";
import type { CvData, SocialLinks } from "@/db/schema";
import { PhoenixLogo } from "@/components/brand/phoenix-logo";
import { CopyPortfolioButton } from "@/components/common/copy-portfolio-button";
import { TechBadge, TechIcon } from "@/components/common/tech-icon";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface PortfolioProjectItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  stack: string[];
  repoUrl: string | null;
  demoUrl: string | null;
  architectureSummary: string | null;
  isExternal: boolean;
}

interface PortfolioProps {
  username: string;
  name: string;
  headline: string;
  experienceLevel: string;
  country: string;
  bio: string;
  avatarUrl: string | null;
  socialLinks: SocialLinks;
  cv: CvData;
  completedProjects: PortfolioProjectItem[];
  inProgressProjects: PortfolioProjectItem[];
  certifications: string[];
  stats: {
    completedLessons: number;
    totalLessons: number;
    passedAssessmentsCount: number;
    currentStreak: number;
  };
}

function ProjectCard({
  proj,
  idx,
  variant,
}: {
  proj: PortfolioProjectItem;
  idx: number;
  variant: "completed" | "in_progress";
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35, delay: idx * 0.05 }}
      className="flex flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/50"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-xl font-bold tracking-tight">{proj.title}</h3>
        {variant === "completed" ? (
          <Badge variant="outline" className="shrink-0 border-emerald-500/35 bg-emerald-500/10 text-emerald-400">
            <CheckCircle2 className="mr-1 h-3 w-3" />
            {proj.isExternal ? "Externo" : "Completado"}
          </Badge>
        ) : (
          <Badge variant="outline" className="shrink-0 border-sky-500/35 bg-sky-500/10 text-sky-400">
            <Clock className="mr-1 h-3 w-3" />
            En desarrollo
          </Badge>
        )}
      </div>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{proj.tagline}</p>

      {proj.architectureSummary ? (
        <p className="mt-3 rounded-xl border border-border/60 bg-background/50 p-3 text-xs leading-5 text-foreground/85">
          <strong className="text-foreground">Arquitectura:</strong> {proj.architectureSummary}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-1.5">
        {proj.stack.map((tech) => (
          <TechBadge key={tech} name={tech} />
        ))}
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-border/60 pt-4 mt-5">
        {proj.demoUrl ? (
          <Button size="sm" asChild>
            <a href={proj.demoUrl} target="_blank" rel="noopener noreferrer">
              Ver Demo
              <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
            </a>
          </Button>
        ) : null}
        {proj.repoUrl ? (
          <Button size="sm" variant="outline" asChild>
            <a href={proj.repoUrl} target="_blank" rel="noopener noreferrer">
              <TechIcon name="github" size={14} colored={false} className="mr-1.5" />
              Código
              <ExternalLink className="ml-1 h-3 w-3" />
            </a>
          </Button>
        ) : null}
      </div>
    </motion.article>
  );
}

export function PublicPortfolioClient({
  username,
  name,
  headline,
  experienceLevel,
  country,
  bio,
  avatarUrl,
  socialLinks,
  cv,
  completedProjects,
  inProgressProjects,
  certifications,
  stats,
}: PortfolioProps) {
  const socials = [
    { key: "github", label: "GitHub", href: socialLinks.github },
    { key: "linkedin", label: "LinkedIn", href: socialLinks.linkedin },
    { key: "x", label: "X", href: socialLinks.x },
    {
      key: "whatsapp",
      label: "WhatsApp",
      href: socialLinks.whatsapp
        ? socialLinks.whatsapp.startsWith("http")
          ? socialLinks.whatsapp
          : `https://wa.me/${socialLinks.whatsapp.replace(/[^\d]/g, "")}`
        : undefined,
    },
    {
      key: "telegram",
      label: "Telegram",
      href: socialLinks.telegram
        ? socialLinks.telegram.startsWith("http")
          ? socialLinks.telegram
          : `https://t.me/${socialLinks.telegram.replace(/^@/, "")}`
        : undefined,
    },
    { key: "website", label: "Web", href: socialLinks.website },
  ].filter((s) => Boolean(s.href));

  const statusPill =
    completedProjects.length > 0
      ? `${country} · ${completedProjects.length} proyecto${completedProjects.length === 1 ? "" : "s"} completado${completedProjects.length === 1 ? "" : "s"}`
      : inProgressProjects.length > 0
        ? `${country} · ${inProgressProjects.length} proyecto${inProgressProjects.length === 1 ? "" : "s"} en desarrollo`
        : `${country} · ${experienceLevel || "Perfil técnico verificable"}`;

  const lessonPct =
    stats.totalLessons > 0 ? Math.round((stats.completedLessons / stats.totalLessons) * 100) : 0;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Standalone top nav accessible publicly without login */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link href={`/p/${username}`} className="flex min-w-0 items-center gap-2 font-display font-bold tracking-tight">
            <PhoenixLogo size={28} withWordmark={false} />
            <span className="truncate">{name}</span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <CopyPortfolioButton
              username={username}
              label="Copiar enlace público"
              testId="copy-portfolio-url"
            />
            <ThemeToggle />
            <Button size="sm" asChild className="hidden sm:inline-flex">
              <a href={`/api/cv/pdf?username=${encodeURIComponent(username)}`} target="_blank" rel="noopener noreferrer">
                <Download className="mr-1.5 h-3.5 w-3.5" />
                CV PDF (1 página)
              </a>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="grid items-center gap-10 lg:grid-cols-12"
        >
          <div className="space-y-5 lg:col-span-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-sky-400">
              <MapPin className="h-3.5 w-3.5" />
              {statusPill}
            </div>

            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              {name}
            </h1>
            <p className="text-xl font-semibold text-primary sm:text-2xl">{headline}</p>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground">{bio || cv.summary}</p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {socials.map((s) => (
                <a
                  key={s.key}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-medium transition-colors hover:border-primary/50 hover:text-primary"
                >
                  {s.key === "website" ? <Globe className="h-3.5 w-3.5" /> : <TechIcon name={s.key} size={14} />}
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          <div className="flex justify-start lg:col-span-4 lg:justify-end">
            <Avatar className="h-44 w-44 rounded-3xl border-2 border-primary/40 shadow-2xl shadow-primary/20">
              <AvatarImage src={avatarUrl ?? undefined} alt={name} className="object-cover" />
              <AvatarFallback className="rounded-3xl bg-primary/15 text-4xl font-bold text-primary">
                {name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>
        </motion.section>

        {/* Realistic Projects or Honest Progress */}
        {completedProjects.length > 0 ? (
          <section id="proyectos-construidos" className="space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                Proyectos Verificados
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold tracking-tight">Proyectos Construidos</h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {completedProjects.map((proj, idx) => (
                <ProjectCard key={proj.id} proj={proj} idx={idx} variant="completed" />
              ))}
            </div>
          </section>
        ) : null}

        {inProgressProjects.length > 0 ? (
          <section id="proyectos-en-desarrollo" className="space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
                Trabajo en Curso
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold tracking-tight">
                Proyectos en Desarrollo Activo
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {inProgressProjects.map((proj, idx) => (
                <ProjectCard key={proj.id} proj={proj} idx={idx} variant="in_progress" />
              ))}
            </div>
          </section>
        ) : null}

        {completedProjects.length === 0 && inProgressProjects.length === 0 ? (
          <section
            id="progreso-verificado"
            className="rounded-2xl border border-border bg-card p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
                  Estado Transparente
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">
                  Progreso Técnico y Competencias Verificadas
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
                  Este perfil refleja únicamente avances reales y verificables. Aún no se publicaron proyectos marcados
                  como en desarrollo o completados.
                </p>
              </div>
              {stats.currentStreak > 0 ? (
                <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-amber-400">
                  <Flame className="mr-1 h-3.5 w-3.5 fill-amber-400 text-orange-500" />
                  Racha actual: {stats.currentStreak} {stats.currentStreak === 1 ? "día" : "días"}
                </Badge>
              ) : null}
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-border/70 bg-background/50 p-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Lecciones completadas</span>
                  <GraduationCap className="h-4 w-4 text-primary" />
                </div>
                <p className="mt-2 font-display text-2xl font-bold tabular-nums">
                  {stats.completedLessons} / {stats.totalLessons}
                </p>
                <Progress value={lessonPct} className="mt-2.5 h-2" />
              </div>

              <div className="rounded-xl border border-border/70 bg-background/50 p-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Evaluaciones aprobadas</span>
                  <Award className="h-4 w-4 text-emerald-400" />
                </div>
                <p className="mt-2 font-display text-2xl font-bold tabular-nums">
                  {stats.passedAssessmentsCount}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">Quizzes y exámenes verificados</p>
              </div>

              <div className="rounded-xl border border-border/70 bg-background/50 p-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Nivel declarado</span>
                  <CheckCircle2 className="h-4 w-4 text-sky-400" />
                </div>
                <p className="mt-2 font-display text-base font-bold text-foreground">
                  {experienceLevel || "En formación"}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Actualización automática al avanzar</p>
              </div>
            </div>
          </section>
        ) : null}

        {/* Interactive CV */}
        <section id="cv" className="grid gap-8 rounded-2xl border border-border bg-card p-6 sm:p-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">Trayectoria</p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">CV Interactivo</h2>
            </div>

            {cv.experience.length > 0 ? (
              <div className="space-y-5">
                {cv.experience.map((exp) => (
                  <div key={exp.id} className="border-l-2 border-primary/50 pl-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-bold text-foreground">{exp.role}</h3>
                      <span className="font-mono text-xs text-muted-foreground">{exp.period}</span>
                    </div>
                    <p className="text-sm font-medium text-sky-400">
                      {exp.company}
                      {exp.location ? ` · ${exp.location}` : ""}
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-muted-foreground">
                      {exp.bullets.filter(Boolean).map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{cv.summary}</p>
            )}
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">Stack &amp; Skills</h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {cv.skills.map((skill) => (
                  <TechBadge key={skill} name={skill} />
                ))}
              </div>
            </div>

            {certifications.length > 0 ? (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
                  Insignias &amp; Certificaciones Verificadas
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-foreground/90">
                  {certifications.map((cert, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 rounded-lg border border-border/60 bg-background/40 px-3 py-2"
                    >
                      <Award className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <span>{cert}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <Button asChild className="w-full">
              <a href={`/api/cv/pdf?username=${encodeURIComponent(username)}`} target="_blank" rel="noopener noreferrer">
                <Download className="mr-2 h-4 w-4" />
                Descargar CV ATS en PDF (1 página)
              </a>
            </Button>
          </div>
        </section>
      </main>

      <footer className="mt-16 border-t border-border/60 py-8 text-center text-xs text-muted-foreground">
        Portafolio público verificable en{" "}
        <Link href="/" className="font-semibold text-primary hover:underline">
          TobIA&apos;s Core
        </Link>
      </footer>
    </div>
  );
}
