"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { evaluatePasswordStrength } from "@/lib/security/password";

function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPassword] = React.useState("");
  const [show, setShow] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const strength = evaluatePasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!token) {
      setErrorMsg("El enlace de recuperación no es válido o expiró.");
      return;
    }
    if (!strength.isValid) {
      setErrorMsg("Usá una contraseña de al menos 10 caracteres con mayúscula, minúscula, número y símbolo.");
      return;
    }
    setLoading(true);
    try {
      const res = await authClient.resetPassword({ newPassword: password, token });
      if (res.error) {
        setErrorMsg("El enlace expiró o ya fue utilizado.");
        return;
      }
      setDone(true);
      setTimeout(() => router.push("/login"), 1800);
    } catch {
      setErrorMsg("No pudimos actualizar tu contraseña.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="space-y-4">
        <CheckCircle2 className="h-10 w-10 text-emerald-400" />
        <h1 className="text-2xl font-bold tracking-tight">Contraseña actualizada</h1>
        <p className="text-sm text-muted-foreground">Te redirigimos al inicio de sesión...</p>
        <Button asChild className="w-full">
          <Link href="/login">Ir a iniciar sesión</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Creá una nueva contraseña</h1>
        <p className="mt-1 text-sm text-muted-foreground">Mínimo 10 caracteres, mayúscula, minúscula, número y símbolo.</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="new-password">Nueva contraseña</Label>
          <div className="relative mt-1.5">
            <Input
              id="new-password"
              type={show ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Fortaleza: {strength.label}</p>
        </div>
        {errorMsg ? <p className="text-xs text-destructive">{errorMsg}</p> : null}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Guardar contraseña
        </Button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <React.Suspense fallback={<div className="text-sm text-muted-foreground">Cargando formulario...</div>}>
      <ResetPasswordForm />
    </React.Suspense>
  );
}
