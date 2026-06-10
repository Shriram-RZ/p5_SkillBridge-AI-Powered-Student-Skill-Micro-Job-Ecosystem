"use client";

import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer } from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SkillRadarProps {
  radar: Record<string, number> | null | undefined;
  overall: number;
}

export function SkillRadar({ radar, overall }: SkillRadarProps) {
  const data = radar
    ? Object.entries(radar).map(([axis, value]) => ({ axis, value }))
    : [
        { axis: "Frontend", value: 0 },
        { axis: "Backend", value: 0 },
        { axis: "AI/ML", value: 0 },
        { axis: "DevOps", value: 0 },
        { axis: "Design", value: 0 },
        { axis: "Comms", value: 0 },
      ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Skill profile</CardTitle>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Score</div>
            <div className="font-display text-2xl font-bold gradient-text-brand">{Math.round(overall)}</div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer>
            <RadarChart data={data} outerRadius="80%">
              <PolarGrid stroke="hsl(var(--border))" />
              <PolarAngleAxis
                dataKey="axis"
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
              />
              <Radar
                dataKey="value"
                stroke="hsl(var(--electric))"
                fill="url(#radarGrad2)"
                fillOpacity={0.6}
              />
              <defs>
                <linearGradient id="radarGrad2" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--electric))" stopOpacity={0.7} />
                  <stop offset="100%" stopColor="hsl(var(--violet))" stopOpacity={0.4} />
                </linearGradient>
              </defs>
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
