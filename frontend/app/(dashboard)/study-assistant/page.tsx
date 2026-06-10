"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap, Loader2, Plus, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/dashboard/page-header";

import { api, ApiError } from "@/lib/api";
import type { ChatMessage, ChatSession } from "@/lib/types";

export default function StudyAssistantPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [active, setActive] = useState<ChatSession | null>(null);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    api<ChatSession[]>("/api/v1/chat/sessions")
      .then((rows) => {
        setSessions(rows);
        if (rows[0]) setActiveId(rows[0].id);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!activeId) return;
    api<ChatSession>(`/api/v1/chat/sessions/${activeId}`)
      .then(setActive)
      .catch(() => setActive(null));
  }, [activeId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [active?.messages.length]);

  async function newSession() {
    try {
      const created = await api<ChatSession>("/api/v1/chat/sessions", {
        method: "POST",
        json: { title: "New chat", kind: "study" },
      });
      setSessions((s) => [created, ...s]);
      setActiveId(created.id);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not start chat");
    }
  }

  async function send() {
    const text = input.trim();
    if (!text || !active) return;
    setSending(true);

    const optimistic: ChatMessage = {
      id: `temp-${Date.now()}`,
      session_id: active.id,
      role: "user",
      content: text,
      created_at: new Date().toISOString(),
    };
    setActive({ ...active, messages: [...active.messages, optimistic] });
    setInput("");

    try {
      const reply = await api<ChatMessage>(
        `/api/v1/chat/sessions/${active.id}/messages`,
        { method: "POST", json: { content: text } }
      );
      setActive((cur) =>
        cur ? { ...cur, messages: [...cur.messages, reply] } : cur
      );
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "AI is busy. Try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="AI Study Assistant"
        title="Your patient, always-on study partner"
        subtitle="Notes, flashcards, code explainers, concept walkthroughs — ask anything."
        actions={
          <Button onClick={newSession} variant="secondary">
            <Plus /> New chat
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <Card className="hidden lg:block">
          <CardContent className="p-3">
            {sessions.length === 0 ? (
              <div className="px-2 py-6 text-center text-xs text-muted-foreground">No chats yet.</div>
            ) : (
              <div className="space-y-1">
                {sessions.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setActiveId(s.id)}
                    className={`w-full truncate rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                      activeId === s.id
                        ? "bg-white/[0.06] text-foreground"
                        : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                    }`}
                  >
                    {s.title}
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="flex h-[640px] flex-col">
          {active ? (
            <>
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-[hsl(var(--electric))]" />
                  <span className="text-sm font-medium">{active.title}</span>
                </div>
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{active.kind}</span>
              </div>

              <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto scrollbar-thin px-5 py-4">
                {active.messages.length === 0 && (
                  <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                    <Sparkles className="h-6 w-6 text-[hsl(var(--electric))]" />
                    <div className="text-sm text-muted-foreground">
                      Ask anything — concepts, code, flashcards, study plans.
                    </div>
                  </div>
                )}

                {active.messages.map((m) => (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm ${
                        m.role === "user"
                          ? "bg-gradient-to-br from-[hsl(var(--electric))] to-[hsl(var(--violet))] text-white shadow-glow-soft"
                          : "glass-card border border-white/10"
                      }`}
                    >
                      {m.content || <span className="opacity-50">…</span>}
                    </div>
                  </motion.div>
                ))}

                {sending && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[hsl(var(--electric))] opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[hsl(var(--electric))]" />
                    </span>
                    AI is thinking…
                  </div>
                )}
              </div>

              <div className="border-t border-white/10 px-5 py-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    send();
                  }}
                  className="flex gap-2"
                >
                  <Input
                    placeholder="Ask anything…"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    autoFocus
                  />
                  <Button type="submit" disabled={sending || !input.trim()}>
                    {sending ? <Loader2 className="animate-spin" /> : <Send />}
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <CardContent className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[hsl(var(--electric))] to-[hsl(var(--violet))] shadow-glow-soft">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>
              <div className="font-display text-lg font-semibold">Start your first chat</div>
              <Button onClick={newSession} size="sm">
                <Plus /> New chat
              </Button>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
