import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, MessageSquarePlus, Quote, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { Section } from "./Section";
import { useApprovedTestimonials, type TestimonialRow } from "@/lib/site-content";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const FALLBACK: Array<Pick<TestimonialRow, "name" | "role" | "quote">> = [
  { quote: "D4 TECH turned our messy MVP into a premium fintech product our users trust. The bar of craft is real.", name: "Chidera O.", role: "Founder, PayFlow" },
  { quote: "Destiny operates as founder, engineer and designer at once — rare, and it shows in the final work.", name: "Amaka N.", role: "Head of Product, Lumen" },
  { quote: "The website D4 TECH built for us tripled conversions in the first month. Genuinely a competitive edge.", name: "Kelvin A.", role: "CEO, Nova Growth" },
  { quote: "Every deliverable is on time, on brand, and pixel-perfect. It's what world-class looks like.", name: "Ifeoma D.", role: "Marketing Lead, Ridge" },
];

export function Testimonials() {
  const { data: live } = useApprovedTestimonials();
  const items = (live && live.length > 0 ? live : FALLBACK) as Array<{ name: string; role: string; quote: string }>;
  const [i, setI] = useState(0);
  const [openForm, setOpenForm] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [quote, setQuote] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (items.length === 0) return;
    const t = setInterval(() => setI((v) => (v + 1) % items.length), 6000);
    return () => clearInterval(t);
  }, [items.length]);

  useEffect(() => {
    setI(0);
  }, [items.length]);

  const cur = items[i] ?? items[0];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !quote.trim()) {
      toast.error("Please add your name and experience.");
      return;
    }
    setSending(true);
    try {
      const client = supabase as any;
      const { error } = await client.from("testimonials").insert({
        name: name.trim().slice(0, 80),
        role: role.trim().slice(0, 120) || "Partner",
        quote: quote.trim().slice(0, 800),
        status: "pending",
        source: "public",
      });
      if (error) throw error;
      toast.success("Thank you — your story was sent for review.");
      setName("");
      setRole("");
      setQuote("");
      setOpenForm(false);
    } catch (err: any) {
      console.error(err);
      const msg = String(err?.message || "");
      if (msg.includes("relation") || msg.includes("does not exist") || msg.includes("42P01")) {
        toast.error("Testimonials are not set up yet. The site owner needs to run the SQL setup.");
      } else {
        toast.error(msg || "Could not send. Try again later.");
      }
    } finally {
      setSending(false);
    }
  };

  if (!cur) return null;

  return (
    <Section
      id="testimonials"
      eyebrow="Testimonials"
      title={<>Words from <span className="text-emerald-gradient">the people we build for</span>.</>}
      subtitle="Founders and teams who've partnered with D4 TECH — live stories, reviewed before they appear."
    >
      <div className="relative max-w-3xl mx-auto">
        <div className="absolute -inset-6 rounded-3xl bg-emerald-500/10 blur-3xl -z-10" />
        <div className="glass rounded-3xl p-8 sm:p-12 relative overflow-hidden">
          <Quote className="absolute top-6 right-6 h-16 w-16 text-emerald-400/10" />
          <AnimatePresence mode="wait">
            <motion.div
              key={`${cur.name}-${i}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.5 }}
            >
              <p className="text-lg sm:text-xl leading-relaxed text-foreground font-medium">
                “{cur.quote}”
              </p>
              <div className="mt-8 flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-700 text-primary-foreground font-display font-bold">
                  {cur.name.charAt(0)}
                </div>
                <div>
                  <div className="font-display font-semibold text-foreground">{cur.name}</div>
                  <div className="text-xs text-muted-foreground">{cur.role}</div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex gap-1.5">
              {items.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setI(idx)}
                  aria-label={`Show testimonial ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all ${idx === i ? "w-8 bg-emerald-400" : "w-1.5 bg-white/20"}`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setI((v) => (v - 1 + items.length) % items.length)}
                aria-label="Previous"
                className="grid h-9 w-9 place-items-center rounded-full border border-border/60 hover:border-emerald-400/60 transition"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setI((v) => (v + 1) % items.length)}
                aria-label="Next"
                className="grid h-9 w-9 place-items-center rounded-full border border-border/60 hover:border-emerald-400/60 transition"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Public submit CTA */}
        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Worked with D4 TECH? Share your experience — stories appear after review.
          </p>
          <button
            type="button"
            onClick={() => setOpenForm((v) => !v)}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300 hover:bg-emerald-400/20 transition"
          >
            <MessageSquarePlus className="h-4 w-4" />
            {openForm ? "Close form" : "Share your experience"}
          </button>
        </div>

        <AnimatePresence>
          {openForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={submit}
              className="mt-4 glass rounded-2xl p-5 sm:p-6 space-y-3 overflow-hidden"
            >
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted-foreground">Your name *</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border/60 bg-background/50 px-3 py-2 text-sm text-foreground outline-none focus:border-emerald-400/60"
                    placeholder="e.g. Ada Okafor"
                    maxLength={80}
                    required
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Who you are</label>
                  <input
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-border/60 bg-background/50 px-3 py-2 text-sm text-foreground outline-none focus:border-emerald-400/60"
                    placeholder="e.g. Founder & CEO, NovaTech"
                    maxLength={120}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Your experience *</label>
                <textarea
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  rows={4}
                  className="mt-1 w-full rounded-xl border border-border/60 bg-background/50 px-3 py-2 text-sm text-foreground outline-none focus:border-emerald-400/60 resize-y"
                  placeholder="Tell others what it was like working with D4 TECH…"
                  maxLength={800}
                  required
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-primary-foreground px-5 py-2.5 text-sm font-semibold transition disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {sending ? "Sending…" : "Submit for review"}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </Section>
  );
}
