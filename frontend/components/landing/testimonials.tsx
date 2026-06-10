"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";

const QUOTES = [
  {
    name: "Aarav Mehta",
    role: "CS junior · IIT Bombay",
    text: "I went from zero callbacks to 4 interviews in 3 weeks. The AI roadmap actually made the path obvious.",
    accent: "from-[hsl(var(--electric))] to-[hsl(var(--violet))]",
  },
  {
    name: "Priya Nair",
    role: "Design student · NID",
    text: "Portfolio builder did in one afternoon what I'd been procrastinating for 6 months. Already booked my first freelance gig.",
    accent: "from-[hsl(var(--violet))] to-[hsl(var(--cyber))]",
  },
  {
    name: "Daniel Kim",
    role: "Bootcamp grad",
    text: "The mock interview coach is brutal in the best way. My behavioral answers got way sharper after a week.",
    accent: "from-[hsl(var(--cyber))] to-[hsl(var(--neon))]",
  },
  {
    name: "Sara Chen",
    role: "Recruiter · early-stage YC",
    text: "We post a gig and within hours we get five strong, AI-vetted student applicants. It saves us a week.",
    accent: "from-[hsl(var(--neon))] to-[hsl(var(--electric))]",
  },
];

export function Testimonials() {
  return (
    <section className="relative py-24 sm:py-28">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-[hsl(var(--electric))]">
            Loved by students
          </div>
          <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="gradient-text">A community of</span>{" "}
            <span className="gradient-text-brand">14,000+ builders</span>
          </h2>
        </motion.div>

        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {QUOTES.map((q, i) => (
            <motion.div
              key={q.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="glass-card glow-border p-6"
            >
              <Quote className="h-5 w-5 text-[hsl(var(--electric))]" />
              <p className="mt-3 text-sm leading-relaxed text-foreground/90">{q.text}</p>
              <div className="mt-5 flex items-center gap-3">
                <div
                  className={`grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br ${q.accent} text-xs font-semibold text-white`}
                >
                  {q.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div>
                  <div className="text-sm font-medium">{q.name}</div>
                  <div className="text-xs text-muted-foreground">{q.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
