"use client";

import { motion } from "framer-motion";
import { type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  accent?: string;
  delay?: number;
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "from-[hsl(var(--electric))] to-[hsl(var(--violet))]",
  delay = 0,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="glass-card glow-border p-5"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-widest text-muted-foreground">{label}</span>
        <div className={cn("grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br shadow-glow-soft", accent)}>
          <Icon className="h-4 w-4 text-white" />
        </div>
      </div>
      <div className="mt-3 font-display text-3xl font-bold gradient-text">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </motion.div>
  );
}
