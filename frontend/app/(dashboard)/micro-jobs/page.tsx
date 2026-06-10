"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Briefcase, Clock, Loader2, MapPin, Search, Sparkles, Zap } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/dashboard/page-header";

import { api, ApiError } from "@/lib/api";
import { relativeTime } from "@/lib/utils";
import type { JobMatch, MicroJob } from "@/lib/types";

export default function MicroJobsPage() {
  const [jobs, setJobs] = useState<MicroJob[]>([]);
  const [matches, setMatches] = useState<JobMatch[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [matching, setMatching] = useState(false);
  const [applyingId, setApplyingId] = useState<string | null>(null);

  useEffect(() => {
    api<MicroJob[]>("/api/v1/jobs")
      .then(setJobs)
      .catch(() => setJobs([]))
      .finally(() => setLoading(false));
  }, []);

  async function fetchMatches() {
    setMatching(true);
    try {
      const data = await api<JobMatch[]>("/api/v1/jobs/matches/me");
      setMatches(data);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not fetch matches");
    } finally {
      setMatching(false);
    }
  }

  async function apply(job: MicroJob) {
    setApplyingId(job.id);
    try {
      await api("/api/v1/jobs/applications", {
        method: "POST",
        json: { target_type: "micro_job", target_id: job.id },
      });
      toast.success(`Applied to ${job.title}`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not apply");
    } finally {
      setApplyingId(null);
    }
  }

  const filtered = jobs.filter((j) =>
    j.title.toLowerCase().includes(query.toLowerCase()) ||
    j.description.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        eyebrow="Micro-Job Marketplace"
        title="Real gigs. AI-matched."
        subtitle="Freelance projects, internships, hackathons, startup collabs — all in one feed."
        actions={
          <Button onClick={fetchMatches} disabled={matching} variant="secondary">
            {matching ? <Loader2 className="animate-spin" /> : <Sparkles />} Get AI matches
          </Button>
        }
      />

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All gigs</TabsTrigger>
          <TabsTrigger value="matches">AI matches{matches.length ? ` · ${matches.length}` : ""}</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <div className="mb-4 relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by title or skills…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {loading ? (
            <SkeletonGrid />
          ) : filtered.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((job, i) => (
                <JobCard key={job.id} job={job} delay={i * 0.04} onApply={apply} applying={applyingId === job.id} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="matches">
          {matches.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[hsl(var(--electric))] to-[hsl(var(--violet))] shadow-glow-soft">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <div className="font-display text-lg font-semibold">No matches yet</div>
                <p className="max-w-sm text-sm text-muted-foreground">
                  Hit &quot;Get AI matches&quot; above. We&apos;ll rank live gigs by your profile and skill graph.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {matches.map((m, i) => (
                <MatchCard key={m.job.id} match={m} delay={i * 0.04} onApply={apply} applying={applyingId === m.job.id} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function JobCard({
  job,
  delay,
  onApply,
  applying,
}: {
  job: MicroJob;
  delay: number;
  onApply: (j: MicroJob) => void;
  applying: boolean;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
      <Card className="group h-full transition-transform hover:-translate-y-0.5">
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="text-xs uppercase tracking-widest text-muted-foreground">{job.company_name ?? "Independent"}</div>
              <CardTitle className="mt-1 truncate">{job.title}</CardTitle>
            </div>
            <Badge variant="ghost">{job.job_type.replace("_", " ")}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="line-clamp-3 text-sm text-muted-foreground">{job.description}</p>
          <div className="flex flex-wrap gap-1.5">
            {(job.skills_required ?? []).slice(0, 4).map((s) => (
              <Badge key={s} variant="default">
                {s}
              </Badge>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" /> {job.remote ? "Remote" : job.location ?? "On-site"}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" /> {relativeTime(job.created_at)}
            </span>
            {job.budget_min && (
              <span className="inline-flex items-center gap-1">
                <Briefcase className="h-3 w-3" /> {job.currency} {job.budget_min}
                {job.budget_max ? `–${job.budget_max}` : "+"}
              </span>
            )}
          </div>
          <Button onClick={() => onApply(job)} disabled={applying} className="w-full" size="sm">
            {applying ? <Loader2 className="animate-spin" /> : <Zap />}
            {applying ? "Applying…" : "Apply with AI proposal"}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function MatchCard({
  match,
  delay,
  onApply,
  applying,
}: {
  match: JobMatch;
  delay: number;
  onApply: (j: MicroJob) => void;
  applying: boolean;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
      <Card className="group h-full">
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground">{match.job.company_name ?? "Independent"}</div>
              <CardTitle>{match.job.title}</CardTitle>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Match</div>
              <div className="font-display text-2xl font-bold gradient-text-brand">{Math.round(match.score)}%</div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="line-clamp-2 text-sm text-muted-foreground">{match.job.description}</p>
          <ul className="space-y-1.5 text-sm">
            {match.reasons.slice(0, 3).map((r, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-[hsl(var(--electric))]" />
                <span className="text-muted-foreground">{r}</span>
              </li>
            ))}
          </ul>
          <Button onClick={() => onApply(match.job)} disabled={applying} className="w-full" size="sm">
            {applying ? <Loader2 className="animate-spin" /> : <Zap />}
            {applying ? "Applying…" : "Apply now"}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="glass-card h-48 shimmer" />
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/[0.05]">
          <Briefcase className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="font-display text-lg font-semibold">No gigs yet</div>
        <p className="max-w-sm text-sm text-muted-foreground">
          New opportunities post daily. In the meantime, build out your profile to get better matches.
        </p>
      </CardContent>
    </Card>
  );
}
