"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Briefcase,
  Compass,
  GraduationCap,
  Handshake,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react";

import { useAuth } from "@/lib/auth-store";
import { cn, initials } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/skill-analyzer", label: "Skill Analyzer", icon: Sparkles },
  { href: "/career-roadmap", label: "Career Roadmap", icon: Compass },
  { href: "/micro-jobs", label: "Micro-Jobs", icon: Briefcase },
  { href: "/internships", label: "Internships", icon: Target },
  { href: "/portfolio", label: "Portfolio Builder", icon: Trophy },
  { href: "/study-assistant", label: "AI Study Assistant", icon: GraduationCap },
  { href: "/collaboration", label: "Collaboration Hub", icon: Handshake },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
];

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-white/10 bg-black/30 backdrop-blur-xl lg:block">
      <div className="flex h-full flex-col p-4">
        <Link href="/dashboard" className="mb-6 flex items-center gap-2 px-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[hsl(var(--electric))] via-[hsl(var(--violet))] to-[hsl(var(--cyber))] shadow-glow-soft">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight">SkillBridge</span>
        </Link>

        <nav className="flex-1 space-y-1 overflow-y-auto scrollbar-thin">
          {NAV.map((item) => {
            const active = pathname === item.href || pathname?.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all",
                  active
                    ? "bg-white/[0.06] text-foreground"
                    : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                )}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-[hsl(var(--electric))] to-[hsl(var(--violet))]" />
                )}
                <item.icon
                  className={cn(
                    "h-4 w-4 transition-colors",
                    active ? "text-[hsl(var(--electric))]" : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-3 space-y-2">
          <Link
            href="/settings"
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground",
              pathname === "/settings" && "bg-white/[0.06] text-foreground"
            )}
          >
            <Settings className="h-4 w-4" />
            Settings
          </Link>

          {user && (
            <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <Avatar>
                <AvatarFallback>{initials(user.full_name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{user.full_name}</div>
                <div className="text-xs text-muted-foreground">
                  Lv {user.level} · {user.xp} XP
                </div>
              </div>
              <button
                type="button"
                onClick={() => logout()}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-white/[0.06] hover:text-rose-300"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
