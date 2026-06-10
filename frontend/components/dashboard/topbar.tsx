"use client";

import Link from "next/link";
import { Bell, Flame, Search, Sparkles } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-store";
import { initials } from "@/lib/utils";

export function Topbar() {
  const user = useAuth((s) => s.user);

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-black/40 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <div className="lg:hidden flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[hsl(var(--electric))] via-[hsl(var(--violet))] to-[hsl(var(--cyber))] shadow-glow-soft">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
        </div>

        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search jobs, skills, students…" className="pl-10" />
        </div>

        <div className="ml-auto flex items-center gap-2">
          {user && (
            <div className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs sm:inline-flex">
              <Flame className="h-3.5 w-3.5 text-amber-300" />
              <span className="font-medium">{user.streak_days}d</span>
              <span className="text-muted-foreground">streak</span>
            </div>
          )}

          <button
            type="button"
            className="relative rounded-xl border border-white/10 bg-white/[0.04] p-2 transition-colors hover:bg-white/[0.07]"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[hsl(var(--electric))] shadow-glow-soft" />
          </button>

          {user && (
            <Link href="/settings" className="ml-1">
              <Avatar className="h-9 w-9">
                <AvatarFallback>{initials(user.full_name)}</AvatarFallback>
              </Avatar>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
