"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

export function CTA() {
  return (
    <section className="relative py-24 sm:py-28">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-3xl border border-white/10"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--electric))]/30 via-[hsl(var(--violet))]/30 to-[hsl(var(--cyber))]/30" />
          <div className="absolute inset-0 grid-bg opacity-30" />
          <div className="absolute -left-20 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-[hsl(var(--electric))]/30 blur-3xl" />
          <div className="absolute -right-20 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-[hsl(var(--violet))]/30 blur-3xl" />

          <div className="relative grid gap-8 p-10 text-center md:p-16">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs text-muted-foreground backdrop-blur">
              <Sparkles className="h-3 w-3 text-[hsl(var(--electric))]" />
              Build the next 6 months of your career today
            </div>
            <h3 className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              <span className="gradient-text">Your future self</span>
              <br />
              <span className="gradient-text-brand">will thank you.</span>
            </h3>
            <p className="mx-auto max-w-xl text-base text-muted-foreground">
              Join 14,000+ students using AI to land internships, ship projects, and earn while they study.
            </p>
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/signup">
                  Start free
                  <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link href="/login">I already have an account</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
