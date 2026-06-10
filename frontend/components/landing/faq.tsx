"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

const FAQS = [
  {
    q: "Is SkillBridge really free for students?",
    a: "Yes. The student plan is free forever and gives you the AI skill analyzer, a career roadmap, micro-job applications, and a public portfolio. Pro adds unlimited usage, mock interviews, and analytics.",
  },
  {
    q: "Which AI model powers SkillBridge?",
    a: "We use Groq-hosted Llama models for their speed and reasoning quality. Outputs are structured JSON with retry handling, so the experience stays snappy and reliable.",
  },
  {
    q: "Can I post a gig as a startup or recruiter?",
    a: "Absolutely. Sign up with the Startup or Recruiter role to post micro-jobs and internships. Our matching engine surfaces the best-fit students and writes AI-vetted proposals.",
  },
  {
    q: "Is my resume data safe?",
    a: "Files are stored on Cloudinary with private access. Your raw text is encrypted at rest and only used to generate your personal analyses — never shared, never used to train models.",
  },
  {
    q: "Do you support international students?",
    a: "Yes. Roadmaps, projects, and gigs are localized when location is set. The AI suggests remote-first opportunities so you can earn while studying anywhere.",
  },
  {
    q: "What if I don't have a target role yet?",
    a: "That's okay — the analyzer infers a target role from your projects and interests, then suggests three career paths to compare side-by-side.",
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="relative py-24 sm:py-28">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-[hsl(var(--neon))]">
            FAQ
          </div>
          <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="gradient-text">Questions,</span>{" "}
            <span className="gradient-text-brand">answered</span>
          </h2>
        </motion.div>

        <div className="mx-auto mt-12 max-w-2xl space-y-3">
          {FAQS.map((item, i) => {
            const isOpen = open === i;
            return (
              <motion.div
                key={item.q}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                className="glass-card overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="font-medium">{item.q}</span>
                  <Plus
                    className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 text-sm text-muted-foreground">{item.a}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
