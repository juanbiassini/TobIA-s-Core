"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Camera, Download, Loader2, Plus, Save, Sparkles, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import type { CvData } from "@/db/schema";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

async function prepareHighQualityAvatar(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  if (file.type === "image/png" && file.size <= 1_500_000) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const maxDim = 800;
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    // JPEG or PNG required for @react-pdf/renderer compatibility (WebP is unsupported in PDF renderer)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
    if (!blob) return file;
    const baseName = file.name.replace(/\.[^.]+$/, "") || "avatar";
    return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
  } catch {
    return file;
  }
}

export function CvBuilderClient({
  initialCv,
  initialAvatarUrl,
  username,
}: {
  initialCv: CvData;
  initialAvatarUrl: string | null;
  username: string | null;
}) {
  const router = useRouter();
  const [cv, setCv] = React.useState<CvData>({
    ...initialCv,
    showPhotoInPdf: initialCv.showPhotoInPdf !== false,
  });
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(initialAvatarUrl);
  const [skillsInput, setSkillsInput] = React.useState(initialCv.skills.join(", "));
  const [certsInput, setCertsInput] = React.useState(initialCv.certifications.join("\n"));
  const [languagesInput, setLanguagesInput] = React.useState((initialCv.languages ?? []).join(", "));
  const [suggestions, setSuggestions] = React.useState<string[]>([]);
  const [uploading, setUploading] = React.useState(false);
  const [uploadingAvatar, setUploadingAvatar] = React.useState(false);
  const [optimizing, setOptimizing] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  const handleAvatarUpload = async (file: File) => {
    setUploadingAvatar(true);
    try {
      const prepared = await prepareHighQualityAvatar(file);
      const fd = new FormData();
      fd.append("file", prepared);
      fd.append("folder", "avatars");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || "Error subiendo imagen");
      setAvatarUrl(data.url);
      // Persist immediately so the PDF endpoint uses the new photo right away
      await fetch("/api/settings/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarUrl: data.url }),
      });
      toast.success("Foto de perfil actualizada en alta calidad para tu perfil y CV PDF.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo subir la foto.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleImportFile = async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/cv/import", { method: "POST", body: formData });
      const data = (await res.json()) as { cv?: CvData; detectedSkills?: string[]; error?: string };
      if (!res.ok || !data.cv) throw new Error(data.error || "Error importando CV");
      setCv({ ...data.cv, showPhotoInPdf: cv.showPhotoInPdf !== false });
      setSkillsInput(data.cv.skills.join(", "));
      setCertsInput((data.cv.certifications ?? []).join("\n"));
      setLanguagesInput((data.cv.languages ?? []).join(", "));
      toast.success(`CV leído correctamente (${data.detectedSkills?.length ?? 0} skills detectadas).`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No pudimos leer tu archivo.");
    } finally {
      setUploading(false);
    }
  };

  const handleOptimize = async () => {
    setOptimizing(true);
    try {
      const res = await fetch("/api/ai/cv-optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText: cv.rawImportedText }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { cv: CvData; suggestions: string[] };
      setCv({ ...data.cv, showPhotoInPdf: cv.showPhotoInPdf !== false });
      setSkillsInput(data.cv.skills.join(", "));
      setCertsInput((data.cv.certifications ?? []).join("\n"));
      setLanguagesInput((data.cv.languages ?? []).join(", "));
      setSuggestions(data.suggestions);
      toast.success("CV optimizado para filtros ATS y lectura ejecutiva.");
    } catch {
      toast.error("No pudimos optimizar el CV.");
    } finally {
      setOptimizing(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const merged: CvData = {
      ...cv,
      skills: skillsInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      certifications: certsInput
        .split("\n")
        .map((c) => c.trim())
        .filter(Boolean),
      languages: languagesInput
        .split(",")
        .map((l) => l.trim())
        .filter(Boolean),
      showPhotoInPdf: cv.showPhotoInPdf !== false,
    };
    try {
      const res = await fetch("/api/settings/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cvData: merged, avatarUrl }),
      });
      if (!res.ok) throw new Error();
      setCv(merged);
      toast.success("CV guardado. Listo para exportar en 1 página A4.");
      router.refresh();
    } catch {
      toast.error("Error guardando cambios.");
    } finally {
      setSaving(false);
    }
  };

  const addExperience = () => {
    setCv((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          id: `exp-${Date.now()}`,
          role: "",
          company: "",
          period: "2024 – Presente",
          bullets: [""],
        },
      ],
    }));
  };

  const addEducation = () => {
    setCv((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id: `edu-${Date.now()}`,
          degree: "",
          institution: "",
          period: "2024 – 2027",
        },
      ],
    }));
  };

  const pdfHref = username ? `/api/cv/pdf?username=${encodeURIComponent(username)}` : "/api/cv/pdf";
  const showPhoto = cv.showPhotoInPdf !== false;
  const previewSkills = skillsInput
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 14);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/25 bg-primary/5 p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-medium hover:border-primary/50">
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5 text-primary" />}
            Subir CV actual (PDF / DOCX)
            <input
              type="file"
              accept=".pdf,.docx,.txt"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImportFile(f);
              }}
            />
          </label>
          <Button type="button" size="sm" onClick={handleOptimize} disabled={optimizing}>
            {optimizing ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Sparkles className="mr-1.5 h-3.5 w-3.5" />}
            Optimizar con IA (ATS + Proyectos)
          </Button>
        </div>

        <div className="flex gap-2">
          <Button type="button" size="sm" variant="outline" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Save className="mr-1.5 h-3.5 w-3.5" />}
            Guardar
          </Button>
          <Button size="sm" asChild>
            <a href={pdfHref} target="_blank" rel="noopener noreferrer" data-testid="cv-export-pdf-link">
              <Download className="mr-1.5 h-3.5 w-3.5" />
              Exportar PDF (1 página)
            </a>
          </Button>
        </div>
      </div>

      {suggestions.length > 0 ? (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4 text-xs">
          <p className="font-semibold text-emerald-400">Sugerencias de impacto para reclutadores IT:</p>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-foreground/90">
            {suggestions.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-border bg-card p-6 lg:col-span-7">
          <h2 className="font-display text-base font-bold">Foto de Perfil &amp; Datos del CV</h2>

          {/* Direct Photo Upload + PDF toggle */}
          <div className="flex flex-col gap-4 rounded-xl border border-border/80 bg-background/50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <Avatar className="h-14 w-14 rounded-xl border border-primary/30">
                <AvatarImage src={avatarUrl || undefined} alt={cv.fullName} className="object-cover" />
                <AvatarFallback className="rounded-xl bg-primary/15 text-sm font-bold text-primary">
                  {(cv.fullName || "CV").slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium hover:border-primary/50">
                  {uploadingAvatar ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Camera className="h-3.5 w-3.5 text-primary" />
                  )}
                  Cambiar foto (PNG/JPG HD)
                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    data-testid="cv-avatar-input"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleAvatarUpload(f);
                    }}
                  />
                </label>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Se sincroniza con tu perfil público y se incrusta en 800 px nítidos en el PDF.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 sm:flex-col sm:items-end">
              <Switch
                id="show-photo-pdf"
                checked={showPhoto}
                onCheckedChange={(checked) => setCv((prev) => ({ ...prev, showPhotoInPdf: checked }))}
              />
              <Label htmlFor="show-photo-pdf" className="text-[11px] text-muted-foreground">
                Mostrar foto en PDF
              </Label>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Nombre completo</Label>
              <Input value={cv.fullName} onChange={(e) => setCv({ ...cv, fullName: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Titular profesional</Label>
              <Input value={cv.headline} onChange={(e) => setCv({ ...cv, headline: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Correo</Label>
              <Input value={cv.email} onChange={(e) => setCv({ ...cv, email: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label>Teléfono (opcional)</Label>
              <Input
                value={cv.phone ?? ""}
                onChange={(e) => setCv({ ...cv, phone: e.target.value })}
                placeholder="+598 99 000 000"
                className="mt-1"
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Ubicación</Label>
              <Input value={cv.location} onChange={(e) => setCv({ ...cv, location: e.target.value })} className="mt-1" />
            </div>
          </div>

          <div>
            <Label>Resumen profesional (orientado a resultados)</Label>
            <Textarea value={cv.summary} onChange={(e) => setCv({ ...cv, summary: e.target.value })} rows={4} className="mt-1" />
          </div>

          <div>
            <Label>Skills técnicas (separadas por coma)</Label>
            <Textarea value={skillsInput} onChange={(e) => setSkillsInput(e.target.value)} rows={2} className="mt-1" />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Experiencia laboral (máx. 3 en 1 página)</Label>
              <Button type="button" size="sm" variant="outline" onClick={addExperience}>
                <Plus className="mr-1 h-3.5 w-3.5" />
                Agregar
              </Button>
            </div>
            {cv.experience.map((exp, idx) => (
              <div key={exp.id} className="space-y-2 rounded-xl border border-border bg-background/50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <Input
                    value={exp.role}
                    placeholder="Rol (Ej: Full-Stack Developer)"
                    onChange={(e) => {
                      const next = [...cv.experience];
                      next[idx] = { ...exp, role: e.target.value };
                      setCv({ ...cv, experience: next });
                    }}
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => setCv({ ...cv, experience: cv.experience.filter((x) => x.id !== exp.id) })}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    value={exp.company}
                    placeholder="Empresa"
                    onChange={(e) => {
                      const next = [...cv.experience];
                      next[idx] = { ...exp, company: e.target.value };
                      setCv({ ...cv, experience: next });
                    }}
                  />
                  <Input
                    value={exp.period}
                    placeholder="2024 – Presente"
                    onChange={(e) => {
                      const next = [...cv.experience];
                      next[idx] = { ...exp, period: e.target.value };
                      setCv({ ...cv, experience: next });
                    }}
                  />
                </div>
                <Textarea
                  value={exp.bullets.join("\n")}
                  placeholder="Un logro medible por línea..."
                  rows={3}
                  onChange={(e) => {
                    const next = [...cv.experience];
                    next[idx] = { ...exp, bullets: e.target.value.split("\n") };
                    setCv({ ...cv, experience: next });
                  }}
                />
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Formación académica (máx. 2 en 1 página)</Label>
              <Button type="button" size="sm" variant="outline" onClick={addEducation}>
                <Plus className="mr-1 h-3.5 w-3.5" />
                Agregar
              </Button>
            </div>
            {cv.education.map((edu, idx) => (
              <div key={edu.id} className="space-y-2 rounded-xl border border-border bg-background/50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <Input
                    value={edu.degree}
                    placeholder="Título / Carrera"
                    onChange={(e) => {
                      const next = [...cv.education];
                      next[idx] = { ...edu, degree: e.target.value };
                      setCv({ ...cv, education: next });
                    }}
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => setCv({ ...cv, education: cv.education.filter((x) => x.id !== edu.id) })}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    value={edu.institution}
                    placeholder="Institución / Universidad"
                    onChange={(e) => {
                      const next = [...cv.education];
                      next[idx] = { ...edu, institution: e.target.value };
                      setCv({ ...cv, education: next });
                    }}
                  />
                  <Input
                    value={edu.period}
                    placeholder="2023 – 2027"
                    onChange={(e) => {
                      const next = [...cv.education];
                      next[idx] = { ...edu, period: e.target.value };
                      setCv({ ...cv, education: next });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Certificaciones (una por línea)</Label>
              <Textarea value={certsInput} onChange={(e) => setCertsInput(e.target.value)} rows={3} className="mt-1" />
            </div>
            <div>
              <Label>Idiomas (separados por coma)</Label>
              <Textarea
                value={languagesInput}
                onChange={(e) => setLanguagesInput(e.target.value)}
                placeholder="Español (Nativo), Inglés (B2/C1 Técnico)"
                rows={3}
                className="mt-1"
              />
            </div>
          </div>
        </div>

        {/* Live airy ATS single-page preview */}
        <div className="lg:col-span-5">
          <div className="sticky top-20 rounded-2xl border border-border bg-white p-7 text-slate-900 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b-2 border-blue-600 pb-4">
              <div className="min-w-0 flex-1 space-y-1.5">
                <h3 className="font-display text-xl font-bold leading-snug text-slate-950">{cv.fullName}</h3>
                <p className="text-xs font-semibold leading-snug text-blue-600">{cv.headline}</p>
                <p className="pt-0.5 text-[10px] leading-relaxed text-slate-600">
                  {[cv.location, cv.email, cv.phone].filter(Boolean).join(" · ")}
                </p>
              </div>
              {showPhoto && avatarUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={avatarUrl}
                  alt={cv.fullName}
                  className="h-14 w-14 shrink-0 rounded-lg border border-blue-100 object-cover"
                />
              ) : null}
            </div>

            {cv.summary ? (
              <div className="mt-4">
                <p className="border-b border-slate-200 pb-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-900">
                  Perfil Profesional
                </p>
                <p className="mt-1.5 text-[10px] leading-relaxed text-slate-700">{cv.summary}</p>
              </div>
            ) : null}

            <div className="mt-4">
              <p className="border-b border-slate-200 pb-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-900">
                Stack Técnico
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {previewSkills.map((s) => (
                  <span
                    key={s}
                    className="rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[9px] font-semibold text-blue-900"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {cv.experience.length > 0 ? (
              <div className="mt-4 space-y-2.5">
                <p className="border-b border-slate-200 pb-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-900">
                  Experiencia
                </p>
                {cv.experience.slice(0, 3).map((e) => (
                  <div key={e.id} className="border-l-2 border-slate-200 pl-2">
                    <div className="flex justify-between gap-2 text-[10px] font-bold">
                      <span>{e.role || "Rol"}</span>
                      <span className="shrink-0 font-normal text-slate-500">{e.period}</span>
                    </div>
                    <p className="text-[9.5px] font-semibold text-blue-600">{e.company}</p>
                    <ul className="mt-0.5 list-disc pl-3.5 text-[9.5px] leading-relaxed text-slate-700">
                      {e.bullets.filter(Boolean).slice(0, 3).map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : null}

            {cv.education.length > 0 || languagesInput.trim() ? (
              <div className="mt-4 grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
                {cv.education.length > 0 ? (
                  <div>
                    <p className="border-b border-slate-200 pb-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-900">
                      Formación
                    </p>
                    {cv.education.slice(0, 2).map((ed) => (
                      <div key={ed.id} className="mt-1 text-[9.5px]">
                        <p className="font-semibold text-slate-900">{ed.degree || "Título"}</p>
                        <p className="text-slate-500">
                          {[ed.institution, ed.period].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}
                {languagesInput.trim() ? (
                  <div>
                    <p className="border-b border-slate-200 pb-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-900">
                      Idiomas
                    </p>
                    <p className="mt-1 text-[9.5px] text-slate-700">
                      {languagesInput
                        .split(",")
                        .map((l) => l.trim())
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                ) : null}
              </div>
            ) : null}

            <p className="mt-5 border-t border-slate-200 pt-2.5 text-center text-[9px] text-slate-400">
              Vista previa distribuida · Formato ATS 1 página A4
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
