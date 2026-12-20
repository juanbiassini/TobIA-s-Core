"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { TechIcon } from "@/components/common/tech-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [totpCode, setTotpCode] = React.useState("");
  const [needsTwoFactor, setNeedsTwoFactor] = React.useState(false);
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

  const handleOAuth = async (provider: "github" | "google") => {
    if (!oauth[provider]) {
      toast.info(
        `El acceso con ${provider === "github" ? "GitHub" : "Google"} se activa al agregar las claves OAuth en .env.local. Mientras tanto, ingresá con tu correo y contraseña.`,
      );
      return;
    }
    await authClient.signIn.social({ provider, callbackURL: "/dashboard" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await authClient.signIn.email({ email: email.trim(), password });
      if (res.error) {
        if (res.error.status === 429) {
          setErrorMsg("Demasiados intentos fallidos. Esperá unos minutos antes de reintentar.");
        } else {
          // Generic error to avoid user enumeration
          setErrorMsg("Correo o contraseña incorrectos.");
        }
        return;
      }
      if ((res.data as { twoFactorRedirect?: boolean } | null)?.twoFactorRedirect) {
        setNeedsTwoFactor(true);
        return;
      }
      router.push("/dashboard");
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
      const res = await authClient.twoFactor.verifyTotp({ code: totpCode.trim() });
      if (res.error) {
        setErrorMsg("Código de verificación inválido o expirado.");
        return;
      }
      router.push("/dashboard");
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
          <h1 className="text-2xl font-bold tracking-tight">Verificación en dos pasos</h1>
          <p className="text-sm text-muted-foreground">Ingresá el código de 6 dígitos de tu app autenticadora.</p>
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
          <Button type="submit" className="w-full" disabled={loading}>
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
        <h1 className="text-2xl font-bold tracking-tight">Iniciar sesión</h1>
        <p className="text-sm text-muted-foreground">
          Accedé a tu progreso del bootcamp, portafolio y emprendimientos.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="outline" onClick={() => handleOAuth("github")} className="w-full gap-2">
          <TechIcon name="github" size={16} colored={false} />
          GitHub
        </Button>
        <Button type="button" variant="outline" onClick={() => handleOAuth("google")} className="w-full gap-2">
          <TechIcon name="gemini" size={16} />
          Google
        </Button>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">o con tu correo</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="login-email">Correo electrónico</Label>
          <Input
            id="login-email"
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
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password">Contraseña</Label>
            <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <div className="relative mt-1.5">
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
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
          <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {errorMsg}
          </div>
        ) : null}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Ingresar
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        ¿Todavía no tenés cuenta?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Registrate gratis
        </Link>
      </p>
    </div>
  );
}
