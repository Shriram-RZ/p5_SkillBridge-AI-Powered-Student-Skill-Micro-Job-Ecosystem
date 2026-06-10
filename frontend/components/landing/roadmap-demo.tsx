"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Circle, Compass } from "lucide-react";

const STEPS = [
  { title: "Master FastAPI fundamentals", duration: "2 weeks", category: "skill", done: true },
  { title: "Build AI study buddy (Next.js + FastAPI + Groq)", duration: "3 weeks", category: "project", done: true },
  { title: "Ship vector search project with pgvector", duration: "2 weeks", category: "project", done: false, active: true },
  { title: "Pair-program 5 LeetCode mediums", duration: "2 weeks", category: "interview", done: false },
  { title: "Open-source: contribute 2 PRs to LangChain", duration: "3 weeks", category: "networking", done: false },
  { title: "Polish portfolio + apply to 8 internships", duration: "2 weeks", category: "portfolio", done: false },
];

const CATEGORY_COLOR: Record<string, string> = {
  skill: "from-[hsl(var(--electric))] to-[hsl(var(--violet))]",
  project: "from-[hsl(var(--violet))] to-[hsl(var(--cyber))]",
  interview: "from-[hsl(var(--cyber))] to-[hsl(var(--neon))]",
  networking: "from-[hsl(var(--neon))] to-[hsl(var(--electric))]",
  portfolio: "from-[hsl(var(--electric))] to-[hsl(var(--neon))]",
};

export function RoadmapDemo() {
  return (
    <section id="roadmap" className="relative py-24 sm:py-28">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="mb-3 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[hsl(var(--neon))]">
            <Compass className="h-3 w-3" />
            Career Roadmap
          </div>
          <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="gradient-text">A plan you can</span>{" "}
            <span className="gradient-text-brand">actually finish</span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            Goal: <span className="text-foreground font-medium">AI Engineer · 6 months</span>
          </p>
        </motion.div>

        <div className="mx-auto mt-14 max-w-3xl">
          <div className="relative">
            <div className="absolute left-[19px] top-2 bottom-2 w-px bg-gradient-to-b from-[hsl(var(--electric))] via-[hsl(var(--violet))] to-transparent opacity-50" />
            <div className="space-y-3">
              {STEPS.map((step, i) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                  className="relative flex items-start gap-4"
                >
                  <div
                    className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border ${
                      step.done
                        ? "border-emerald-400/40 bg-emerald-400/10"
                        : step.active
                        ? "border-white/20 bg-gradient-to-br " + CATEGORY_COLOR[step.category] + " shadow-glow-soft"
                        : "border-white/10 bg-white/[0.03]"
                    }`}
                  >
                    {step.done ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : step.active ? (
                      <span className="relative">
                        <span className="absolute -inset-1 animate-ping rounded-full bg-white/40" />
                        <Circle className="h-3 w-3 text-white" />
                      </span>
                    ) : (
                      <Circle className="h-3 w-3 text-muted-foreground" />
                    )}
                  </div>
                  <div className="glass-card flex-1 px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-sm font-medium">{step.title}</div>
                      <div className="text-xs text-muted-foreground">{step.duration}</div>
                    </div>
                    <div className="mt-1 text-xs uppercase tracking-widest text-muted-foreground/70">
                      {step.category}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
