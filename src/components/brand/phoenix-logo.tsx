"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface PhoenixLogoProps {
  size?: number;
  withWordmark?: boolean;
  subtitle?: string;
  className?: string;
}

export function PhoenixLogo({ size = 36, withWordmark = true, subtitle, className }: PhoenixLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        style={{ width: size, height: size }}
        className="relative shrink-0 overflow-hidden rounded-xl border border-primary/25 bg-[#0B1120] shadow-sm shadow-primary/20"
      >
        <Image
          src="/images/brand/phoenix-logo.jpg"
          alt="TobIA's Core — Ave Fénix Azul"
          width={size}
          height={size}
          className="h-full w-full object-cover"
          priority
        />
      </span>
      {withWordmark ? (
        <span className="flex flex-col leading-none">
          <span className="text-base font-bold tracking-tight text-foreground">
            Tob<span className="text-primary">IA</span>&apos;s Core
          </span>
          {subtitle ? (
            <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {subtitle}
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
