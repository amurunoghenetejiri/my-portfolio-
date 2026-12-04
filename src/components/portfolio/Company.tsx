import { motion } from "framer-motion";
import { Lightbulb, Award, ShieldCheck, Zap } from "lucide-react";
import { BRAND, LOGO_URL } from "./assets";
import { GlassCard, Section } from "./Section";

const values = [
  { icon: Lightbulb, title: "Innovation", desc: "We ship what didn't exist yesterday." },
  { icon: Award, title: "Excellence", desc: "Craft over shortcuts. Every pixel, every line." },
  { icon: ShieldCheck, title: "Integrity", desc: "Honest work, honest partnerships." },
  { icon: Zap, title: "Reliability", desc: "Systems that stay up when it matters." },
];

export function Company() {
  return (
    <Section
      id="company"
      eyebrow="The Company"
      title={<>{BRAND.name} — <span className="text-emerald-gradient">a technology studio</span>.</>}
      subtitle="We design, build, and ship software, brands, and AI-powered products for ambitious founders and teams."
    >
      {/* Logo + story side-by-side — logo compact on the left, content fills the rest */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 items-start">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="md:col-span-4 lg:col-span-4 flex md:block justify-center"
        >
          <div className="relative mx-auto w-48 h-48 sm:w-52 sm:h-52 md:w-full md:max-w-[15rem] lg:max-w-[16.5rem] md:aspect-square">
            <div className="absolute -inset-3 rounded-full bg-emerald-500/20 blur-2xl" />
            <div className="relative h-full w-full rounded-full overflow-hidden border border-emerald-400/40 shadow-[0_0_36px_-6px_rgba(52,211,153,.5)] ring-1 ring-emerald-400/25 bg-black/40">
              <img
                src={LOGO_URL}
                alt="D4 TECH logo"
                className="h-full w-full object-cover object-center"
                loading="lazy"
              />
            </div>
          </div>
        </motion.div>

        <div className="md:col-span-8 lg:col-span-8 space-y-3">
          <GlassCard className="!p-4 sm:!p-5">
            <div className="text-[10px] sm:text-xs uppercase tracking-[0.28em] text-emerald-gradient">Our Story</div>
            <p className="mt-2 text-sm sm:text-[15px] text-muted-foreground leading-relaxed">
              {BRAND.name} was founded by Amurun Destiny to close the gap between world-class product thinking
              and elegant execution. What began as a designer&apos;s obsession with quality became a full-stack
              technology company delivering fintech, AI, and premium web experiences.
            </p>
          </GlassCard>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {values.map((v, i) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.4 }}
              >
                <GlassCard className="h-full !p-3 sm:!p-4">
                  <div className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-400/10 border border-emerald-400/30 mb-2">
                    <v.icon className="h-4 w-4 text-emerald-300" />
                  </div>
                  <div className="font-display text-sm font-semibold">{v.title}</div>
                  <p className="mt-1 text-xs text-muted-foreground leading-snug">{v.desc}</p>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
