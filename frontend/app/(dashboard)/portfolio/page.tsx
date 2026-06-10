"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, Loader2, Plus, Sparkles, Trophy } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/dashboard/page-header";

import { api, ApiError } from "@/lib/api";
import type { Portfolio } from "@/lib/types";

interface ProjectDraft {
  title: string;
  stack: string;
  description: string;
}

export default function PortfolioPage() {
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [projects, setProjects] = useState<ProjectDraft[]>([
    { title: "", stack: "", description: "" },
  ]);

  useEffect(() => {
    api<Portfolio[]>("/api/v1/portfolio")
      .then(setPortfolios)
      .catch(() => setPortfolios([]))
      .finally(() => setLoading(false));
  }, []);

  function updateProject(idx: number, field: keyof ProjectDraft, value: string) {
    setProjects((p) => p.map((proj, i) => (i === idx ? { ...proj, [field]: value } : proj)));
  }

  async function create() {
    if (!title.trim()) return toast.error("Add a portfolio title");
    setCreating(true);
    try {
      const data = await api<Portfolio>("/api/v1/portfolio", {
        method: "POST",
        json: {
          title,
          summary,
          template: "aurora",
          projects: projects
            .filter((p) => p.title)
            .map((p) => ({
              title: p.title,
              stack: p.stack.split(",").map((s) => s.trim()).filter(Boolean),
              description: p.description,
            })),
        },
      });
      setPortfolios((rows) => [data, ...rows]);
      setTitle("");
      setSummary("");
      setProjects([{ title: "", stack: "", description: "" }]);
      toast.success("Portfolio created!");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not create portfolio");
    } finally {
      setCreating(false);
    }
  }

  async function publish(p: Portfolio) {
    try {
      const updated = await api<Portfolio>(`/api/v1/portfolio/${p.id}/publish`, { method: "POST" });
      setPortfolios((rows) => rows.map((r) => (r.id === p.id ? updated : r)));
      toast.success("Portfolio published!");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not publish");
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Portfolio Builder"
        title="Ship a portfolio recruiters remember"
        subtitle="Drop in your projects. AI writes case studies and ships a public page in minutes."
      />

      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-[hsl(var(--electric))]" />
              Your portfolios
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <div className="space-y-2">
                {[1, 2].map((i) => (
                  <div key={i} className="shimmer h-20 rounded-xl" />
                ))}
              </div>
            ) : portfolios.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-muted-foreground">
                No portfolios yet. Build your first one →
              </div>
            ) : (
              portfolios.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold">{p.title}</div>
                      {p.summary && (
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{p.summary}</p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Badge variant="ghost">{p.template}</Badge>
                        <Badge variant={p.is_published ? "success" : "warning"}>
                          {p.is_published ? "Published" : "Draft"}
                        </Badge>
                        {p.is_published && p.public_slug && (
                          <a
                            href={`/p/${p.public_slug}`}
                            className="inline-flex items-center gap-1 text-xs text-[hsl(var(--electric))] hover:underline"
                          >
                            <ExternalLink className="h-3 w-3" />
                            /p/{p.public_slug}
                          </a>
                        )}
                      </div>

                      {Array.isArray(p.case_studies) && p.case_studies.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {(p.case_studies as Array<Record<string, string>>).slice(0, 2).map((cs, ci) => (
                            <div key={ci} className="rounded-lg bg-white/[0.03] p-3 text-xs">
                              <div className="font-semibold">{(cs.tagline as string) ?? cs.project_id_or_title}</div>
                              {cs.impact && <div className="mt-1 text-muted-foreground">{cs.impact as string}</div>}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {!p.is_published && (
                      <Button onClick={() => publish(p)} size="sm">
                        Publish
                      </Button>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[hsl(var(--violet))]" />
              New portfolio
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="e.g. Jane — AI builder"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="summary">Short summary (optional)</Label>
              <Textarea
                id="summary"
                placeholder="A 1-line vibe — AI will polish it for you."
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>

            <div className="space-y-3">
              <Label>Projects</Label>
              {projects.map((p, idx) => (
                <div key={idx} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <Input
                    placeholder="Project title"
                    value={p.title}
                    onChange={(e) => updateProject(idx, "title", e.target.value)}
                    className="mb-2"
                  />
                  <Input
                    placeholder="Stack (comma-separated)"
                    value={p.stack}
                    onChange={(e) => updateProject(idx, "stack", e.target.value)}
                    className="mb-2"
                  />
                  <Textarea
                    placeholder="What did you build, why, and what was the outcome?"
                    value={p.description}
                    onChange={(e) => updateProject(idx, "description", e.target.value)}
                  />
                </div>
              ))}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setProjects((p) => [...p, { title: "", stack: "", description: "" }])}
              >
                <Plus className="h-4 w-4" /> Add project
              </Button>
            </div>

            <Button onClick={create} disabled={creating} size="lg" className="w-full">
              {creating ? <Loader2 className="animate-spin" /> : <Sparkles />}
              {creating ? "Building portfolio…" : "Create with AI"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
