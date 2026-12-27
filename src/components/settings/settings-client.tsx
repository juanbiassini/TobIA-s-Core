"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import QRCode from "react-qr-code";
import {
  KeyRound,
  Loader2,
  LogOut,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  UserCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { SocialLinks } from "@/db/schema";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";
import { CopyPortfolioButton } from "@/components/common/copy-portfolio-button";

interface SettingsProps {
  initialUser: {
    name: string;
    email: string;
    emailVerified: boolean;
    username: string | null;
    image: string | null;
    twoFactorEnabled: boolean;
  };
  initialProfile: {
    alias: string;
    headline: string;
    targetRole: string;
    country: string;
    bio: string;
    weeklyHours: number;
    avatarUrl: string | null;
    isPortfolioPublic: boolean;
    socialLinks: SocialLinks;
  };
  initialKeys: Array<{ id: string; provider: string; keyHint: string; isActive: boolean }>;
  initialSessions: Array<{ id: string; ipAddress: string | null; userAgent: string | null; createdAt: string }>;
}

export function SettingsClient({
  initialUser,
  initialProfile,
  initialKeys,
  initialSessions,
}: SettingsProps) {
  const router = useRouter();
  const [name, setName] = React.useState(initialUser.name);
  const [username, setUsername] = React.useState(initialUser.username ?? "");
  const [alias, setAlias] = React.useState(initialProfile.alias);
  const [headline, setHeadline] = React.useState(initialProfile.headline);
  const [country, setCountry] = React.useState(initialProfile.country);
  const [bio, setBio] = React.useState(initialProfile.bio);
  const [weeklyHours, setWeeklyHours] = React.useState(initialProfile.weeklyHours);
  const [avatarUrl, setAvatarUrl] = React.useState(initialProfile.avatarUrl ?? initialUser.image ?? "");
  const [isPublic, setIsPublic] = React.useState(initialProfile.isPortfolioPublic);
  const [socials, setSocials] = React.useState<SocialLinks>(initialProfile.socialLinks ?? {});
  const [savingProfile, setSavingProfile] = React.useState(false);

  // OTP Verification
  const [emailVerified, setEmailVerified] = React.useState(initialUser.emailVerified);
  const [otpCode, setOtpCode] = React.useState("");
  const [otpSent, setOtpSent] = React.useState(false);

  // 2FA TOTP
  const [twoFactorEnabled, setTwoFactorEnabled] = React.useState(initialUser.twoFactorEnabled);
  const [totpPassword, setTotpPassword] = React.useState("");
  const [totpUri, setTotpUri] = React.useState<string | null>(null);
  const [backupCodes, setBackupCodes] = React.useState<string[]>([]);
  const [totpVerifyCode, setTotpVerifyCode] = React.useState("");

  // BYOK
  const [keys, setKeys] = React.useState(initialKeys);
  const [byokProvider, setByokProvider] = React.useState<"gemini" | "openai" | "anthropic">("gemini");
  const [byokValue, setByokValue] = React.useState("");
  const [savingKey, setSavingKey] = React.useState(false);

  const resizeAvatarIfPossible = async (file: File): Promise<File> => {
    if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
    // Preserve crisp PNGs <= 1.5MB directly for @react-pdf/renderer compatibility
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
      // Encode as high-quality JPEG (WebP is not supported by @react-pdf/renderer)
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
      if (!blob) return file;
      const baseName = file.name.replace(/\.[^.]+$/, "") || "avatar";
      return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
    } catch {
      return file;
    }
  };

  const handleAvatarUpload = async (file: File) => {
    const processedFile = await resizeAvatarIfPossible(file);
    const fd = new FormData();
    fd.append("file", processedFile);
    fd.append("folder", "avatars");
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error);
      setAvatarUrl(data.url);
      toast.success("Foto subida. Recordá tocar Guardar perfil.");
    } catch {
      toast.error("No pudimos subir la imagen.");
    }
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const res = await fetch("/api/settings/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          username: username.trim() || undefined,
          alias,
          headline,
          country,
          bio,
          weeklyHours: Number(weeklyHours) || 12,
          avatarUrl: avatarUrl || null,
          isPortfolioPublic: isPublic,
          socialLinks: socials,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Error guardando perfil");
      toast.success("Perfil actualizado correctamente.");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error guardando perfil");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSendOtp = async () => {
    try {
      const res = await authClient.emailOtp.sendVerificationOtp({
        email: initialUser.email,
        type: "email-verification",
      });
      if (res.error) throw new Error(res.error.message);
      setOtpSent(true);
      toast.success("Código OTP de 6 dígitos enviado. Revisá tu bandeja de entrada (y carpeta de Spam).");
    } catch {
      toast.error("No se pudo enviar el código OTP.");
    }
  };

  const handleVerifyOtp = async () => {
    try {
      const res = await authClient.emailOtp.verifyEmail({ email: initialUser.email, otp: otpCode.trim() });
      if (res.error) throw new Error(res.error.message);
      setEmailVerified(true);
      toast.success("¡Correo verificado!");
    } catch {
      toast.error("Código OTP inválido o expirado.");
    }
  };

  const handleEnable2FA = async () => {
    if (!totpPassword) {
      toast.error("Ingresá tu contraseña actual para activar 2FA.");
      return;
    }
    try {
      const res = await authClient.twoFactor.enable({ password: totpPassword });
      if (res.error) throw new Error(res.error.message);
      if (res.data && "totpURI" in res.data) {
        setTotpUri(res.data.totpURI);
        setBackupCodes(res.data.backupCodes);
      }
      toast.info("Escaneá el QR y confirmá con tu código de 6 dígitos.");
    } catch {
      toast.error("Contraseña incorrecta o error al habilitar 2FA.");
    }
  };

  const handleConfirm2FA = async () => {
    try {
      const res = await authClient.twoFactor.verifyTotp({ code: totpVerifyCode.trim() });
      if (res.error) throw new Error(res.error.message);
      setTwoFactorEnabled(true);
      setTotpUri(null);
      toast.success("Autenticación 2FA TOTP activada correctamente.");
    } catch {
      toast.error("Código inválido.");
    }
  };

  const handleRevokeAll = async () => {
    try {
      await authClient.revokeOtherSessions();
      toast.success("Se cerraron todas las demás sesiones activas.");
      router.refresh();
    } catch {
      toast.error("No pudimos revocar las sesiones.");
    }
  };

  const handleSaveByok = async () => {
    if (byokValue.trim().length < 10) {
      toast.error("Ingresá una API key válida.");
      return;
    }
    setSavingKey(true);
    try {
      const res = await fetch("/api/settings/byok", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: byokProvider, apiKey: byokValue.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        verifiedModel?: string | null;
        key?: { id: string; provider: string; keyHint: string; isActive: boolean };
      };
      if (!res.ok || !data.key) {
        toast.error(data.error || "Error validando o guardando la clave BYOK.");
        return;
      }
      const savedKey = data.key;
      setKeys((prev) => [...prev.filter((k) => k.provider !== savedKey.provider), savedKey]);
      setByokValue("");
      toast.success(
        data.verifiedModel
          ? `Clave ${byokProvider} verificada en vivo (${data.verifiedModel}) y cifrada con AES-256-GCM.`
          : `Clave de ${byokProvider} cifrada con AES-256-GCM y guardada.`,
      );
    } catch {
      toast.error("Error guardando la clave BYOK.");
    } finally {
      setSavingKey(false);
    }
  };

  const handleDeleteByok = async (provider: string) => {
    try {
      await fetch(`/api/settings/byok?provider=${provider}`, { method: "DELETE" });
      setKeys((prev) => prev.filter((k) => k.provider !== provider));
      toast.success(`Clave de ${provider} eliminada.`);
    } catch {
      toast.error("Error eliminando clave.");
    }
  };

  return (
    <Tabs defaultValue="profile" className="space-y-6">
      <TabsList>
        <TabsTrigger value="profile" className="gap-1.5">
          <UserCircle className="h-4 w-4" />
          Perfil y Redes
        </TabsTrigger>
        <TabsTrigger value="security" className="gap-1.5">
          <ShieldCheck className="h-4 w-4" />
          Seguridad (OTP / 2FA)
        </TabsTrigger>
        <TabsTrigger value="byok" className="gap-1.5">
          <KeyRound className="h-4 w-4" />
          API Keys (BYOK)
        </TabsTrigger>
      </TabsList>

      <TabsContent value="profile" className="space-y-6 rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Avatar className="h-20 w-20 border-2 border-primary/30">
            <AvatarImage src={avatarUrl || undefined} />
            <AvatarFallback className="text-lg font-bold bg-primary/15 text-primary">
              {(alias || name).slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium hover:border-primary/50">
              <Upload className="h-3.5 w-3.5 text-primary" />
              Subir foto de perfil
              <input
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleAvatarUpload(f);
                }}
              />
            </label>
            <p className="text-[11px] text-muted-foreground">
              PNG o JPG en alta calidad (hasta 800 px). Se utiliza tanto en tu portafolio público como en tu CV PDF.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Nombre completo</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label>Alias (cómo te llama Alis)</Label>
            <Input value={alias} onChange={(e) => setAlias(e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label>Usuario público (/p/{username || "tu-usuario"})</Label>
            <Input value={username} onChange={(e) => setUsername(e.target.value)} className="mt-1 font-mono text-xs" />
          </div>
          <div>
            <Label>País de residencia</Label>
            <Input value={country} onChange={(e) => setCountry(e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label>Rol / Titular actual</Label>
            <Input value={headline} onChange={(e) => setHeadline(e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label>Horas disponibles por semana</Label>
            <Input
              type="number"
              min={2}
              max={60}
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(Number(e.target.value))}
              className="mt-1"
            />
          </div>
        </div>

        <div>
          <Label>Breve descripción profesional (Bio)</Label>
          <Textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className="mt-1" />
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold">Redes laborales y de mensajería</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ["github", "GitHub URL"],
                ["linkedin", "LinkedIn URL"],
                ["x", "X / Twitter URL"],
                ["website", "Sitio web personal"],
                ["whatsapp", "WhatsApp (ej: +598...)"],
                ["telegram", "Telegram (@usuario o URL)"],
                ["discord", "Discord (usuario)"],
              ] as const
            ).map(([field, label]) => (
              <div key={field}>
                <Label className="text-xs text-muted-foreground">{label}</Label>
                <Input
                  value={socials[field] ?? ""}
                  onChange={(e) => setSocials({ ...socials, [field]: e.target.value })}
                  className="mt-1"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-border bg-background/50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium">Portafolio Público visible</p>
            <p className="text-xs text-muted-foreground">
              Permite compartir tu enlace /p/{username || "tu-usuario"} para abrirlo sin iniciar sesión.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {username ? <CopyPortfolioButton username={username} testId="settings-copy-portfolio" /> : null}
            <Switch checked={isPublic} onCheckedChange={setIsPublic} />
          </div>
        </div>

        <Button type="button" onClick={handleSaveProfile} disabled={savingProfile}>
          {savingProfile ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Save className="mr-1.5 h-4 w-4" />}
          Guardar perfil
        </Button>
      </TabsContent>

      <TabsContent value="security" className="space-y-6">
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold">Verificación de correo (OTP 6 dígitos)</h3>
              <p className="text-xs text-muted-foreground">{initialUser.email}</p>
            </div>
            <Badge variant="outline" className={emailVerified ? "border-emerald-500/40 text-emerald-400" : ""}>
              {emailVerified ? "Verificado" : "Pendiente"}
            </Badge>
          </div>
          {!emailVerified ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" size="sm" variant="outline" onClick={handleSendOtp}>
                Enviar código OTP
              </Button>
              {otpSent ? (
                <>
                  <Input
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="000000"
                    maxLength={6}
                    className="w-32 font-mono text-center"
                  />
                  <Button type="button" size="sm" onClick={handleVerifyOtp}>
                    Confirmar
                  </Button>
                </>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold">Autenticación en dos pasos (2FA TOTP)</h3>
              <p className="text-xs text-muted-foreground">Protegé tu cuenta con Google Authenticator, Authy o 1Password.</p>
            </div>
            <Badge variant="outline" className={twoFactorEnabled ? "border-emerald-500/40 text-emerald-400" : ""}>
              {twoFactorEnabled ? "Activo" : "Inactivo"}
            </Badge>
          </div>

          {!twoFactorEnabled && !totpUri ? (
            <div className="flex flex-wrap items-center gap-2">
              <Input
                type="password"
                value={totpPassword}
                onChange={(e) => setTotpPassword(e.target.value)}
                placeholder="Confirmá tu contraseña"
                className="max-w-xs"
              />
              <Button type="button" size="sm" onClick={handleEnable2FA}>
                Configurar 2FA
              </Button>
            </div>
          ) : null}

          {totpUri ? (
            <div className="flex flex-col gap-5 rounded-xl border border-border bg-background/50 p-4 sm:flex-row sm:items-center">
              <div className="w-fit rounded-xl bg-white p-3">
                <QRCode value={totpUri} size={136} />
              </div>
              <div className="space-y-3 flex-1">
                <p className="text-xs text-muted-foreground">Escaneá este QR con tu app autenticadora e ingresá el código de 6 dígitos:</p>
                <div className="flex gap-2">
                  <Input
                    value={totpVerifyCode}
                    onChange={(e) => setTotpVerifyCode(e.target.value)}
                    placeholder="000000"
                    maxLength={6}
                    className="w-32 font-mono text-center"
                  />
                  <Button type="button" size="sm" onClick={handleConfirm2FA}>
                    Activar 2FA
                  </Button>
                </div>
                {backupCodes.length > 0 ? (
                  <p className="text-[11px] text-muted-foreground">
                    Códigos de respaldo: <code className="font-mono text-foreground">{backupCodes.slice(0, 4).join(" · ")}</code>
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-bold">Sesiones activas ({initialSessions.length})</h3>
              <p className="text-xs text-muted-foreground">Revocá el acceso en todos los demás dispositivos al instante.</p>
            </div>
            <Button type="button" variant="destructive" size="sm" onClick={handleRevokeAll}>
              <LogOut className="mr-1.5 h-3.5 w-3.5" />
              Cerrar sesión en todos los dispositivos
            </Button>
          </div>
          <div className="divide-y divide-border/60 rounded-xl border border-border bg-background/40 text-xs">
            {initialSessions.map((s) => (
              <div key={s.id} className="flex items-center justify-between px-4 py-2.5">
                <span className="truncate max-w-md text-foreground/90">{s.userAgent || "Navegador web"}</span>
                <span className="font-mono text-muted-foreground">{s.ipAddress || "local"}</span>
              </div>
            ))}
          </div>
        </div>
      </TabsContent>

      <TabsContent value="byok" className="rounded-2xl border border-border bg-card p-6 space-y-5">
        <div>
          <h3 className="text-base font-bold">Bring Your Own Key (BYOK · Cifrado AES-256-GCM)</h3>
          <p className="text-xs text-muted-foreground">
            Opcional: agregá tu propia API key de Google Gemini (nuevo formato de autorización <code>AQ.Ab8...</code> de
            Google AI Studio), OpenAI o Anthropic. Se valida en vivo, se cifra en servidor con AES-256-GCM y nunca se
            expone en texto plano.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={byokProvider}
            onChange={(e) => setByokProvider(e.target.value as "gemini" | "openai" | "anthropic")}
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="gemini">Google Gemini</option>
            <option value="openai">OpenAI</option>
            <option value="anthropic">Anthropic</option>
          </select>
          <Input
            type="password"
            value={byokValue}
            onChange={(e) => setByokValue(e.target.value)}
            placeholder={
              byokProvider === "gemini"
                ? "Pegá tu clave de Google AI Studio (ej. AQ.Ab8...)"
                : "Pegá tu API key..."
            }
            className="flex-1 min-w-[220px]"
          />
          <Button type="button" onClick={handleSaveByok} disabled={savingKey}>
            {savingKey ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : null}
            Guardar cifrada
          </Button>
        </div>

        <div className="space-y-2">
          {keys.length === 0 ? (
            <p className="text-xs text-muted-foreground">No tenés claves propias guardadas. La plataforma usa la clave por defecto.</p>
          ) : (
            keys.map((k) => (
              <div key={k.id} className="flex items-center justify-between rounded-xl border border-border bg-background/50 px-4 py-2.5 text-sm">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="uppercase">{k.provider}</Badge>
                  <code className="font-mono text-xs text-muted-foreground">{k.keyHint}</code>
                </div>
                <Button type="button" size="icon" variant="ghost" onClick={() => handleDeleteByok(k.provider)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
}
