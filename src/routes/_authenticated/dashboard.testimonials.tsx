import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { TestimonialRow } from "@/lib/site-content";

export const Route = createFileRoute("/_authenticated/dashboard/testimonials")({
  head: () => ({ meta: [{ title: "Testimonials — Admin" }] }),
  component: TestimonialsAdmin,
});

function useAllTestimonials() {
  return useQuery({
    queryKey: ["testimonials", "all"],
    queryFn: async () => {
      const client = supabase as any;
      const { data, error } = await client
        .from("testimonials")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as TestimonialRow[];
    },
  });
}

function TestimonialsAdmin() {
  const { data = [], isLoading } = useAllTestimonials();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [quote, setQuote] = useState("");

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["testimonials"] });
  };

  const setStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const client = supabase as any;
      const { error } = await client.from("testimonials").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      invalidate();
      toast.success("Updated");
    },
    onError: (e: any) => toast.error(e?.message || "Failed"),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const client = supabase as any;
      const { error } = await client.from("testimonials").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      invalidate();
      toast.success("Deleted");
    },
    onError: (e: any) => toast.error(e?.message || "Failed"),
  });

  const addAdmin = useMutation({
    mutationFn: async () => {
      if (!name.trim() || !quote.trim()) throw new Error("Name and quote required");
      const client = supabase as any;
      const { error } = await client.from("testimonials").insert({
        name: name.trim(),
        role: role.trim() || "Partner",
        quote: quote.trim(),
        status: "approved",
        source: "admin",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setName("");
      setRole("");
      setQuote("");
      invalidate();
      toast.success("Testimonial added and published");
    },
    onError: (e: any) => toast.error(e?.message || "Failed"),
  });

  const pending = data.filter((t) => t.status === "pending");
  const approved = data.filter((t) => t.status === "approved");
  const rejected = data.filter((t) => t.status === "rejected");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold">Testimonials</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Approve visitor stories before they appear on the site. Add your own curated quotes anytime.
        </p>
      </div>

      {/* Add curated */}
      <div className="glass rounded-2xl p-5 space-y-3">
        <h2 className="font-display font-semibold text-sm flex items-center gap-2">
          <Plus className="h-4 w-4 text-emerald-400" /> Add curated testimonial
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            className="rounded-xl border border-border/60 bg-background/40 px-3 py-2 text-sm outline-none focus:border-emerald-400/60"
          />
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role / company"
            className="rounded-xl border border-border/60 bg-background/40 px-3 py-2 text-sm outline-none focus:border-emerald-400/60"
          />
        </div>
        <textarea
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          placeholder="Quote"
          rows={3}
          className="w-full rounded-xl border border-border/60 bg-background/40 px-3 py-2 text-sm outline-none focus:border-emerald-400/60"
        />
        <button
          type="button"
          onClick={() => addAdmin.mutate()}
          disabled={addAdmin.isPending}
          className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-60"
        >
          {addAdmin.isPending ? "Saving…" : "Publish"}
        </button>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">Loading…</p>}

      <List
        title={`Pending review (${pending.length})`}
        empty="No pending submissions."
        items={pending}
        onApprove={(id) => setStatus.mutate({ id, status: "approved" })}
        onReject={(id) => setStatus.mutate({ id, status: "rejected" })}
        onDelete={(id) => remove.mutate(id)}
      />
      <List
        title={`Live on site (${approved.length})`}
        empty="No approved testimonials yet."
        items={approved}
        onReject={(id) => setStatus.mutate({ id, status: "rejected" })}
        onDelete={(id) => remove.mutate(id)}
      />
      {rejected.length > 0 && (
        <List
          title={`Rejected (${rejected.length})`}
          empty=""
          items={rejected}
          onApprove={(id) => setStatus.mutate({ id, status: "approved" })}
          onDelete={(id) => remove.mutate(id)}
        />
      )}
    </div>
  );
}

function List({
  title,
  empty,
  items,
  onApprove,
  onReject,
  onDelete,
}: {
  title: string;
  empty: string;
  items: TestimonialRow[];
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <section>
      <h2 className="font-display font-semibold mb-3">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <div className="space-y-3">
          {items.map((t) => (
            <div key={t.id} className="glass rounded-2xl p-4">
              <p className="text-sm text-foreground leading-relaxed">“{t.quote}”</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">{t.name}</span>
                  {t.role ? ` · ${t.role}` : ""} · {t.source}
                </div>
                <div className="flex gap-1">
                  {onApprove && (
                    <button
                      type="button"
                      onClick={() => onApprove(t.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 text-emerald-300 px-3 py-1 text-xs"
                    >
                      <Check className="h-3.5 w-3.5" /> Approve
                    </button>
                  )}
                  {onReject && (
                    <button
                      type="button"
                      onClick={() => onReject(t.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-xs text-muted-foreground"
                    >
                      <X className="h-3.5 w-3.5" /> Hide
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDelete(t.id)}
                    className="inline-flex items-center gap-1 rounded-full text-red-300 hover:bg-red-500/10 px-3 py-1 text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
