import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";

interface Portfolio {
  id: string;
  title: string;
  summary: string | null;
  template: string;
  projects: Array<{ title: string; description?: string; stack?: string[] }>;
  case_studies: Array<{ tagline?: string; problem?: string; approach?: string; impact?: string; stack?: string[] }>;
  is_published: boolean;
  public_slug: string;
}

async function getPortfolio(slug: string): Promise<Portfolio | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
  try {
    const res = await fetch(`${apiUrl}/api/v1/portfolio/public/${slug}`, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as Portfolio;
  } catch {
    return null;
  }
}

export default async function PublicPortfolioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const portfolio = await getPortfolio(slug);
  if (!portfolio) notFound();

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-grid-glow" />

      <header className="relative">
        <div className="container flex items-center justify-between py-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-[hsl(var(--electric))] via-[hsl(var(--violet))] to-[hsl(var(--cyber))] shadow-glow-soft">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight">SkillBridge</span>
          </Link>
          <Link href="/signup" className="text-sm text-muted-foreground hover:text-foreground">
            Build yours →
          </Link>
        </div>
      </header>

      <main className="container relative py-12">
        <div className="mx-auto max-w-4xl">
          <h1 className="font-display text-5xl font-bold tracking-tight gradient-text-brand sm:text-6xl">
            {portfolio.title}
          </h1>
          {portfolio.summary && (
            <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{portfolio.summary}</p>
          )}

          {portfolio.case_studies?.length > 0 && (
            <section className="mt-14">
              <h2 className="mb-6 text-xs uppercase tracking-[0.2em] text-[hsl(var(--electric))]">Case studies</h2>
              <div className="space-y-4">
                {portfolio.case_studies.map((cs, i) => (
                  <div key={i} className="glass-card glow-border p-6">
                    {cs.tagline && (
                      <h3 className="font-display text-2xl font-semibold gradient-text">{cs.tagline}</h3>
                    )}
                    <div className="mt-4 grid gap-4 md:grid-cols-3">
                      {cs.problem && (
                        <div>
                          <div className="mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">Problem</div>
                          <p className="text-sm">{cs.problem}</p>
                        </div>
                      )}
                      {cs.approach && (
                        <div>
                          <div className="mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">Approach</div>
                          <p className="text-sm">{cs.approach}</p>
                        </div>
                      )}
                      {cs.impact && (
                        <div>
                          <div className="mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">Impact</div>
                          <p className="text-sm">{cs.impact}</p>
                        </div>
                      )}
                    </div>
                    {cs.stack && cs.stack.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {cs.stack.map((s) => (
                          <Badge key={s}>{s}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {portfolio.projects?.length > 0 && (
            <section className="mt-14">
              <h2 className="mb-6 text-xs uppercase tracking-[0.2em] text-[hsl(var(--violet))]">Projects</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {portfolio.projects.map((p, i) => (
                  <div key={i} className="glass-card p-5">
                    <div className="font-display text-lg font-semibold">{p.title}</div>
                    {p.description && (
                      <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
                    )}
                    {p.stack && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {p.stack.map((s) => (
                          <Badge key={s} variant="ghost">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          <footer className="mt-20 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-muted-foreground">
            <span>Powered by SkillBridge</span>
            <Link href="/" className="inline-flex items-center gap-1 hover:text-foreground">
              skillbridge.app <ExternalLink className="h-3 w-3" />
            </Link>
          </footer>
        </div>
      </main>
    </div>
  );
}
