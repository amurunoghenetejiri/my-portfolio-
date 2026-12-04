import { motion } from "framer-motion";
import { ArrowRight, Download, Eye, Mail, BadgeCheck } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BRAND, CEO_URL } from "./assets";
import { SocialIcon } from "./SocialIcon";
import { useResolvedImage } from "@/lib/site-content";
import { SafeImage } from "./SafeImage";

type SiteProfile = {
  full_name?: string | null;
  role?: string | null;
  position?: string | null;
  company_motto?: string | null;
  course?: string | null;
  school?: string | null;
  intro?: string | null;
  motto?: string | null;
  company_name?: string | null;
  cv_url?: string | null;
  avatar_url?: string | null;
  cover_url?: string | null;
  contact_email?: string | null;
  socials?: { name?: string; href?: string; icon?: string }[] | null;
};

export function Hero() {
  const { data: profile } = useQuery({
    queryKey: ["public-site-profile"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_profile").select("*").limit(1).maybeSingle();
      if (error) {
        console.warn("[hero] site_profile", error.message);
        return null;
      }
      return data as SiteProfile | null;
    },
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  });

  const name = (profile?.full_name || BRAND.ceo || "Amurun Destiny").trim();
  const role = (profile?.position || profile?.role || BRAND.role || "Founder & CEO").trim();
  const course = (profile?.course || BRAND.course || "").trim();
  const school = (profile?.school || BRAND.school || "").trim();
  const intro = (profile?.intro || BRAND.intro || "").trim();
  const motto = (profile?.motto || profile?.company_motto || BRAND.motto || "").trim();
  const company = (profile?.company_name || BRAND.name || "D4 TECH").trim();
  const cvUrl = profile?.cv_url ?? null;

  const avatarResolved = useResolvedImage(profile?.avatar_url || CEO_URL);
  const coverResolved = useResolvedImage(profile?.cover_url || null);
  const portraitSrc = avatarResolved || CEO_URL;

  const nameParts = name.split(/\s+/);
  const firstName = nameParts[0] || "Amurun";
  const restName = nameParts.slice(1).join(" ") || "Destiny";

  const onDownloadCv = () => {
    if (!cvUrl) return;
    void supabase.from("notifications").insert({ kind: "cv_download", title: "CV downloaded" });
  };

  const socials = (profile?.socials || []).filter((s) => s?.href);

  return (
    <section id="home" className="relative min-h-dvh flex items-center overflow-hidden pt-28 pb-16">
      <div className="absolute inset-0 -z-10 grid-noise opacity-60" />
      <div className="absolute inset-0 -z-10 pointer-events-none">
        {coverResolved ? (
          <div className="absolute inset-0">
            <img src={coverResolved} alt="" className="h-full w-full object-cover opacity-25" />
            <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/70 to-background" />
          </div>
        ) : null}
        <div className="absolute -top-24 left-1/2 h-[560px] w-[560px] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-emerald-400/10 blur-[100px]" />
      </div>

      {Array.from({ length: 12 }).map((_, i) => (
        <motion.span
          key={i}
          className="absolute h-1 w-1 rounded-full bg-emerald-300/70 shadow-[0_0_10px_2px_rgba(52,211,153,.9)]"
          style={{ top: `${(i * 53) % 100}%`, left: `${(i * 37) % 100}%` }}
          animate={{ y: [0, -24, 0], opacity: [0.2, 0.85, 0.2] }}
          transition={{ duration: 4 + (i % 5), repeat: Infinity, delay: i * 0.2, ease: "easeInOut" }}
        />
      ))}

      <div className="mx-auto max-w-7xl w-full px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 order-2 lg:order-1"
          >
            <div className="inline-flex items-center gap-2 rounded-full glass px-3 py-1.5 text-xs">
              <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-muted-foreground">
                {role} · {company}
              </span>
            </div>

            <h1 className="mt-6 font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.02]">
              <span className="text-metallic">{firstName}</span>{" "}
              <span className="text-emerald-gradient animate-gradient-x">{restName}</span>
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              {course ? <span>{course}</span> : null}
              {course && school ? <span className="h-1 w-1 rounded-full bg-emerald-400/70" /> : null}
              {school ? <span>{school}</span> : null}
            </div>

            {intro ? (
              <p className="mt-6 max-w-xl text-base sm:text-lg text-muted-foreground leading-relaxed">
                &ldquo;{intro}&rdquo;
              </p>
            ) : null}

            {motto ? (
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/5 px-4 py-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs uppercase tracking-[0.2em] text-emerald-gradient">{motto}</span>
              </div>
            ) : null}

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={cvUrl || "#"}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => {
                  if (!cvUrl) e.preventDefault();
                }}
                className={`btn-emerald ${!cvUrl ? "opacity-50 pointer-events-none" : ""}`}
              >
                <Eye className="h-4 w-4" /> View CV <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href={cvUrl || "#"}
                download
                onClick={(e) => {
                  if (!cvUrl) {
                    e.preventDefault();
                    return;
                  }
                  onDownloadCv();
                }}
                className={`btn-ghost-metal ${!cvUrl ? "opacity-50 pointer-events-none" : ""}`}
              >
                <Download className="h-4 w-4" /> Download CV
              </a>
              <a href="#contact" className="btn-ghost-metal">
                Hire Me
              </a>
              <a href="#contact" className="btn-ghost-metal">
                <Mail className="h-4 w-4" /> Contact
              </a>
            </div>

            {socials.length > 0 ? (
              <div className="mt-8 flex flex-wrap gap-2">
                {socials.map((s) => (
                  <a
                    key={`${s.icon}-${s.href}`}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="grid h-10 w-10 place-items-center rounded-full border border-emerald-400/20 bg-white/5 hover:bg-emerald-400/10"
                    aria-label={s.name || s.icon}
                  >
                    <SocialIcon name={s.icon || s.name || ""} className="h-4 w-4" />
                  </a>
                ))}
              </div>
            ) : null}
          </motion.div>

          {/* Portrait — circular animated frame (restored) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
            className="lg:col-span-6 order-1 lg:order-2 flex justify-center"
          >
            <div className="relative w-[280px] sm:w-[380px] md:w-[460px] lg:w-[520px] aspect-square animate-float">
              {/* Outer rotating conic ring */}
              <div
                className="absolute -inset-4 rounded-full animate-spin-slow"
                style={{
                  background:
                    "conic-gradient(from 90deg, transparent 0deg, oklch(0.78 0.24 148 / .9) 60deg, transparent 180deg, oklch(0.78 0.24 148 / .5) 260deg, transparent 340deg)",
                  mask: "radial-gradient(circle, transparent 68%, black 69%, black 74%, transparent 75%)",
                  WebkitMask: "radial-gradient(circle, transparent 68%, black 69%, black 74%, transparent 75%)",
                  filter: "drop-shadow(0 0 24px oklch(0.78 0.24 148 / 0.5))",
                }}
              />
              {/* Solid glow ring */}
              <div className="absolute inset-0 rounded-full ring-2 ring-emerald-400/70 shadow-[0_0_80px_-10px_rgba(52,211,153,.6),inset_0_0_60px_-10px_rgba(52,211,153,.35)]" />
              {/* Dashed inner ring */}
              <div className="absolute inset-2 rounded-full border border-dashed border-emerald-300/30 animate-pulse-ring" />
              {/* Portrait */}
              <div className="absolute inset-3 rounded-full overflow-hidden bg-black">
                <SafeImage
                  src={portraitSrc}
                  alt={`${name} — ${role} of ${company}`}
                  className="h-full w-full object-cover"
                  loading="eager"
                />
              </div>
              {/* Floating badges */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -left-4 top-8 glass rounded-2xl px-3 py-2 text-xs"
              >
                <div className="text-emerald-300 font-semibold">{role}</div>
                <div className="text-muted-foreground">{company}</div>
              </motion.div>
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 5, repeat: Infinity }}
                className="absolute -right-4 bottom-10 glass rounded-2xl px-3 py-2 text-xs"
              >
                <div className="text-emerald-300 font-semibold">{school.split("(")[0]?.trim() || school || "School"}</div>
                <div className="text-muted-foreground">{course || "—"}</div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
