"use client";

import * as React from "react";
import { Check, Copy, Link2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CopyPortfolioButtonProps {
  username: string;
  label?: string;
  copiedLabel?: string;
  variant?: "default" | "outline" | "ghost" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
  testId?: string;
  showIconOnly?: boolean;
}

export function CopyPortfolioButton({
  username,
  label = "Copiar enlace público",
  copiedLabel = "Enlace copiado",
  variant = "outline",
  size = "sm",
  className,
  testId = "copy-portfolio-url",
  showIconOnly = false,
}: CopyPortfolioButtonProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    const path = `/p/${username}`;
    const fullUrl = typeof window !== "undefined" ? `${window.location.origin}${path}` : path;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      toast.success("URL pública del portafolio copiada al portapapeles.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.info(`URL pública: ${fullUrl}`);
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={handleCopy}
      data-testid={testId}
      title={`Copiar URL pública (/p/${username})`}
      className={cn(className)}
    >
      {copied ? (
        <Check className={cn("h-3.5 w-3.5 text-emerald-400", !showIconOnly && "mr-1.5")} />
      ) : showIconOnly ? (
        <Copy className="h-3.5 w-3.5" />
      ) : (
        <Link2 className="mr-1.5 h-3.5 w-3.5" />
      )}
      {!showIconOnly ? <span>{copied ? copiedLabel : label}</span> : null}
    </Button>
  );
}
