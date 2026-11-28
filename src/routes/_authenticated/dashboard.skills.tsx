import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DEFAULT_SKILLS, parseSkills, useSiteProfile, type SkillItem } from "@/lib/site-content";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/dashboard/skills")({
  head: () => ({ meta: [{ title: "Technology stack — Admin" }] }),
  component: SkillsAdmin,
});

function SkillsAdmin() {
  const { data: profile, isLoading } = useSiteProfile();
  const qc = useQueryClient();
  const [rows, setRows] = useState<SkillItem[]>([]);

  useEffect(() => {
    if (profile) setRows(parseSkills(profile.skills as unknown));
  }, [profile]);

  const save = useMutation({
    mutationFn: async (next: SkillItem[]) => {
      if (!profile?.id) throw new Error("No profile row");
      const cleaned = next
        .map((s) => ({
          name: s.name.trim(),
          level: Math.max(0, Math.min(100, Number(s.level) || 0)),
        }))
        .filter((s) => s.name.length > 0);
      const { error } = await supabase
        .from("site_profile")
        .update({ skills: cleaned as any, updated_at: new Date().toISOString() })
        .eq("id", profile.id);
      if (error) throw error;
      return cleaned;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["site-profile"] });
      toast.success("Technology stack saved — live on the site.");
    },
    onError: (e: any) => toast.error(e?.message || "Save failed"),
  });

  const update = (idx: number, patch: Partial<SkillItem>) => {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const remove = (idx: number) => setRows((prev) => prev.filter((_, i) => i !== idx));
  const add = () => setRows((prev) => [...prev, { name: "New skill", level: 80 }]);
  const resetDefaults = () => setRows(DEFAULT_SKILLS);

  if (isLoading) return <p className="text-muted-foreground text-sm">Loading…</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Technology stack</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Edit the skills bars on the public portfolio. Changes appear after Save.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={resetDefaults}
            className="rounded-full border border-border/60 px-4 py-2 text-xs hover:border-emerald-400/50"
          >
            Load defaults
          </button>
          <button
            type="button"
            onClick={add}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-xs text-emerald-300"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
          <button
            type="button"
            disabled={save.isPending}
            onClick={() => save.mutate(rows)}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" /> {save.isPending ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {rows.map((r, idx) => (
          <div key={idx} className="glass rounded-2xl p-4 flex flex-col sm:flex-row gap-3 sm:items-center">
            <input
              value={r.name}
              onChange={(e) => update(idx, { name: e.target.value })}
              className="flex-1 rounded-xl border border-border/60 bg-background/40 px-3 py-2 text-sm text-foreground outline-none focus:border-emerald-400/60"
              placeholder="Technology name"
            />
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={0}
                max={100}
                value={r.level}
                onChange={(e) => update(idx, { level: Number(e.target.value) })}
                className="w-20 rounded-xl border border-border/60 bg-background/40 px-3 py-2 text-sm text-foreground outline-none focus:border-emerald-400/60"
              />
              <span className="text-xs text-muted-foreground">%</span>
              <button
                type="button"
                onClick={() => remove(idx)}
                className="grid h-9 w-9 place-items-center rounded-full text-red-300 hover:bg-red-500/10"
                aria-label="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
        {rows.length === 0 && (
          <p className="text-sm text-muted-foreground">No skills yet. Add one or load defaults.</p>
        )}
      </div>
    </div>
  );
}
