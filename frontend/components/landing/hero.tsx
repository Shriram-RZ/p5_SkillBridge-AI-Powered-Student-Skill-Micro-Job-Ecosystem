"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Star, TrendingUp, Users, Briefcase, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";

const FLOATING_CARDS = [
  {
    title: "92% Match",
    sub: "Frontend Internship · Linear",
    icon: Briefcase,
    accent: "from-[hsl(var(--electric))] to-[hsl(var(--violet))]",
    pos: "left-[2%] top-[15%]",
    delay: 0.2,
  },
  {
    title: "+1,240 XP",
    sub: "Achievement unlocked",
    icon: Star,
    accent: "from-[hsl(var(--neon))] to-[hsl(var(--electric))]",
    pos: "right-[2%] top-[10%]",
    delay: 0.4,
  },
  {
    title: "Skill score 87",
    sub: "Backend +12 this week",
    icon: TrendingUp,
    accent: "from-[hsl(var(--violet))] to-[hsl(var(--cyber))]",
    pos: "left-[4%] bottom-[18%]",
    delay: 0.6,
  },
  {
    title: "3 new gigs",
    sub: "AI-matched for you",
    icon: Zap,
    accent: "from-[hsl(var(--cyber))] to-[hsl(var(--violet))]",
    pos: "right-[4%] bottom-[14%]",
    delay: 0.8,
  },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-24 sm:pt-40 sm:pb-32">
      <div className="absolute inset-0 grid-bg opacity-50" />
      <div className="absolute inset-0 bg-grid-glow" />
      <div className="absolute left-1/2 top-1/2 -z-10 h-[480px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[hsl(var(--violet))]/20 blur-[120px]" />

      <div className="container relative">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-muted-foreground backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[hsl(var(--neon))] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[hsl(var(--neon))]" />
            </span>
            AI-native career platform · live for students
          </div>

          <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl">
            <span className="gradient-text">Bridge skills to</span>
            <br />
            <span className="gradient-text-brand">real opportunities</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base text-muted-foreground sm:text-lg">
            AI analyzes your resume, GitHub, and portfolio — then maps a personalized career roadmap, matches you to
            internships and micro-jobs, and helps you build the work that gets you hired.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="group">
              <Link href="/signup">
                Start free
                <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="#skill-analyzer">
                <Sparkles className="text-[hsl(var(--electric))]" />
                See AI in action
              </Link>
            </Button>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[hsl(var(--electric))]" />
              <span>14,200+ students</span>
            </div>
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-[hsl(var(--violet))]" />
              <span>2,800+ opportunities</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-[hsl(var(--neon))]" />
              <span>4.9 / 5 average rating</span>
            </div>
          </div>
        </motion.div>

        <div className="relative mx-auto mt-16 hidden h-[420px] max-w-5xl md:block">
          {FLOATING_CARDS.map((c, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, delay: c.delay, ease: "easeOut" }}
              className={`absolute ${c.pos}`}
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut" }}
                className="glass-strong glow-border w-[260px] rounded-2xl p-4 shadow-2xl"
              >
                <div className="flex items-center gap-3">
                  <div className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${c.accent} shadow-glow-soft`}>
                    <c.icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="font-display text-base font-semibold">{c.title}</div>
                    <div className="text-xs text-muted-foreground">{c.sub}</div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          ))}

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.3 }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="relative h-72 w-72">
              <div className="absolute inset-0 animate-spin rounded-full bg-aurora opacity-40 blur-3xl" style={{ animationDuration: "12s" }} />
              <div className="absolute inset-6 rounded-full border border-white/10 bg-black/40 backdrop-blur-xl shadow-glow" />
              <div className="absolute inset-14 rounded-full border border-white/10 bg-black/60" />
              <div className="absolute inset-0 grid place-items-center">
                <div className="text-center">
                  <div className="font-display text-5xl font-bold gradient-text-brand">87</div>
                  <div className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">Skill Score</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
