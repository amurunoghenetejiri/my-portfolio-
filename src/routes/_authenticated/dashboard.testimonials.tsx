import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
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
  const { data = [], isLoading, error } = useAllTestimonials();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [quote, setQuote] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editRole, setEditRole] = useState("");
  const [editQuote, setEditQuote] = useState("");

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

  const saveEdit = useMutation({
    mutationFn: async () => {
      if (!editId) return;
      if (!editName.trim() || !editQuote.trim()) throw new Error("Name and quote required");
      const client = supabase as any;
      const { error } = await client
        .from("testimonials")
        .update({
          name: editName.trim(),
          role: editRole.trim(),
          quote: editQuote.trim(),
        })
        .eq("id", editId);
      if (error) throw error;
    },
    onSuccess: () => {
      setEditId(null);
      invalidate();
      toast.success("Testimonial updated");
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
    onError: (e: any) => toast.error(e?.message || "Failed — run the SQL migration first"),
  });

  const startEdit = (t: TestimonialRow) => {
    setEditId(t.id);
    setEditName(t.name);
    setEditRole(t.role || "");
    setEditQuote(t.quote);
  };

  const pending = data.filter((t) => t.status === "pending");
  const approved = data.filter((t) => t.status === "approved");
  const rejected = data.filter((t) => t.status === "rejected");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold">Testimonials</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Approve visitor stories, edit existing quotes, or add curated ones. Only approved items show on the site.
        </p>
        {error && (
          <p className="mt-2 text-sm text-red-300">
            Could not load testimonials. Run the SQL in Supabase first, then refresh.
          </p>
        )}
      </div>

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
        editId={editId}
        editName={editName}
        editRole={editRole}
        editQuote={editQuote}
        setEditName={setEditName}
        setEditRole={setEditRole}
        setEditQuote={setEditQuote}
        onStartEdit={startEdit}
        onCancelEdit={() => setEditId(null)}
        onSaveEdit={() => saveEdit.mutate()}
        onApprove={(id) => setStatus.mutate({ id, status: "approved" })}
        onReject={(id) => setStatus.mutate({ id, status: "rejected" })}
        onDelete={(id) => remove.mutate(id)}
      />
      <List
        title={`Live on site (${approved.length})`}
        empty="No approved testimonials yet — run SQL seed or add one above."
        items={approved}
        editId={editId}
        editName={editName}
        editRole={editRole}
        editQuote={editQuote}
        setEditName={setEditName}
        setEditRole={setEditRole}
        setEditQuote={setEditQuote}
        onStartEdit={startEdit}
        onCancelEdit={() => setEditId(null)}
        onSaveEdit={() => saveEdit.mutate()}
        onReject={(id) => setStatus.mutate({ id, status: "rejected" })}
        onDelete={(id) => remove.mutate(id)}
      />
      {rejected.length > 0 && (
        <List
          title={`Hidden / rejected (${rejected.length})`}
          empty=""
          items={rejected}
          editId={editId}
          editName={editName}
          editRole={editRole}
          editQuote={editQuote}
          setEditName={setEditName}
          setEditRole={setEditRole}
          setEditQuote={setEditQuote}
          onStartEdit={startEdit}
          onCancelEdit={() => setEditId(null)}
          onSaveEdit={() => saveEdit.mutate()}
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
  editId,
  editName,
  editRole,
  editQuote,
  setEditName,
  setEditRole,
  setEditQuote,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onApprove,
  onReject,
  onDelete,
}: {
  title: string;
  empty: string;
  items: TestimonialRow[];
  editId: string | null;
  editName: string;
  editRole: string;
  editQuote: string;
  setEditName: (v: string) => void;
  setEditRole: (v: string) => void;
  setEditQuote: (v: string) => void;
  onStartEdit: (t: TestimonialRow) => void;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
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
          {items.map((t) =>
            editId === t.id ? (
              <div key={t.id} className="glass rounded-2xl p-4 space-y-2 border border-emerald-400/30">
                <div className="grid sm:grid-cols-2 gap-2">
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="rounded-xl border border-border/60 bg-background/40 px-3 py-2 text-sm outline-none focus:border-emerald-400/60"
                    placeholder="Name"
                  />
                  <input
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    className="rounded-xl border border-border/60 bg-background/40 px-3 py-2 text-sm outline-none focus:border-emerald-400/60"
                    placeholder="Role"
                  />
                </div>
                <textarea
                  value={editQuote}
                  onChange={(e) => setEditQuote(e.target.value)}
                  rows={3}
                  className="w-full rounded-xl border border-border/60 bg-background/40 px-3 py-2 text-sm outline-none focus:border-emerald-400/60"
                />
                <div className="flex gap-2">
                  <button type="button" onClick={onSaveEdit} className="rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-primary-foreground">
                    Save changes
                  </button>
                  <button type="button" onClick={onCancelEdit} className="rounded-full border border-border/60 px-3 py-1.5 text-xs">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div key={t.id} className="glass rounded-2xl p-4">
                <p className="text-sm text-foreground leading-relaxed">“{t.quote}”</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">{t.name}</span>
                    {t.role ? ` · ${t.role}` : ""} · {t.source}
                  </div>
                  <div className="flex gap-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => onStartEdit(t)}
                      className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-xs"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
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
            ),
          )}
        </div>
      )}
    </section>
  );
}
