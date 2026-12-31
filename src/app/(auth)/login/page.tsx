"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, Loader2, MailWarning, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { TechIcon } from "@/components/common/tech-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

function LoginFormInner() {
  const router = useRouter();
  const params = useSearchParams();
  const verifiedParam = params.get("verified") === "1";
  const initialEmail = params.get("email") ?? "";
  const rawNext = params.get("next");
  const safeNext = rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/dashboard";

  const { data: activeSession, isPending: sessionPending } = authClient.useSession();

  const [email, setEmail] = React.useState(initialEmail);
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [totpCode, setTotpCode] = React.useState("");
  const [needsTwoFactor, setNeedsTwoFactor] = React.useState(false);
  const [needsVerification, setNeedsVerification] = React.useState(false);
  const [resending, setResending] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [oauth, setOauth] = React.useState<{ loaded: boolean; github: boolean; google: boolean }>({
    loaded: false,
    github: false,
    google: false,
  });

  React.useEffect(() => {
    if (!sessionPending && activeSession?.user) {
      router.replace(safeNext);
    }
  }, [sessionPending, activeSession, router, safeNext]);

  React.useEffect(() => {
    fetch("/api/settings/auth-status")
      .then((r) => r.json())
      .then((d: { github?: boolean; google?: boolean }) =>
        setOauth({ loaded: true, github: Boolean(d.github), google: Boolean(d.google) }),
      )
      .catch(() => setOauth({ loaded: true, github: false, google: false }));
  }, []);

  const hasAnyOAuth = oauth.github || oauth.google;

  const handleOAuth = async (provider: "github" | "google") => {
    await authClient.signIn.social({
      provider,
      callbackURL: safeNext,
      newUserCallbackURL: "/onboarding",
    });
  };

  const handleGoVerify = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;
    setResending(true);
    try {
      await authClient.emailOtp.sendVerificationOtp({
        email: cleanEmail,
        type: "email-verification",
      });
      toast.success("Código enviado. Revisá tu correo para completar la verificación.");
    } catch {
      // Proceed to verification page so user can retry there if rate limited
    } finally {
      setResending(false);
      router.push(`/verify-email?email=${encodeURIComponent(cleanEmail)}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setNeedsVerification(false);
    setLoading(true);
    try {
      const res = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
        rememberMe: true,
      });
      if (res.error) {
        const msg = (res.error.message ?? "").toLowerCase();
        const code = ((res.error as { code?: string }).code ?? "").toLowerCase();
        if (res.error.status === 429) {
          setErrorMsg("Demasiados intentos fallidos. Esperá unos minutos antes de reintentar.");
        } else if (
          res.error.status === 403 ||
          code.includes("email_not_verified") ||
          msg.includes("not verified") ||
          msg.includes("verify")
        ) {
          setNeedsVerification(true);
          setErrorMsg("Tu cuenta requiere verificación de correo electrónico antes de iniciar sesión.");
        } else {
          setErrorMsg("Correo o contraseña incorrectos.");
        }
        return;
      }
      if ((res.data as { twoFactorRedirect?: boolean } | null)?.twoFactorRedirect) {
        setNeedsTwoFactor(true);
        return;
      }
      router.push(safeNext);
      router.refresh();
    } catch {
      setErrorMsg("Correo o contraseña incorrectos.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await authClient.twoFactor.verifyTotp({
        code: totpCode.trim(),
        trustDevice: true,
      });
      if (res.error) {
        setErrorMsg("Código de verificación inválido o expirado.");
        return;
      }
      router.push(safeNext);
      router.refresh();
    } catch {
      setErrorMsg("No pudimos validar el código 2FA.");
    } finally {
      setLoading(false);
    }
  };

  if (needsTwoFactor) {
    return (
      <div className="space-y-6">
        <div className="space-y-1.5">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Verificación en dos pasos</h1>
          <p className="text-sm text-muted-foreground">Ingresá el código de 6 dígitos de tu aplicación autenticadora.</p>
        </div>

        <form onSubmit={handleVerifyTotp} className="space-y-4">
          <div>
            <Label htmlFor="totp">Código TOTP</Label>
            <Input
              id="totp"
              inputMode="numeric"
              maxLength={6}
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value)}
              placeholder="000000"
              className="mt-1.5 text-center font-mono text-lg tracking-[0.4em]"
              required
            />
          </div>
          {errorMsg ? <p className="text-sm text-destructive">{errorMsg}</p> : null}
          <Button type="submit" className="h-11 w-full sm:h-9" disabled={loading}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Verificar e ingresar
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-heading text-2xl font-bold tracking-tight">Iniciar sesión</h1>
        <p className="text-sm text-muted-foreground">
          Accedé a tu plan semanal, laboratorio técnico, portafolio y proyectos.
        </p>
      </div>

      {verifiedParam ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-xs text-emerald-600 dark:text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Tu correo fue verificado correctamente. Ya podés iniciar sesión con tus credenciales.</span>
        </div>
      ) : null}

      {hasAnyOAuth ? (
        <>
          <div className={cn("grid gap-3", oauth.github && oauth.google ? "grid-cols-2" : "grid-cols-1")}>
            {oauth.github ? (
              <Button type="button" variant="outline" onClick={() => handleOAuth("github")} className="w-full gap-2">
                <TechIcon name="github" size={16} colored={false} />
                GitHub
              </Button>
            ) : null}
            {oauth.google ? (
              <Button type="button" variant="outline" onClick={() => handleOAuth("google")} className="w-full gap-2">
                <TechIcon name="google" size={16} />
                Google
              </Button>
            ) : null}
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">o con tu correo</span>
            </div>
          </div>
        </>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="login-email">Correo electrónico</Label>
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nombre@dominio.com"
            className="mt-1.5"
            required
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password">Contraseña</Label>
            <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <div className="relative mt-1.5">
            <Input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              enterKeyHint="done"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••"
              className="pr-10"
              required
            />
            <button
              type="button"
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              onClick={() => setShowPassword((v) => !v)}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {errorMsg ? (
          <div
            role="alert"
            className={cn(
              "space-y-2 rounded-lg border px-3 py-2.5 text-xs",
              needsVerification
                ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                : "border-destructive/30 bg-destructive/10 text-destructive",
            )}
          >
            <div className="flex items-start gap-2">
              {needsVerification ? <MailWarning className="mt-0.5 h-4 w-4 shrink-0" /> : null}
              <span>{errorMsg}</span>
            </div>
            {needsVerification ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleGoVerify}
                disabled={resending}
                className="w-full"
              >
                {resending ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : null}
                Enviar código e ir a verificar
              </Button>
            ) : null}
          </div>
        ) : null}

        <Button type="submit" className="h-11 w-full sm:h-9" disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Ingresar
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        ¿No tenés cuenta todavía?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Crear cuenta
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          Cargando acceso...
        </div>
      }
    >
      <LoginFormInner />
    </React.Suspense>
  );
}
