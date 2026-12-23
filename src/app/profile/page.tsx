"use client";

// Profile page: safe display of the authenticated account and a name update.
// Role, email and blocked status are server-controlled and read-only.

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FadeIn } from "@/components/motion/fade-in";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/components/providers/auth-provider";
import { apiRequest } from "@/lib/api";
import { Loader2 } from "lucide-react";

interface ProfileData {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
  isBlocked: boolean;
}

export default function ProfilePage() {
  const { user, isPending, refresh } = useAuth();
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [name, setName] = useState("");
  const [state, setState] = useState<"loading" | "ready" | "error" | "unauthorized">("loading");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace("/login?redirect=/profile");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const payload = await apiRequest<{ data: { user: ProfileData } }>("/api/buyer/profile");
        if (cancelled) return;
        setProfile(payload.data.user);
        setName(payload.data.user.name ?? "");
        setState("ready");
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, isPending, router]);

  const save = async () => {
    if (saving) return; // duplicate-submit protection
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const payload = await apiRequest<{ data: { user: ProfileData } }>("/api/buyer/profile", {
        method: "PUT",
        body: { name: name.trim() },
      });
      setProfile(payload.data.user);
      setMessage("Profile updated.");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update profile");
    } finally {
      setSaving(false);
    }
  };

  if (isPending || state === "loading") {
    return (
      <main className="min-h-screen bg-background p-8">
        <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden="true" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-xl mx-auto space-y-6">
        <FadeIn>
          <h1 className="text-2xl font-bold text-foreground">My Profile</h1>
          <p className="text-muted-foreground">Your account details</p>
        </FadeIn>

        {state === "error" ? (
          <p className="text-sm text-destructive">Could not load your profile.</p>
        ) : (
          <FadeIn delay={0.1}>
            <div className="rounded-xl border border-border bg-card p-6 space-y-4">
              <div className="grid grid-cols-1 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Email</p>
                  <p className="font-medium text-foreground">{profile?.email ?? "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Role</p>
                  <p className="font-medium text-foreground">{profile?.role ?? "—"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Account status</p>
                  <p className="font-medium text-foreground">{profile?.isBlocked ? "Blocked" : "Active"}</p>
                </div>
              </div>

              {profile?.role === "buyer" && (
                <div className="space-y-2 border-t border-border/70 pt-4">
                  <label htmlFor="profile-name" className="text-sm text-muted-foreground">Display name</label>
                  <Input id="profile-name" value={name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)} disabled={saving} />
                  {message && <p className="text-sm text-emerald-600 dark:text-emerald-400">{message}</p>}
                  {error && <p className="text-sm text-destructive">{error}</p>}
                  <Button onClick={() => void save()} disabled={saving || name.trim().length < 2}>
                    {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                    Save changes
                  </Button>
                </div>
              )}
            </div>
          </FadeIn>
        )}
      </div>
    </main>
  );
}
