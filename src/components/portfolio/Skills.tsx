import { motion } from "framer-motion";
import { Section } from "./Section";
import { DEFAULT_SKILLS, useSiteSkills } from "@/lib/site-content";

export function Skills() {
  const { skills: fromDb, isLoading } = useSiteSkills();
  const skills = fromDb?.length ? fromDb : DEFAULT_SKILLS;

  return (
    <Section
      id="skills"
      eyebrow="Technology stack"
      title={<>Tools of the <span className="text-emerald-gradient">trade</span>.</>}
      subtitle="Languages, frameworks, design systems, and AI tooling I use to ship products."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {skills.map((s, i) => (
          <motion.div
            key={`${s.name}-${i}`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: Math.min(i * 0.04, 0.4), duration: 0.5 }}
            className="glass rounded-2xl p-5 hover:border-emerald-400/50 transition"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="font-display font-semibold text-foreground text-sm sm:text-base leading-snug">
                {s.name}
              </div>
              <div className="text-xs text-emerald-400 font-mono tabular-nums shrink-0 font-semibold">
                {s.level}%
              </div>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${Math.max(8, Math.min(100, s.level))}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, delay: Math.min(i * 0.04, 0.4), ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300 shadow-[0_0_16px_rgba(52,211,153,.55)]"
              />
            </div>
          </motion.div>
        ))}
      </div>
      {isLoading && (
        <p className="mt-4 text-center text-xs text-muted-foreground">Loading stack…</p>
      )}
    </Section>
  );
}
