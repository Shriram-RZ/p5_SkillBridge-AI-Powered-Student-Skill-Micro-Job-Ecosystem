"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  Briefcase,
  Compass,
  GraduationCap,
  Handshake,
  Layers,
  MessageSquare,
  Sparkles,
  Trophy,
} from "lucide-react";

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI Skill Analyzer",
    description: "Drop your resume + GitHub. Get scores, radar charts, and a 14-day growth plan.",
    accent: "from-[hsl(var(--electric))] to-[hsl(var(--violet))]",
  },
  {
    icon: Compass,
    title: "AI Career Roadmap",
    description: "Pick a target role. Get a month-by-month plan with skills, projects, and milestones.",
    accent: "from-[hsl(var(--violet))] to-[hsl(var(--cyber))]",
  },
  {
    icon: Briefcase,
    title: "Smart Job Matching",
    description: "Compatibility scores for every gig. Stop scrolling — start applying to fit.",
    accent: "from-[hsl(var(--cyber))] to-[hsl(var(--electric))]",
  },
  {
    icon: Layers,
    title: "Portfolio Builder",
    description: "AI writes case studies, picks templates, and ships a public portfolio in minutes.",
    accent: "from-[hsl(var(--neon))] to-[hsl(var(--electric))]",
  },
  {
    icon: GraduationCap,
    title: "AI Study Assistant",
    description: "Notes, flashcards, quizzes, code help. A patient tutor for every concept.",
    accent: "from-[hsl(var(--electric))] to-[hsl(var(--neon))]",
  },
  {
    icon: MessageSquare,
    title: "Mock Interview Coach",
    description: "Behavioral, technical, and coding interviews with structured AI feedback.",
    accent: "from-[hsl(var(--violet))] to-[hsl(var(--electric))]",
  },
  {
    icon: Handshake,
    title: "Collaboration Hub",
    description: "Form teams, find hackathon teammates, brainstorm startup ideas in real time.",
    accent: "from-[hsl(var(--cyber))] to-[hsl(var(--neon))]",
  },
  {
    icon: Trophy,
    title: "Gamified Growth",
    description: "XP, badges, streaks, leaderboards — your progress, made addictive.",
    accent: "from-[hsl(var(--neon))] to-[hsl(var(--violet))]",
  },
  {
    icon: BarChart3,
    title: "Live Analytics",
    description: "See your readiness, application funnel, and skill velocity in one view.",
    accent: "from-[hsl(var(--electric))] to-[hsl(var(--cyber))]",
  },
];

export function Features() {
  return (
    <section id="features" className="relative py-24 sm:py-32">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-[hsl(var(--electric))]">
            Everything you need
          </div>
          <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="gradient-text">A complete career OS</span>
            <br />
            <span className="gradient-text-brand">built for students</span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            Nine deeply integrated AI surfaces. One workspace. Zero noise.
          </p>
        </motion.div>

        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="group relative"
            >
              <div className="glass-card glow-border h-full p-6 transition-transform duration-300 group-hover:-translate-y-1">
                <div className={`mb-4 grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${f.accent} shadow-glow-soft`}>
                  <f.icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="font-display text-lg font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{f.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
