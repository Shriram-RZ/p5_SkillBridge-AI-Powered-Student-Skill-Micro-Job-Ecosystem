"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Mail, Lock, User, GraduationCap, Building2, Briefcase } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth-store";
import { cn } from "@/lib/utils";

const ROLES = [
  { id: "student", label: "Student", icon: GraduationCap },
  { id: "startup", label: "Startup", icon: Building2 },
  { id: "recruiter", label: "Recruiter", icon: Briefcase },
];

export default function SignupPage() {
  const router = useRouter();
  const signup = useAuth((s) => s.signup);
  const loading = useAuth((s) => s.loading);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }
    try {
      await signup({ email, password, full_name: fullName, role });
      toast.success("Account created!");
      router.push("/dashboard");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Signup failed");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-strong glow-border rounded-3xl p-8"
    >
      <div className="mb-6 text-center">
        <h1 className="font-display text-3xl font-bold tracking-tight gradient-text">Create your account</h1>
        <p className="mt-1 text-sm text-muted-foreground">Free forever for students.</p>
      </div>

      <div className="mb-5 grid grid-cols-3 gap-2">
        {ROLES.map((r) => (
          <button
            type="button"
            key={r.id}
            onClick={() => setRole(r.id)}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 text-xs transition-all",
              role === r.id
                ? "border-transparent bg-gradient-to-br from-[hsl(var(--electric))] to-[hsl(var(--violet))] text-white shadow-glow-soft"
                : "border-white/10 bg-white/[0.04] text-muted-foreground hover:bg-white/[0.07]"
            )}
          >
            <r.icon className="h-4 w-4" />
            {r.label}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="full_name">Full name</Label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="full_name"
              placeholder="Jane Patel"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="pl-10"
              required
              autoComplete="name"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="you@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10"
              required
              autoComplete="email"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type="password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10"
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : null}
          {loading ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="text-[hsl(var(--electric))] hover:underline">
          Sign in
        </Link>
      </p>
    </motion.div>
  );
}
