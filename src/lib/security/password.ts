export interface PasswordCheckResult {
  isValid: boolean;
  score: 0 | 1 | 2 | 3 | 4 | 5;
  label: string;
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordCheckResult {
  const checks = {
    minLength: password.length >= 10,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSymbol: /[^A-Za-z0-9]/.test(password),
  };

  const score = (
    (checks.minLength ? 1 : 0) +
    (checks.hasUpper ? 1 : 0) +
    (checks.hasLower ? 1 : 0) +
    (checks.hasNumber ? 1 : 0) +
    (checks.hasSymbol ? 1 : 0)
  ) as 0 | 1 | 2 | 3 | 4 | 5;

  const labels: Record<number, string> = {
    0: "Sin contraseña",
    1: "Muy débil",
    2: "Débil",
    3: "Aceptable",
    4: "Fuerte",
    5: "Muy segura",
  };

  return {
    isValid: score === 5,
    score,
    label: labels[score],
    checks,
  };
}
