"use client";

import { motion } from "framer-motion";
import { CheckCircle2, FileText, Sparkles, Zap } from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";

import { Badge } from "@/components/ui/badge";

const RADAR = [
  { axis: "Frontend", value: 86 },
  { axis: "Backend", value: 74 },
  { axis: "AI/ML", value: 62 },
  { axis: "DevOps", value: 48 },
  { axis: "Design", value: 71 },
  { axis: "Comms", value: 80 },
];

const STRENGTHS = ["Strong React + TS fluency", "Ships side projects monthly", "Clear written communication"];
const GAPS = ["Add observability/devops", "Deeper SQL fundamentals", "More open-source contributions"];

export function SkillDemo() {
  return (
    <section id="skill-analyzer" className="relative py-24 sm:py-28">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-[hsl(var(--violet))]">
            AI Skill Analyzer
          </div>
          <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="gradient-text">From profile to plan</span>
            <br />
            <span className="gradient-text-brand">in 30 seconds</span>
          </h2>
        </motion.div>

        <div className="mx-auto mt-14 grid max-w-5xl gap-6 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass-card glow-border p-6"
          >
            <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
              <FileText className="h-3.5 w-3.5" />
              Inputs
            </div>
            <div className="mt-4 space-y-3">
              {[
                { label: "Resume.pdf", status: "parsed" },
                { label: "github.com/jane", status: "scanned" },
                { label: "Personal portfolio", status: "indexed" },
                { label: "Target: AI Engineer", status: "received" },
              ].map((row, i) => (
                <motion.div
                  key={row.label}
                  initial={{ opacity: 0, y: 6 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 * i }}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3"
                >
                  <span className="text-sm">{row.label}</span>
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" />
                    {row.status}
                  </Badge>
                </motion.div>
              ))}
            </div>

            <div className="mt-6 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-muted-foreground">
              <Sparkles className="h-4 w-4 text-[hsl(var(--electric))]" />
              <span className="flex-1">Groq analyzing 7 dimensions…</span>
              <Zap className="h-4 w-4 text-[hsl(var(--neon))]" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="glass-card glow-border p-6"
          >
            <div className="flex items-center justify-between">
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Skill Score</div>
              <div className="font-display text-3xl font-bold gradient-text-brand">87</div>
            </div>
            <div className="mt-2 h-48 w-full">
              <ResponsiveContainer>
                <RadarChart data={RADAR} outerRadius="80%">
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis
                    dataKey="axis"
                    tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                  />
                  <Radar
                    dataKey="value"
                    stroke="hsl(var(--electric))"
                    fill="url(#radarGrad)"
                    fillOpacity={0.6}
                  />
                  <defs>
                    <linearGradient id="radarGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--electric))" stopOpacity={0.7} />
                      <stop offset="100%" stopColor="hsl(var(--violet))" stopOpacity={0.4} />
                    </linearGradient>
                  </defs>
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <div className="mb-2 text-xs uppercase tracking-widest text-emerald-300">Strengths</div>
                <ul className="space-y-1.5 text-sm">
                  {STRENGTHS.map((s) => (
                    <li key={s} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span className="text-muted-foreground">{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="mb-2 text-xs uppercase tracking-widest text-amber-300">Growth gaps</div>
                <ul className="space-y-1.5 text-sm">
                  {GAPS.map((s) => (
                    <li key={s} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                      <span className="text-muted-foreground">{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
