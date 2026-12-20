"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

interface AlisBookIconProps {
  size?: number;
  className?: string;
  pulse?: boolean;
}

export function AlisBookIcon({ size = 44, className, pulse = false }: AlisBookIconProps) {
  return (
    <span
      style={{ width: size, height: size }}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-sky-400/40 bg-[#0B1120] shadow-lg shadow-primary/30",
        pulse && "ring-2 ring-cyan-400/30 ring-offset-2 ring-offset-background",
        className,
      )}
    >
      <Image
        src="/images/brand/alis-avatar.jpg"
        alt="Alis — Asistente de aprendizaje"
        width={size}
        height={size}
        className="h-full w-full object-cover"
      />
    </span>
  );
}
