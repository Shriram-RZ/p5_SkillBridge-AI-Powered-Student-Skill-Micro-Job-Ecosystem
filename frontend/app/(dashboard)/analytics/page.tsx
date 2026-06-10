"use client";

import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/page-header";
import { api } from "@/lib/api";
import type { DashboardOverview } from "@/lib/types";

const TREND = Array.from({ length: 14 }, (_, i) => ({
  day: `D${i + 1}`,
  score: 50 + Math.round(Math.sin(i / 2) * 8) + i * 1.5,
  applied: Math.floor(Math.random() * 3),
}));

export default function AnalyticsPage() {
  const [data, setData] = useState<DashboardOverview | null>(null);
  useEffect(() => {
    api<DashboardOverview>("/api/v1/dashboard/overview")
      .then(setData)
      .catch(() => {});
  }, []);

  const learning = (data?.learning_progress ?? []).map((l) => ({
    name: l.skill,
    progress: Math.round(l.progress),
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Analytics"
        title="See your trajectory"
        subtitle="Skill velocity, application funnel, and learning velocity at a glance."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Skill score · 14 days</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer>
                <AreaChart data={TREND}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--electric))" stopOpacity={0.7} />
                      <stop offset="100%" stopColor="hsl(var(--violet))" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
                  <XAxis dataKey="day" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                  <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(20,20,28,0.9)",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="hsl(var(--electric))"
                    fill="url(#scoreGrad)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Applications · 14 days</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer>
                <BarChart data={TREND}>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
                  <XAxis dataKey="day" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                  <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(20,20,28,0.9)",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 12,
                    }}
                  />
                  <Bar dataKey="applied" fill="hsl(var(--violet))" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Learning velocity</CardTitle>
        </CardHeader>
        <CardContent>
          {learning.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              Start a roadmap to see your learning velocity here.
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer>
                <BarChart data={learning} layout="vertical">
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
                  <XAxis type="number" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" width={120} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(20,20,28,0.9)",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 12,
                    }}
                  />
                  <Bar dataKey="progress" fill="hsl(var(--electric))" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
