import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { refreshSignedUrl } from "@/lib/admin-helpers";
import { SOCIALS as FALLBACK_SOCIALS } from "@/components/portfolio/assets";

export type Social = { name: string; href: string; icon: string };

export type SiteProfile = {
  id: string;
  full_name: string | null;
  position: string | null;
  biography: string | null;
  intro: string | null;
  motto: string | null;
  company_name: string | null;
  company_logo_url: string | null;
  avatar_url: string | null;
  cover_url: string | null;
  cv_url: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  socials: Social[] | null;
  skills?: unknown;
};

export function useSiteProfile() {
  return useQuery({
    queryKey: ["site-profile"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_profile").select("*").limit(1).maybeSingle();
      if (error) throw error;
      return data as SiteProfile | null;
    },
    staleTime: 30_000,
  });
}

export function useContactInfo() {
  const { data } = useSiteProfile();
  const email = data?.contact_email?.trim() || "d4techsupports@gmail.com";
  const phone = data?.contact_phone?.trim() || "";
  const waHref = phone
    ? `https://wa.me/${phone.replace(/[^0-9]/g, "")}`
    : "https://wa.me/";
  const dbSocials = (data?.socials ?? []).filter((s): s is Social => !!s?.href && !!s?.icon);
  const socials: Social[] = dbSocials.length > 0 ? dbSocials : (FALLBACK_SOCIALS as unknown as Social[]);
  return { email, phone, waHref, socials };
}

/** Resolve a possibly-expired signed URL from Supabase storage to a fresh one. */
export function useResolvedImage(src: string | null | undefined) {
  const [resolved, setResolved] = useState<string | null>(src ?? null);
  useEffect(() => {
    let mounted = true;
    refreshSignedUrl(src).then((u) => { if (mounted) setResolved(u); });
    return () => { mounted = false; };
  }, [src]);
  return resolved;
}

export type SkillItem = { name: string; level: number };

export const DEFAULT_SKILLS: SkillItem[] = [
  { name: "React / Next.js", level: 95 },
  { name: "TypeScript", level: 92 },
  { name: "JavaScript", level: 94 },
  { name: "HTML5 & CSS3", level: 98 },
  { name: "Tailwind CSS", level: 96 },
  { name: "UI / UX Design", level: 93 },
  { name: "Figma & Prototyping", level: 90 },
  { name: "Graphic Design", level: 95 },
  { name: "Branding", level: 90 },
  { name: "Node.js", level: 86 },
  { name: "Supabase", level: 88 },
  { name: "API Integration", level: 90 },
  { name: "Python", level: 82 },
  { name: "Kotlin / Android", level: 80 },
  { name: "AI Integration", level: 87 },
  { name: "Prompt Engineering", level: 89 },
  { name: "Responsive Web Design", level: 96 },
  { name: "Git & GitHub", level: 91 },
];

export function parseSkills(raw: unknown): SkillItem[] {
  if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_SKILLS;
  const out: SkillItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const name = String(o.name ?? o.title ?? "").trim();
    const level = Math.max(0, Math.min(100, Number(o.level ?? o.percent ?? 80) || 80));
    if (name) out.push({ name, level });
  }
  return out.length ? out : DEFAULT_SKILLS;
}

export function useSiteSkills() {
  const { data, isLoading } = useSiteProfile();
  const skills = parseSkills(data?.skills as unknown);
  return { skills, isLoading, profileId: data?.id ?? null };
}

export type TestimonialRow = {
  id: string;
  name: string;
  role: string;
  quote: string;
  avatar_url: string | null;
  status: "pending" | "approved" | "rejected";
  source: "admin" | "public";
  sort_order: number;
  created_at: string;
};

export function useApprovedTestimonials() {
  return useQuery({
    queryKey: ["testimonials", "approved"],
    queryFn: async () => {
      const client = supabase as any;
      const { data, error } = await client
        .from("testimonials")
        .select("*")
        .eq("status", "approved")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as TestimonialRow[];
    },
    staleTime: 30_000,
  });
}
