"use client";

import { useEffect, useState } from "react";
import { Loader2, Save, User, LogOut } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/dashboard/page-header";

import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-store";

interface StudentProfile {
  headline?: string | null;
  bio?: string | null;
  university?: string | null;
  major?: string | null;
  graduation_year?: number | null;
  location?: string | null;
  github_url?: string | null;
  linkedin_url?: string | null;
  website_url?: string | null;
  target_role?: string | null;
  skills?: string[] | null;
  interests?: string[] | null;
  availability_hours?: number | null;
}

export default function SettingsPage() {
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);

  const [profile, setProfile] = useState<StudentProfile>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<StudentProfile>("/api/v1/users/me/student")
      .then(setProfile)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function set<K extends keyof StudentProfile>(field: K, value: StudentProfile[K]) {
    setProfile((p) => ({ ...p, [field]: value }));
  }

  async function save() {
    setSaving(true);
    try {
      await api<StudentProfile>("/api/v1/users/me/student", {
        method: "PUT",
        json: {
          headline: profile.headline,
          bio: profile.bio,
          university: profile.university,
          major: profile.major,
          graduation_year: profile.graduation_year || null,
          location: profile.location,
          github_url: profile.github_url || null,
          linkedin_url: profile.linkedin_url || null,
          website_url: profile.website_url || null,
          target_role: profile.target_role,
          skills: profile.skills,
          interests: profile.interests,
          availability_hours: profile.availability_hours || null,
        },
      });
      toast.success("Profile saved");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Settings"
        title="Your profile"
        subtitle="Better profiles get better matches and sharper AI roadmaps."
        actions={
          <Button variant="secondary" onClick={() => logout()} className="text-rose-300">
            <LogOut /> Sign out
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-4 w-4 text-[hsl(var(--electric))]" /> Student profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="shimmer h-10 rounded-xl" />
                ))}
              </div>
            ) : (
              <>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="headline">Headline</Label>
                    <Input
                      id="headline"
                      value={profile.headline ?? ""}
                      onChange={(e) => set("headline", e.target.value)}
                      placeholder="CS junior · ships AI side projects"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="target_role">Target role</Label>
                    <Input
                      id="target_role"
                      value={profile.target_role ?? ""}
                      onChange={(e) => set("target_role", e.target.value)}
                      placeholder="AI Engineer"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={profile.bio ?? ""}
                    onChange={(e) => set("bio", e.target.value)}
                    placeholder="2-3 sentences about you. AI will polish."
                  />
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="uni">University</Label>
                    <Input id="uni" value={profile.university ?? ""} onChange={(e) => set("university", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="major">Major</Label>
                    <Input id="major" value={profile.major ?? ""} onChange={(e) => set("major", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="grad">Grad year</Label>
                    <Input
                      id="grad"
                      type="number"
                      value={profile.graduation_year ?? ""}
                      onChange={(e) => set("graduation_year", e.target.value ? Number(e.target.value) : null)}
                    />
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="github">GitHub</Label>
                    <Input id="github" value={profile.github_url ?? ""} onChange={(e) => set("github_url", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="linkedin">LinkedIn</Label>
                    <Input id="linkedin" value={profile.linkedin_url ?? ""} onChange={(e) => set("linkedin_url", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    <Input id="website" value={profile.website_url ?? ""} onChange={(e) => set("website_url", e.target.value)} />
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="skills">Skills (comma separated)</Label>
                    <Input
                      id="skills"
                      value={(profile.skills ?? []).join(", ")}
                      onChange={(e) => set("skills", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="interests">Interests (comma separated)</Label>
                    <Input
                      id="interests"
                      value={(profile.interests ?? []).join(", ")}
                      onChange={(e) => set("interests", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))}
                    />
                  </div>
                </div>

                <Button onClick={save} disabled={saving} size="lg">
                  {saving ? <Loader2 className="animate-spin" /> : <Save />}
                  {saving ? "Saving…" : "Save profile"}
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <div className="text-muted-foreground">Name</div>
              <div className="font-medium">{user?.full_name}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Email</div>
              <div className="font-medium">{user?.email}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Plan</div>
              <div className="font-medium">Student · Free</div>
            </div>
            <div>
              <div className="text-muted-foreground">Stats</div>
              <div className="font-medium">
                Lv {user?.level} · {user?.xp} XP · {user?.streak_days}d streak
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
