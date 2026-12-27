"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, MailCheck, RefreshCw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

function VerifyEmailInner() {
  const params = useSearchParams();
  const initialEmail = params.get("email") ?? "";
  const initialCode = (params.get("code") ?? "").replace(/\D/g, "").slice(0, 6);

  const [email, setEmail] = React.useState(initialEmail);
  const [otp, setOtp] = React.useState(initialCode);
  const [verifying, setVerifying] = React.useState(false);
  const [resending, setResending] = React.useState(false);
  const [cooldown, setCooldown] = React.useState(0);
  const [verified, setVerified] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const autoTriedRef = React.useRef(false);

  React.useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(t);
  }, [cooldown]);

  const verifyWithCode = React.useCallback(async (targetEmail: string, code: string) => {
    const cleanEmail = targetEmail.trim().toLowerCase();
    const cleanOtp = code.trim();
    if (!cleanEmail || cleanOtp.length !== 6) {
      setErrorMsg("Ingresá tu correo electrónico y el código de 6 dígitos.");
      return;
    }

    setErrorMsg(null);
    setVerifying(true);
    try {
      const res = await authClient.emailOtp.verifyEmail({
        email: cleanEmail,
        otp: cleanOtp,
      });
      if (res.error) {
        setErrorMsg("El código de verificación es inválido o expiró. Solicitá uno nuevo.");
        return;
      }

      // Security guarantee: never leave the user automatically signed in after email verification.
      const active = await authClient.getSession().catch(() => null);
      if (active?.data?.session) {
        await authClient.signOut().catch(() => undefined);
      }

      setVerified(true);
      toast.success("Correo electrónico verificado correctamente.");
    } catch {
      setErrorMsg("No se pudo verificar la cuenta. Reintentá en unos segundos.");
    } finally {
      setVerifying(false);
    }
  }, []);

  // Automatically verify once when arriving directly from the welcome email verification link (?email=...&code=...)
  React.useEffect(() => {
    if (autoTriedRef.current) return;
    if (!initialEmail || initialCode.length !== 6) return;
    autoTriedRef.current = true;
    let cancelled = false;

    const cleanEmail = initialEmail.trim().toLowerCase();
    const run = async () => {
      try {
        const res = await authClient.emailOtp.verifyEmail({
          email: cleanEmail,
          otp: initialCode,
        });
        if (cancelled) return;
        if (res.error) {
          setErrorMsg("El código de verificación es inválido o expiró. Solicitá uno nuevo.");
          return;
        }
        const active = await authClient.getSession().catch(() => null);
        if (active?.data?.session) {
          await authClient.signOut().catch(() => undefined);
        }
        if (cancelled) return;
        setVerified(true);
        toast.success("Correo electrónico verificado correctamente.");
      } catch {
        if (!cancelled) {
          setErrorMsg("No se pudo verificar la cuenta. Reintentá en unos segundos.");
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [initialEmail, initialCode]);

  const handleResend = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setErrorMsg("Ingresá tu correo electrónico para reenviar el código.");
      return;
    }
    setResending(true);
    setErrorMsg(null);
    try {
      const res = await authClient.emailOtp.sendVerificationOtp({
        email: cleanEmail,
        type: "email-verification",
      });
      if (res.error) {
        setErrorMsg("No fue posible reenviar el correo en este momento. Esperá unos instantes.");
        return;
      }
      setCooldown(45);
      toast.success("Enviamos un nuevo correo de bienvenida con enlace y código de verificación.");
    } catch {
      setErrorMsg("Error de red al reenviar el código.");
    } finally {
      setResending(false);
    }
  };

  if (verified) {
    return (
      <div className="space-y-6 rounded-2xl border border-emerald-500/35 bg-emerald-500/8 p-6">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Cuenta verificada correctamente</h1>
          <p className="text-sm leading-6 text-muted-foreground">
            El correo <strong className="text-foreground">{email}</strong> quedó confirmado. Por seguridad, no se inició
            sesión automáticamente: ingresá ahora con tus credenciales.
          </p>
        </div>
        <Button asChild size="lg" className="w-full" data-testid="go-to-login-after-verify">
          <Link href={`/login?verified=1&email=${encodeURIComponent(email.trim().toLowerCase())}`}>
            Ir a iniciar sesión
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
          <MailCheck className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Verificá tu correo electrónico</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          Enviamos un correo de bienvenida con un <strong>enlace directo</strong> y un{" "}
          <strong>código de 6 dígitos</strong>. La verificación es obligatoria antes de iniciar sesión por primera vez.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void verifyWithCode(email, otp);
        }}
        className="space-y-5"
      >
        <div className="space-y-1.5">
          <Label htmlFor="verify-email-input">Correo electrónico registrado</Label>
          <Input
            id="verify-email-input"
            name="email"
            type="email"
            autoComplete="username"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nombre@dominio.com"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="verify-otp-input">Código de verificación de 6 dígitos</Label>
          <div className="flex justify-center rounded-xl border border-border bg-card/60 p-4">
            <InputOTP
              id="verify-otp-input"
              maxLength={6}
              value={otp}
              onChange={(val) => setOtp(val.replace(/\D/g, ""))}
              inputMode="numeric"
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          </div>
          <p className="text-xs text-muted-foreground">
            El código y el enlace vencen en 15 minutos. Revisá también la carpeta de correo no deseado (Spam).
          </p>
        </div>

        {errorMsg ? (
          <div role="alert" className="rounded-lg border border-destructive/35 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {errorMsg}
          </div>
        ) : null}

        <Button type="submit" className="w-full" disabled={verifying || otp.length !== 6}>
          {verifying ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
          Confirmar verificación de cuenta
        </Button>
      </form>

      <div className="flex flex-col gap-2 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={resending || cooldown > 0}
          onClick={handleResend}
        >
          {resending ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="mr-1.5 h-3.5 w-3.5" />}
          {cooldown > 0 ? `Reenviar en ${cooldown}s` : "Reenviar correo de verificación"}
        </Button>
        <Link href="/login" className="text-xs font-medium text-primary hover:underline">
          Volver a iniciar sesión
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          Cargando verificación...
        </div>
      }
    >
      <VerifyEmailInner />
    </React.Suspense>
  );
}
