"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, Loader2, X } from "lucide-react";
import { toast } from "sonner";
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
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [acceptedTerms, setAcceptedTerms] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [oauth, setOauth] = React.useState<{ github: boolean; google: boolean }>({ github: false, google: false });

  React.useEffect(() => {
    fetch("/api/settings/auth-status")
      .then((r) => r.json())
      .then((d: { github?: boolean; google?: boolean }) =>
        setOauth({ github: Boolean(d.github), google: Boolean(d.google) }),
      )
      .catch(() => undefined);
  }, []);

  const strength = evaluatePasswordStrength(password);

  const handleOAuth = async (provider: "github" | "google") => {
    if (!oauth[provider]) {
      toast.info(
        `El registro con ${provider === "github" ? "GitHub" : "Google"} se habilita automáticamente al cargar las credenciales OAuth en .env.local.`,
      );
      return;
    }
    await authClient.signIn.social({ provider, callbackURL: "/onboarding" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmailFormat(cleanEmail)) {
      setErrorMsg("Ingresá un correo electrónico válido.");
      return;
    }
    if (isDisposableEmail(cleanEmail)) {
      setErrorMsg("Por seguridad, no aceptamos correos temporales o desechables.");
      return;
    }
    if (!strength.isValid) {
      setErrorMsg("La contraseña debe cumplir los 5 requisitos de seguridad.");
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg("Debés aceptar los Términos y Condiciones y la Política de Privacidad.");
      return;
    }

    setLoading(true);
    try {
      const derivedName = cleanEmail.split("@")[0].replace(/[._-]+/g, " ");
      const res = await authClient.signUp.email({
        email: cleanEmail,
        password,
        name: derivedName || "Builder",
        callbackURL: "/onboarding",
      });
      if (res.error) {
        setErrorMsg(res.error.message || "No pudimos crear tu cuenta. Verificá los datos.");
        return;
      }
      router.push("/onboarding");
      router.refresh();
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
        <h1 className="text-2xl font-bold tracking-tight">Creá tu cuenta en segundos</h1>
        <p className="text-sm text-muted-foreground">
          Empezá gratis tu ruta Full-Stack &amp; Applied AI y personalizá tu perfil al ingresar.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="outline" onClick={() => handleOAuth("github")} className="w-full gap-2">
          <TechIcon name="github" size={16} colored={false} />
          Continuar con GitHub
        </Button>
        <Button type="button" variant="outline" onClick={() => handleOAuth("google")} className="w-full gap-2">
          <TechIcon name="gemini" size={16} />
          Continuar con Google
        </Button>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">o registrate con email</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="register-email">Correo electrónico</Label>
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@correo.com"
            className="mt-1.5"
            required
          />
        </div>

        <div>
          <Label htmlFor="register-password">Contraseña</Label>
          <div className="relative mt-1.5">
            <Input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 10 caracteres"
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

          <div className="mt-2.5 space-y-2">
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
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Seguridad: {strength.label}</span>
              <span className="flex flex-wrap gap-2">
                {[
                  { ok: strength.checks.minLength, label: "10+" },
                  { ok: strength.checks.hasUpper, label: "A–Z" },
                  { ok: strength.checks.hasLower, label: "a–z" },
                  { ok: strength.checks.hasNumber, label: "0–9" },
                  { ok: strength.checks.hasSymbol, label: "#$%" },
                ].map((rule) => (
                  <span key={rule.label} className={cn("inline-flex items-center gap-0.5", rule.ok && "text-emerald-400")}>
                    {rule.ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                    {rule.label}
                  </span>
                ))}
              </span>
            </div>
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

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Crear cuenta y continuar
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        ¿Ya tenés cuenta?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Iniciar sesión
        </Link>
      </p>
    </div>
  );
}
