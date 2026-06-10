"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

const PLANS = [
  {
    name: "Student",
    price: "$0",
    cadence: "forever",
    blurb: "Everything you need to start.",
    features: [
      "AI skill analyzer (3/mo)",
      "1 career roadmap",
      "Apply to micro-jobs & internships",
      "Public portfolio",
      "Study assistant (basic)",
    ],
    cta: "Start free",
    href: "/signup",
  },
  {
    name: "Pro",
    price: "$8",
    cadence: "/month",
    blurb: "For serious career growth.",
    features: [
      "Unlimited AI analyses",
      "Unlimited roadmaps",
      "Priority job matching",
      "Mock interview coach",
      "AI proposal writer",
      "Portfolio analytics",
    ],
    cta: "Start 7-day trial",
    href: "/signup?plan=pro",
    featured: true,
  },
  {
    name: "Teams",
    price: "Custom",
    cadence: "for orgs",
    blurb: "Bootcamps, universities, hiring orgs.",
    features: [
      "Everything in Pro",
      "Cohort dashboards",
      "Branded portfolios",
      "API access",
      "Dedicated support",
    ],
    cta: "Talk to us",
    href: "mailto:hello@skillbridge.app",
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="relative py-24 sm:py-28">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-[hsl(var(--violet))]">
            Pricing
          </div>
          <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="gradient-text">Simple plans.</span>{" "}
            <span className="gradient-text-brand">Real impact.</span>
          </h2>
        </motion.div>

        <div className="mx-auto mt-14 grid max-w-5xl gap-4 lg:grid-cols-3">
          {PLANS.map((p, i) => (
            <motion.div
              key={p.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className={`relative ${p.featured ? "lg:-translate-y-2" : ""}`}
            >
              {p.featured && (
                <div className="absolute -inset-px rounded-3xl bg-gradient-to-br from-[hsl(var(--electric))] via-[hsl(var(--violet))] to-[hsl(var(--cyber))] opacity-60 blur-md" />
              )}
              <div
                className={`glass-card relative h-full p-6 ${
                  p.featured ? "border-white/15 ring-1 ring-[hsl(var(--electric))]/30" : ""
                }`}
              >
                {p.featured && (
                  <div className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-gradient-to-br from-[hsl(var(--electric))] to-[hsl(var(--violet))] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white shadow-glow-soft">
                    <Sparkles className="h-3 w-3" /> Most popular
                  </div>
                )}
                <div className="text-sm uppercase tracking-widest text-muted-foreground">{p.name}</div>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="font-display text-4xl font-bold gradient-text">{p.price}</span>
                  <span className="text-sm text-muted-foreground">{p.cadence}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{p.blurb}</p>

                <ul className="mt-5 space-y-2.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--neon))]" />
                      <span className="text-foreground/90">{f}</span>
                    </li>
                  ))}
                </ul>

                <Button asChild className="mt-6 w-full" variant={p.featured ? "default" : "secondary"}>
                  <Link href={p.href}>{p.cta}</Link>
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
