"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Sparkles, Github, Globe, FileText, Target } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/dashboard/page-header";
import { SkillRadar } from "@/components/dashboard/skill-radar";

import { api, ApiError } from "@/lib/api";
import type { SkillAnalysis } from "@/lib/types";

const STAGES = [
  "Reading resume",
  "Scanning GitHub",
  "Analyzing projects",
  "Mapping skills",
  "Generating recommendations",
];

export default function SkillAnalyzerPage() {
  const [resumeText, setResumeText] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [targetRole, setTargetRole] = useState("");

  const [analyzing, setAnalyzing] = useState(false);
  const [stage, setStage] = useState(0);
  const [result, setResult] = useState<SkillAnalysis | null>(null);

  async function analyze() {
    if (!resumeText && !githubUrl && !portfolioUrl) {
      toast.error("Add at least one source — resume, GitHub, or portfolio.");
      return;
    }
    setAnalyzing(true);
    setResult(null);
    setStage(0);

    const stageInterval = setInterval(() => {
      setStage((s) => (s < STAGES.length - 1 ? s + 1 : s));
    }, 1200);

    try {
      const data = await api<SkillAnalysis>("/api/v1/skills/analyze", {
        method: "POST",
        json: {
          resume_text: resumeText || null,
          github_url: githubUrl || null,
          portfolio_url: portfolioUrl || null,
          target_role: targetRole || null,
        },
      });
      setResult(data);
      toast.success("Analysis complete!");
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Analysis failed";
      toast.error(msg);
    } finally {
      clearInterval(stageInterval);
      setAnalyzing(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="AI Skill Analyzer"
        title="Map your career-readiness in 30 seconds"
        subtitle="Drop in your resume, GitHub, and portfolio. Groq scores you across 7 dimensions."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[hsl(var(--electric))]" /> Inputs
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="resume">Resume text</Label>
              <Textarea
                id="resume"
                placeholder="Paste your resume content (or a quick bio with experience + projects)…"
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                className="min-h-[160px]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="github">GitHub URL</Label>
                <div className="relative">
                  <Github className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="github"
                    placeholder="https://github.com/you"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="portfolio">Portfolio URL</Label>
                <div className="relative">
                  <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="portfolio"
                    placeholder="https://your-site.com"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="target">Target role</Label>
              <div className="relative">
                <Target className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="target"
                  placeholder="e.g. AI Engineer, Frontend Intern, Product Designer"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Button onClick={analyze} disabled={analyzing} size="lg" className="w-full">
              {analyzing ? <Loader2 className="animate-spin" /> : <Sparkles />}
              {analyzing ? "Analyzing…" : "Run analysis"}
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {analyzing && !result && (
              <motion.div
                key="analyzing"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="glass-card glow-border p-6"
              >
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-[hsl(var(--electric))]" />
                  <span className="text-sm font-medium">{STAGES[stage]}…</span>
                </div>
                <div className="mt-4 space-y-2">
                  {STAGES.map((s, i) => (
                    <div key={s} className="flex items-center gap-2 text-sm">
                      <div
                        className={`h-1.5 w-1.5 rounded-full ${
                          i < stage
                            ? "bg-[hsl(var(--neon))]"
                            : i === stage
                            ? "animate-pulse bg-[hsl(var(--electric))]"
                            : "bg-white/10"
                        }`}
                      />
                      <span className={i <= stage ? "text-foreground" : "text-muted-foreground/50"}>
                        {s}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {result && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <SkillRadar radar={result.radar} overall={result.overall_score} />

                {result.summary && (
                  <Card>
                    <CardHeader>
                      <CardTitle>AI summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{result.summary}</p>
                    </CardContent>
                  </Card>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-emerald-300">Strengths</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {result.strengths.length ? (
                        result.strengths.map((s) => (
                          <div key={s} className="flex gap-2 text-sm">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400" />
                            <span>{s}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground">No strengths returned.</p>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-amber-300">Growth gaps</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {result.weaknesses.length ? (
                        result.weaknesses.map((s) => (
                          <div key={s} className="flex gap-2 text-sm">
                            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" />
                            <span>{s}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground">Nothing major flagged.</p>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {result.missing_skills.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Skills to add</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                      {result.missing_skills.map((s) => (
                        <Badge key={s} variant="brand">
                          {s}
                        </Badge>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {result.growth_recommendations.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Next moves</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {result.growth_recommendations.map((rec) => (
                        <div key={rec.title} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                          <div className="flex items-center justify-between">
                            <div className="text-sm font-semibold">{rec.title}</div>
                            {rec.duration_weeks && (
                              <Badge variant="ghost">{rec.duration_weeks}w</Badge>
                            )}
                          </div>
                          {rec.why && <div className="mt-1 text-xs text-muted-foreground">{rec.why}</div>}
                          {rec.action && (
                            <div className="mt-2 text-sm">
                              <span className="text-[hsl(var(--electric))]">→</span> {rec.action}
                            </div>
                          )}
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            )}

            {!analyzing && !result && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-card flex h-full min-h-[300px] flex-col items-center justify-center gap-3 p-8 text-center"
              >
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[hsl(var(--electric))] to-[hsl(var(--violet))] shadow-glow-soft">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <div className="font-display text-lg font-semibold">Your analysis will appear here</div>
                <p className="max-w-sm text-sm text-muted-foreground">
                  Add at least one input on the left and hit run. We&apos;ll handle the rest in seconds.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
