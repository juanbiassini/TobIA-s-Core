"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, Loader2, X } from "lucide-react";
import { TechIcon } from "@/components/common/tech-icon";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { isDisposableEmail, isValidEmailFormat } from "@/lib/security/disposable-emails";
import { evaluatePasswordStrength } from "@/lib/security/password";
import { cn } from "@/lib/utils";

export default function RegisterPage() {
  const router = useRouter();
  const { data: activeSession, isPending: sessionPending } = authClient.useSession();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [acceptedTerms, setAcceptedTerms] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [touched, setTouched] = React.useState({ name: false, email: false, password: false });
  const [oauth, setOauth] = React.useState<{ loaded: boolean; github: boolean; google: boolean }>({
    loaded: false,
    github: false,
    google: false,
  });

  React.useEffect(() => {
    if (!sessionPending && activeSession?.user) {
      router.replace("/dashboard");
    }
  }, [sessionPending, activeSession, router]);

  React.useEffect(() => {
    fetch("/api/settings/auth-status")
      .then((r) => r.json())
      .then((d: { github?: boolean; google?: boolean }) =>
        setOauth({ loaded: true, github: Boolean(d.github), google: Boolean(d.google) }),
      )
      .catch(() => setOauth({ loaded: true, github: false, google: false }));
  }, []);

  const strength = evaluatePasswordStrength(password);
  const emailInvalid = touched.email && email.length > 0 && !isValidEmailFormat(email.trim());
  const passwordInvalid = touched.password && password.length > 0 && !strength.isValid;
  const hasAnyOAuth = oauth.github || oauth.google;

  const handleOAuth = async (provider: "github" | "google") => {
    await authClient.signIn.social({
      provider,
      callbackURL: "/dashboard",
      newUserCallbackURL: "/onboarding",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setTouched({ name: true, email: true, password: true });

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setErrorMsg("Ingresá tu nombre completo o nombre profesional.");
      return;
    }
    if (!isValidEmailFormat(cleanEmail)) {
      setErrorMsg("Ingresá un correo electrónico válido (ejemplo: nombre@dominio.com).");
      return;
    }
    if (isDisposableEmail(cleanEmail)) {
      setErrorMsg("Por seguridad, no aceptamos correos temporales o desechables.");
      return;
    }
    if (!strength.isValid) {
      setErrorMsg("La contraseña debe cumplir los 5 requisitos de seguridad indicados.");
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg("Debés aceptar los Términos y Condiciones y la Política de Privacidad.");
      return;
    }

    setLoading(true);
    try {
      const res = await authClient.signUp.email({
        name: cleanName,
        email: cleanEmail,
        password,
      });
      if (res.error) {
        setErrorMsg(res.error.message || "No pudimos crear la cuenta. Verificá los datos ingresados.");
        return;
      }

      // Mandatory email verification flow: never log in directly after registration
      router.push(`/verify-email?email=${encodeURIComponent(cleanEmail)}`);
    } catch {
      setErrorMsg("No pudimos completar el registro. Intentá nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  const strengthColor =
    strength.score <= 2 ? "bg-rose-500" : strength.score === 3 ? "bg-amber-500" : strength.score === 4 ? "bg-sky-500" : "bg-emerald-500";

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-heading text-2xl font-bold tracking-tight">Crear cuenta</h1>
        <p className="text-sm text-muted-foreground">
          Registrá tu acceso a TobIA&apos;s Core. Deberás confirmar tu correo antes del primer inicio de sesión.
        </p>
      </div>

      {hasAnyOAuth ? (
        <>
          <div className={cn("grid gap-3", oauth.github && oauth.google ? "grid-cols-2" : "grid-cols-1")}>
            {oauth.github ? (
              <Button type="button" variant="outline" onClick={() => handleOAuth("github")} className="w-full gap-2">
                <TechIcon name="github" size={16} colored={false} />
                Continuar con GitHub
              </Button>
            ) : null}
            {oauth.google ? (
              <Button type="button" variant="outline" onClick={() => handleOAuth("google")} className="w-full gap-2">
                <TechIcon name="google" size={16} />
                Continuar con Google
              </Button>
            ) : null}
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">o registrate con correo</span>
            </div>
          </div>
        </>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="register-name">Nombre completo</Label>
          <Input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            enterKeyHint="next"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, name: true }))}
            placeholder="Alex Rivera"
            className="mt-1.5"
            aria-invalid={touched.name && name.trim().length > 0 && name.trim().length < 2}
            required
          />
        </div>

        <div>
          <Label htmlFor="register-email">Correo electrónico</Label>
          <span id="register-email-hint" className="mt-0.5 block text-[11px] text-muted-foreground">
            Formato: nombre@dominio.com (recibirás enlace y código de verificación).
          </span>
          <Input
            id="register-email"
            name="email"
            type="email"
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
            aria-describedby="register-email-hint"
            aria-invalid={emailInvalid}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            placeholder="nombre@dominio.com"
            className={cn("mt-1.5", emailInvalid && "border-destructive")}
            required
          />
        </div>

        <div>
          <Label htmlFor="register-password">Contraseña</Label>
          <div id="register-password-rules" className="mt-1 mb-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            {[
              { ok: strength.checks.minLength, label: "10+ caracteres" },
              { ok: strength.checks.hasUpper, label: "Mayúscula (A–Z)" },
              { ok: strength.checks.hasLower, label: "Minúscula (a–z)" },
              { ok: strength.checks.hasNumber, label: "Número (0–9)" },
              { ok: strength.checks.hasSymbol, label: "Símbolo (#$%)" },
            ].map((rule) => (
              <span key={rule.label} className={cn("inline-flex items-center gap-0.5", rule.ok && "text-emerald-500 dark:text-emerald-400")}>
                {rule.ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                {rule.label}
              </span>
            ))}
          </div>
          <div className="relative">
            <Input
              id="register-password"
              name="new-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              enterKeyHint="done"
              aria-describedby="register-password-rules"
              aria-invalid={passwordInvalid}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, password: true }))}
              placeholder="Mínimo 10 caracteres"
              className={cn("pr-10", passwordInvalid && "border-destructive")}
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

          <div className="mt-2 space-y-1">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((lvl) => (
                <span
                  key={lvl}
                  className={cn(
                    "h-1.5 flex-1 rounded-full bg-muted transition-colors",
                    strength.score >= lvl && strengthColor,
                  )}
                />
              ))}
            </div>
            <p className="text-[11px] text-muted-foreground">Fortaleza: {strength.label}</p>
          </div>
        </div>

        <label className="flex items-start gap-2.5 text-xs leading-5 text-muted-foreground cursor-pointer">
          <Checkbox
            id="accept-terms"
            checked={acceptedTerms}
            onCheckedChange={(v) => setAcceptedTerms(Boolean(v))}
            className="mt-0.5"
          />
          <span>
            Acepto los{" "}
            <Link href="/terms" className="font-medium text-primary hover:underline">
              Términos y Condiciones
            </Link>{" "}
            y la{" "}
            <Link href="/privacy" className="font-medium text-primary hover:underline">
              Política de Privacidad
            </Link>
            .
          </span>
        </label>

        {errorMsg ? (
          <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {errorMsg}
          </div>
        ) : null}

        <Button type="submit" className="h-11 w-full sm:h-9" disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Crear cuenta
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        ¿Ya tenés una cuenta?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Iniciar sesión
        </Link>
      </p>
    </div>
  );
}
