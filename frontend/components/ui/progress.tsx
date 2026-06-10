"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
}

export function Progress({ value, max = 100, className, ...props }: ProgressProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div
      className={cn("relative h-2 w-full overflow-hidden rounded-full bg-white/[0.06]", className)}
      {...props}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-[hsl(var(--electric))] via-[hsl(var(--violet))] to-[hsl(var(--neon))] transition-[width] duration-700"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
