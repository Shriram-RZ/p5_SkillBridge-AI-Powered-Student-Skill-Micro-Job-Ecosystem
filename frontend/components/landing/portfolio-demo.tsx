"use client";

import { motion } from "framer-motion";
import { ExternalLink, Github, Sparkles, Star } from "lucide-react";

const PROJECTS = [
  {
    title: "Lumen — AI study companion",
    blurb: "Notes → flashcards in <2s. Built with Next.js, FastAPI, Groq.",
    stack: ["Next.js", "FastAPI", "pgvector"],
    stars: 412,
  },
  {
    title: "RailRoute Live",
    blurb: "Real-time train delay map for South India. Open-source.",
    stack: ["TypeScript", "Mapbox", "Redis"],
    stars: 184,
  },
  {
    title: "Drift — focus timer",
    blurb: "Pomodoro that actually keeps you off TikTok. Mobile + macOS.",
    stack: ["Swift", "Kotlin"],
    stars: 96,
  },
];

export function PortfolioDemo() {
  return (
    <section className="relative py-24 sm:py-28">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-[hsl(var(--neon))]">
            Portfolio Builder
          </div>
          <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="gradient-text">Ship a portfolio</span>{" "}
            <span className="gradient-text-brand">recruiters remember</span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mx-auto mt-14 max-w-5xl"
        >
          <div className="glass-strong glow-border overflow-hidden rounded-3xl">
            <div className="flex items-center gap-2 border-b border-white/10 bg-black/40 px-4 py-3">
              <div className="flex gap-1.5">
                <span className="h-3 w-3 rounded-full bg-rose-400/70" />
                <span className="h-3 w-3 rounded-full bg-amber-400/70" />
                <span className="h-3 w-3 rounded-full bg-emerald-400/70" />
              </div>
              <div className="ml-3 flex-1 truncate rounded-md bg-white/[0.05] px-3 py-1 text-xs text-muted-foreground">
                jane.skillbridge.app
              </div>
              <div className="text-xs text-muted-foreground">Aurora template</div>
            </div>

            <div className="grid gap-6 p-8 md:grid-cols-[1fr_2fr]">
              <div>
                <div className="text-xs uppercase tracking-widest text-[hsl(var(--electric))]">Hello, I&apos;m</div>
                <div className="mt-1 font-display text-3xl font-bold">Jane Patel</div>
                <div className="mt-1 text-muted-foreground">CS junior · building AI tools that help students learn faster</div>
                <div className="mt-5 flex gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-3 py-1 text-xs">
                    <Github className="h-3 w-3" /> @jane
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-3 py-1 text-xs">
                    <ExternalLink className="h-3 w-3" /> live demo
                  </span>
                </div>
                <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs text-muted-foreground">
                  <div className="mb-2 inline-flex items-center gap-1 text-[hsl(var(--neon))]">
                    <Sparkles className="h-3 w-3" /> AI-written summary
                  </div>
                  Shipped 3 production AI projects this year, contributed to LangChain, and runs a 1.2k-member student dev community.
                </div>
              </div>
              <div className="grid gap-3">
                {PROJECTS.map((p, i) => (
                  <motion.div
                    key={p.title}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.1 }}
                    className="glass-card flex items-start justify-between gap-4 p-4"
                  >
                    <div>
                      <div className="font-semibold">{p.title}</div>
                      <div className="text-xs text-muted-foreground">{p.blurb}</div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {p.stack.map((s) => (
                          <span key={s} className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] text-muted-foreground">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1 text-xs text-amber-300">
                      <Star className="h-3.5 w-3.5 fill-amber-300" />
                      {p.stars}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
