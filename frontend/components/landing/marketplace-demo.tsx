"use client";

import { motion } from "framer-motion";
import { Briefcase, Clock, MapPin, Sparkles, Zap } from "lucide-react";

import { Badge } from "@/components/ui/badge";

const JOBS = [
  {
    company: "Linear",
    title: "Frontend Engineering Intern",
    location: "Remote · 12 weeks",
    pay: "$3,200/mo",
    skills: ["React", "TypeScript", "GraphQL"],
    match: 92,
    hot: true,
  },
  {
    company: "Vercel",
    title: "AI Developer Experience",
    location: "Remote · 10 weeks",
    pay: "$3,800/mo",
    skills: ["Next.js", "AI SDK", "Edge"],
    match: 88,
  },
  {
    company: "Indie startup",
    title: "Build AI chatbot for SaaS",
    location: "Remote · 3 weeks",
    pay: "$1,400 fixed",
    skills: ["Python", "FastAPI", "LLMs"],
    match: 84,
  },
  {
    company: "Local agency",
    title: "Modern landing page",
    location: "Remote · 1 week",
    pay: "$650 fixed",
    skills: ["Tailwind", "Framer Motion"],
    match: 79,
  },
];

export function MarketplaceDemo() {
  return (
    <section id="marketplace" className="relative py-24 sm:py-28">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="mb-3 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[hsl(var(--cyber))]">
            <Briefcase className="h-3 w-3" />
            Micro-Job Marketplace
          </div>
          <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="gradient-text">Real gigs.</span>{" "}
            <span className="gradient-text-brand">AI-matched.</span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            Stop scrolling job boards. We surface only the gigs that fit your skills, calendar, and ambition.
          </p>
        </motion.div>

        <div className="mx-auto mt-14 grid max-w-5xl gap-4 lg:grid-cols-2">
          {JOBS.map((job, i) => (
            <motion.div
              key={job.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              whileHover={{ y: -3 }}
              className="glass-card glow-border group relative cursor-pointer p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
                    {job.company}
                    {job.hot && (
                      <Badge variant="warning">
                        <Zap className="h-3 w-3" /> trending
                      </Badge>
                    )}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-semibold">{job.title}</h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {job.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {job.pay}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs uppercase tracking-widest text-muted-foreground">Match</div>
                  <div className="font-display text-2xl font-bold gradient-text-brand">{job.match}%</div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {job.skills.map((s) => (
                  <Badge key={s} variant="ghost" className="text-[11px]">
                    {s}
                  </Badge>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-1 text-xs text-[hsl(var(--electric))]">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI proposal ready
                </div>
                <button
                  type="button"
                  className="rounded-lg bg-white/[0.06] px-3 py-1 text-xs font-medium text-foreground transition-colors group-hover:bg-gradient-to-br group-hover:from-[hsl(var(--electric))] group-hover:to-[hsl(var(--violet))] group-hover:text-white"
                >
                  Apply →
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
