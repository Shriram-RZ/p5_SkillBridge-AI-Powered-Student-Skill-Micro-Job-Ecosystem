"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Compass,
  Flame,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { SkillRadar } from "@/components/dashboard/skill-radar";
import { StatCard } from "@/components/dashboard/stat-card";

import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-store";
import { relativeTime } from "@/lib/utils";
import type { DashboardOverview } from "@/lib/types";

export default function DashboardPage() {
  const user = useAuth((s) => s.user);
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api<DashboardOverview>("/api/v1/dashboard/overview")
      .then((d) => mounted && setData(d))
      .catch(() => mounted && setData(null))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center"
      >
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            <span className="gradient-text">Welcome back,</span>{" "}
            <span className="gradient-text-brand">{user?.full_name?.split(" ")[0] ?? "friend"}</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Here&apos;s where you stand and where to focus today.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="secondary" size="sm">
            <Link href="/skill-analyzer">
              <Sparkles className="text-[hsl(var(--electric))]" /> Analyze skills
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/career-roadmap">
              <Compass /> Build roadmap
            </Link>
          </Button>
        </div>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Skill Score"
          value={Math.round(data?.skill.overall_score ?? 0)}
          hint="0–100, higher is better"
          icon={Sparkles}
          accent="from-[hsl(var(--electric))] to-[hsl(var(--violet))]"
        />
        <StatCard
          label="Job Readiness"
          value={`${Math.round(data?.skill.job_readiness ?? 0)}%`}
          hint="Across recent matches"
          icon={TrendingUp}
          accent="from-[hsl(var(--violet))] to-[hsl(var(--cyber))]"
          delay={0.05}
        />
        <StatCard
          label="Applications"
          value={data?.applications_sent ?? 0}
          hint="All time"
          icon={Briefcase}
          accent="from-[hsl(var(--cyber))] to-[hsl(var(--neon))]"
          delay={0.1}
        />
        <StatCard
          label="Streak"
          value={`${user?.streak_days ?? 0}d`}
          hint={`Lv ${user?.level ?? 1} · ${user?.xp ?? 0} XP`}
          icon={Flame}
          accent="from-[hsl(var(--neon))] to-[hsl(var(--electric))]"
          delay={0.15}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <SkillRadar radar={data?.skill.radar} overall={data?.skill.overall_score ?? 0} />
        </div>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[hsl(var(--electric))]" /> Learning progress
              </CardTitle>
              <Link href="/career-roadmap" className="text-xs text-muted-foreground hover:text-foreground">
                View roadmap →
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : data?.learning_progress?.length ? (
              <div className="space-y-3">
                {data.learning_progress.map((row) => (
                  <div key={row.skill}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-medium">{row.skill}</span>
                      <span className="text-xs text-muted-foreground">
                        {Math.round(row.progress)}% · {row.minutes_spent}m
                      </span>
                    </div>
                    <Progress value={row.progress} />
                  </div>
                ))}
              </div>
            ) : (
              <EmptyHint
                icon={BookOpen}
                title="No active learning yet"
                cta={{ href: "/career-roadmap", label: "Generate a roadmap" }}
              />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[hsl(var(--violet))]" /> AI suggestions for today
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <SuggestionRow
              tag="Skill"
              title="Wrap your weekend with a vector search demo using pgvector"
              cta={{ href: "/skill-analyzer", label: "Plan it" }}
            />
            <SuggestionRow
              tag="Job"
              title="3 new internships matched ≥ 85% — apply before Friday"
              cta={{ href: "/micro-jobs", label: "View matches" }}
            />
            <SuggestionRow
              tag="Network"
              title="Your portfolio could use a launch tweet — draft is ready"
              cta={{ href: "/portfolio", label: "Open portfolio" }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-4 w-4 text-amber-300" /> Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data?.achievements?.length ? (
              <div className="grid grid-cols-3 gap-3">
                {data.achievements.map((a) => (
                  <div key={a.code} className="flex flex-col items-center gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-center">
                    <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-amber-300/30 to-amber-500/10 text-amber-300">
                      <Star className="h-4 w-4" />
                    </div>
                    <div className="text-[11px] font-medium">{a.title}</div>
                    <div className="text-[10px] text-muted-foreground">{relativeTime(a.unlocked_at)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyHint icon={Award} title="No badges yet — let's earn one" cta={{ href: "/skill-analyzer", label: "Start" }} />
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-white/5">
          {data?.notifications?.length ? (
            data.notifications.map((n) => (
              <div key={n.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div>
                  <div className="text-sm font-medium">{n.title}</div>
                  {n.body && <div className="text-xs text-muted-foreground">{n.body}</div>}
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="ghost">{n.kind}</Badge>
                  <span className="text-xs text-muted-foreground">{relativeTime(n.created_at)}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="py-6 text-center text-sm text-muted-foreground">
              You&apos;re all caught up. Nice.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function SuggestionRow({
  tag,
  title,
  cta,
}: {
  tag: string;
  title: string;
  cta: { href: string; label: string };
}) {
  return (
    <div className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="mb-1 text-[10px] uppercase tracking-widest text-[hsl(var(--electric))]">{tag}</div>
        <div className="truncate text-sm font-medium">{title}</div>
      </div>
      <Button asChild size="sm" variant="secondary" className="shrink-0">
        <Link href={cta.href}>
          {cta.label} <ArrowRight className="h-3 w-3" />
        </Link>
      </Button>
    </div>
  );
}

function EmptyHint({
  icon: Icon,
  title,
  cta,
}: {
  icon: typeof BookOpen;
  title: string;
  cta: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-6 text-center">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/[0.04]">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="text-sm text-muted-foreground">{title}</div>
      <Button asChild size="sm" variant="secondary">
        <Link href={cta.href}>{cta.label}</Link>
      </Button>
    </div>
  );
}
