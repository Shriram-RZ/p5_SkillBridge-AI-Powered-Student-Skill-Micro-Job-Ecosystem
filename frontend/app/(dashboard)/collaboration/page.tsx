"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Handshake, Loader2, Plus, Users } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/dashboard/page-header";

import { api, ApiError } from "@/lib/api";
import type { Collaboration } from "@/lib/types";

const KINDS = [
  { id: "project", label: "Project" },
  { id: "hackathon", label: "Hackathon" },
  { id: "study_group", label: "Study group" },
  { id: "startup", label: "Startup" },
];

export default function CollaborationPage() {
  const [items, setItems] = useState<Collaboration[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [kind, setKind] = useState("project");
  const [lookingFor, setLookingFor] = useState("");

  useEffect(() => {
    api<Collaboration[]>("/api/v1/collaborations")
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  async function create() {
    if (!name.trim()) return toast.error("Add a name");
    setCreating(true);
    try {
      const data = await api<Collaboration>("/api/v1/collaborations", {
        method: "POST",
        json: {
          name,
          description,
          kind,
          looking_for: lookingFor.split(",").map((s) => s.trim()).filter(Boolean),
        },
      });
      setItems((rows) => [data, ...rows]);
      setName("");
      setDescription("");
      setLookingFor("");
      toast.success("Team room created!");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not create");
    } finally {
      setCreating(false);
    }
  }

  async function join(c: Collaboration) {
    setJoining(c.id);
    try {
      const updated = await api<Collaboration>(`/api/v1/collaborations/${c.id}/join`, { method: "POST" });
      setItems((rows) => rows.map((r) => (r.id === c.id ? updated : r)));
      toast.success(`Joined ${c.name}`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not join");
    } finally {
      setJoining(null);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Collaboration Hub"
        title="Find teammates. Ship together."
        subtitle="Hackathons, study groups, side projects, startup ideas — all the rooms in one place."
      />

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Open rooms</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="shimmer h-20 rounded-xl" />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-muted-foreground">
                No rooms yet. Be the first to start one →
              </div>
            ) : (
              items.map((c, i) => (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{c.name}</span>
                        <Badge variant="ghost">{c.kind}</Badge>
                      </div>
                      {c.description && (
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {(c.looking_for ?? []).map((s) => (
                          <Badge key={s}>{s}</Badge>
                        ))}
                      </div>
                      <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                        <Users className="h-3 w-3" /> {c.member_count} {c.member_count === 1 ? "member" : "members"}
                      </div>
                    </div>
                    <Button onClick={() => join(c)} size="sm" disabled={joining === c.id}>
                      {joining === c.id ? <Loader2 className="animate-spin" /> : <Handshake />}
                      Join
                    </Button>
                  </div>
                </motion.div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-4 w-4 text-[hsl(var(--electric))]" /> Start a room
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. AI study buddy team" />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <div className="grid grid-cols-2 gap-2">
                {KINDS.map((k) => (
                  <button
                    type="button"
                    key={k.id}
                    onClick={() => setKind(k.id)}
                    className={`rounded-lg px-3 py-2 text-xs transition-all ${
                      kind === k.id
                        ? "bg-gradient-to-br from-[hsl(var(--electric))] to-[hsl(var(--violet))] text-white shadow-glow-soft"
                        : "border border-white/10 bg-white/[0.04] text-muted-foreground hover:bg-white/[0.07]"
                    }`}
                  >
                    {k.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="desc">Description</Label>
              <Textarea
                id="desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What are you building? What's the vibe?"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="looking">Looking for</Label>
              <Input
                id="looking"
                value={lookingFor}
                onChange={(e) => setLookingFor(e.target.value)}
                placeholder="comma separated (e.g. designer, ML engineer)"
              />
            </div>
            <Button onClick={create} disabled={creating} size="lg" className="w-full">
              {creating ? <Loader2 className="animate-spin" /> : <Plus />}
              {creating ? "Creating…" : "Create room"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
