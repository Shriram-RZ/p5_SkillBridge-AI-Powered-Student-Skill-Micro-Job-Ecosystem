"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Briefcase, Building2, Clock, MapPin, Loader2, Zap } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/page-header";

import { api, ApiError } from "@/lib/api";

interface Internship {
  id: string;
  title: string;
  description: string;
  company_name: string;
  role_track: string | null;
  stipend: number | null;
  duration_months: number | null;
  skills_required: string[];
  location: string | null;
  remote: boolean;
  perks: string[];
  status: string;
  deadline: string | null;
  created_at: string;
}

export default function InternshipsPage() {
  const [items, setItems] = useState<Internship[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyingId, setApplyingId] = useState<string | null>(null);

  useEffect(() => {
    api<Internship[]>("/api/v1/jobs/internships/list")
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  async function apply(intern: Internship) {
    setApplyingId(intern.id);
    try {
      await api("/api/v1/jobs/applications", {
        method: "POST",
        json: { target_type: "internship", target_id: intern.id },
      });
      toast.success(`Applied to ${intern.title} at ${intern.company_name}`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not apply");
    } finally {
      setApplyingId(null);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Internships"
        title="Curated internships, AI-vetted"
        subtitle="From early-stage startups to scale-ups — only roles that fit students."
      />

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass-card h-52 shimmer" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/[0.05]">
              <Building2 className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="font-display text-lg font-semibold">Internships drop weekly</div>
            <p className="max-w-sm text-sm text-muted-foreground">
              Check back soon — we onboard new partners every week.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((intern, i) => (
            <motion.div key={intern.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Card className="h-full">
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs uppercase tracking-widest text-muted-foreground">{intern.company_name}</div>
                      <CardTitle>{intern.title}</CardTitle>
                    </div>
                    {intern.role_track && <Badge variant="ghost">{intern.role_track}</Badge>}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="line-clamp-3 text-sm text-muted-foreground">{intern.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(intern.skills_required ?? []).slice(0, 4).map((s) => (
                      <Badge key={s}>{s}</Badge>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {intern.remote ? "Remote" : intern.location ?? "On-site"}
                    </span>
                    {intern.duration_months && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {intern.duration_months}mo
                      </span>
                    )}
                    {intern.stipend && (
                      <span className="inline-flex items-center gap-1">
                        <Briefcase className="h-3 w-3" /> ${intern.stipend}/mo
                      </span>
                    )}
                  </div>
                  <Button onClick={() => apply(intern)} disabled={applyingId === intern.id} className="w-full" size="sm">
                    {applyingId === intern.id ? <Loader2 className="animate-spin" /> : <Zap />}
                    {applyingId === intern.id ? "Applying…" : "Apply now"}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
