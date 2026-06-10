"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Circle,
  Compass,
  Loader2,
  Sparkles,
  Target,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/dashboard/page-header";

import { api, ApiError } from "@/lib/api";
import type { CareerRoadmap } from "@/lib/types";

const CATEGORY_COLOR: Record<string, string> = {
  skill: "from-[hsl(var(--electric))] to-[hsl(var(--violet))]",
  project: "from-[hsl(var(--violet))] to-[hsl(var(--cyber))]",
  interview: "from-[hsl(var(--cyber))] to-[hsl(var(--neon))]",
  networking: "from-[hsl(var(--neon))] to-[hsl(var(--electric))]",
  portfolio: "from-[hsl(var(--electric))] to-[hsl(var(--neon))]",
};

export default function CareerRoadmapPage() {
  const [targetRole, setTargetRole] = useState("");
  const [months, setMonths] = useState("6");
  const [generating, setGenerating] = useState(false);
  const [roadmap, setRoadmap] = useState<CareerRoadmap | null>(null);
  const [history, setHistory] = useState<CareerRoadmap[]>([]);

  useEffect(() => {
    api<CareerRoadmap[]>("/api/v1/roadmap")
      .then((rows) => {
        setHistory(rows);
        if (rows[0]) setRoadmap(rows[0]);
      })
      .catch(() => {});
  }, []);

  async function generate() {
    if (!targetRole.trim()) {
      toast.error("Pick a target role first.");
      return;
    }
    setGenerating(true);
    try {
      const data = await api<CareerRoadmap>("/api/v1/roadmap", {
        method: "POST",
        json: { target_role: targetRole, timeframe_months: Number(months) || 6 },
      });
      setRoadmap(data);
      setHistory((h) => [data, ...h]);
      toast.success("Roadmap ready!");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not generate roadmap");
    } finally {
      setGenerating(false);
    }
  }

  async function toggleStep(stepId: string) {
    if (!roadmap) return;
    try {
      const updated = await api<CareerRoadmap>(
        `/api/v1/roadmap/${roadmap.id}/steps/${stepId}/toggle`,
        { method: "POST" }
      );
      setRoadmap(updated);
    } catch {
      toast.error("Could not update step");
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="AI Career Roadmap"
        title="A real plan, not vague advice"
        subtitle="Pick a target role. We generate the milestones, projects, and interview prep — month by month."
      />

      <Card className="mb-6">
        <CardContent className="grid gap-3 p-6 md:grid-cols-[2fr_1fr_auto]">
          <div className="space-y-2">
            <Label htmlFor="target">Target role</Label>
            <div className="relative">
              <Target className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="target"
                placeholder="e.g. AI Engineer, Frontend Developer, ML Researcher"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="months">Timeframe (months)</Label>
            <Input
              id="months"
              type="number"
              min={1}
              max={24}
              value={months}
              onChange={(e) => setMonths(e.target.value)}
            />
          </div>
          <Button onClick={generate} disabled={generating} size="lg" className="self-end">
            {generating ? <Loader2 className="animate-spin" /> : <Compass />}
            {generating ? "Building…" : "Generate"}
          </Button>
        </CardContent>
      </Card>

      {roadmap ? (
        <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{roadmap.target_role}</CardTitle>
                <Badge variant="brand">{roadmap.timeframe_months} months</Badge>
              </div>
              {roadmap.summary && (
                <p className="text-sm text-muted-foreground">{roadmap.summary}</p>
              )}
            </CardHeader>
            <CardContent>
              <div className="relative">
                <div className="absolute left-[19px] top-2 bottom-2 w-px bg-gradient-to-b from-[hsl(var(--electric))] via-[hsl(var(--violet))] to-transparent opacity-60" />
                <div className="space-y-3">
                  {roadmap.steps.map((step, i) => (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="relative flex items-start gap-4"
                    >
                      <button
                        onClick={() => toggleStep(step.id)}
                        className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-all ${
                          step.completed
                            ? "border-emerald-400/40 bg-emerald-400/10"
                            : "border-white/10 bg-white/[0.03] hover:bg-gradient-to-br hover:" +
                              (CATEGORY_COLOR[step.category ?? "skill"] ?? "")
                        }`}
                      >
                        {step.completed ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Circle className="h-3 w-3 text-muted-foreground" />
                        )}
                      </button>
                      <div className="glass-card flex-1 px-4 py-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-sm font-medium">{step.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {step.duration_weeks ? `${step.duration_weeks}w` : ""}
                          </div>
                        </div>
                        {step.description && (
                          <p className="mt-1 text-xs text-muted-foreground">{step.description}</p>
                        )}
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {step.category && (
                            <Badge variant="ghost" className="text-[10px] uppercase tracking-widest">
                              {step.category}
                            </Badge>
                          )}
                          {step.resources?.slice(0, 3).map((r, idx) => (
                            <a
                              key={idx}
                              href={r.url ?? "#"}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] text-[hsl(var(--electric))] hover:underline"
                            >
                              {r.label}
                            </a>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {roadmap.recommended_skills.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Recommended skills</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {roadmap.recommended_skills.map((s) => (
                    <div key={s.skill} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">{s.skill}</span>
                        <Badge
                          variant={
                            s.priority === "high"
                              ? "brand"
                              : s.priority === "medium"
                              ? "warning"
                              : "ghost"
                          }
                        >
                          {s.priority}
                        </Badge>
                      </div>
                      {s.why && <p className="mt-1 text-xs text-muted-foreground">{s.why}</p>}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {roadmap.recommended_projects.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Project ideas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {roadmap.recommended_projects.map((p) => (
                    <div key={p.title} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">{p.title}</span>
                        <Badge variant="ghost">{p.difficulty}</Badge>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {p.stack.map((t) => (
                          <span
                            key={t}
                            className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] text-muted-foreground"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                      {p.outcome && <p className="mt-2 text-xs text-muted-foreground">{p.outcome}</p>}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[hsl(var(--electric))] to-[hsl(var(--violet))] shadow-glow-soft">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div className="font-display text-lg font-semibold">No roadmap yet</div>
            <p className="max-w-sm text-sm text-muted-foreground">
              Type a target role above and click <span className="text-foreground">Generate</span>. The AI will produce a fully sequenced plan in seconds.
            </p>
          </CardContent>
        </Card>
      )}

      {history.length > 1 && (
        <div className="mt-6">
          <div className="mb-3 text-xs uppercase tracking-widest text-muted-foreground">Previous roadmaps</div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {history.slice(1, 7).map((r) => (
              <button
                type="button"
                key={r.id}
                onClick={() => setRoadmap(r)}
                className="glass-card glow-border p-4 text-left transition-transform hover:-translate-y-0.5"
              >
                <div className="text-sm font-semibold">{r.target_role}</div>
                <div className="text-xs text-muted-foreground">{r.timeframe_months} months · {r.steps.length} steps</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
