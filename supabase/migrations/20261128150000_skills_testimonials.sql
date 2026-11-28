-- ============================================================
-- D4 TECH Portfolio: skills seed + live testimonials
-- Run this in Supabase SQL Editor if migrations aren't auto-applied.
-- ============================================================

-- 1) Seed default technology stack on site_profile (if empty)
UPDATE public.site_profile
SET skills = '[
  {"name":"React / Next.js","level":95},
  {"name":"TypeScript","level":92},
  {"name":"JavaScript","level":94},
  {"name":"HTML5 & CSS3","level":98},
  {"name":"Tailwind CSS","level":96},
  {"name":"UI / UX Design","level":93},
  {"name":"Figma & Prototyping","level":90},
  {"name":"Graphic Design","level":95},
  {"name":"Branding","level":90},
  {"name":"Node.js","level":86},
  {"name":"Supabase","level":88},
  {"name":"API Integration","level":90},
  {"name":"Python","level":82},
  {"name":"Kotlin / Android","level":80},
  {"name":"AI Integration","level":87},
  {"name":"Prompt Engineering","level":89},
  {"name":"Responsive Web Design","level":96},
  {"name":"Git & GitHub","level":91}
]'::jsonb,
    updated_at = now()
WHERE skills IS NULL
   OR skills = '[]'::jsonb
   OR jsonb_array_length(skills) = 0;

-- 2) Testimonials table
CREATE TABLE IF NOT EXISTS public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text NOT NULL DEFAULT '',
  quote text NOT NULL,
  avatar_url text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  source text NOT NULL DEFAULT 'admin' CHECK (source IN ('admin', 'public')),
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_testimonials_status ON public.testimonials (status);
CREATE INDEX IF NOT EXISTS idx_testimonials_sort ON public.testimonials (sort_order, created_at DESC);

ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

-- Public can read only approved
DROP POLICY IF EXISTS "public read approved testimonials" ON public.testimonials;
CREATE POLICY "public read approved testimonials"
  ON public.testimonials FOR SELECT
  USING (status = 'approved');

-- Anyone can insert a pending public testimonial (submit form)
DROP POLICY IF EXISTS "public insert pending testimonials" ON public.testimonials;
CREATE POLICY "public insert pending testimonials"
  ON public.testimonials FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'pending' AND source = 'public');

-- Admin full access
DROP POLICY IF EXISTS "admin all testimonials" ON public.testimonials;
CREATE POLICY "admin all testimonials"
  ON public.testimonials FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

GRANT SELECT ON public.testimonials TO anon, authenticated;
GRANT INSERT ON public.testimonials TO anon, authenticated;
GRANT UPDATE, DELETE ON public.testimonials TO authenticated;
GRANT ALL ON public.testimonials TO service_role;

-- Trigger updated_at
DROP TRIGGER IF EXISTS trg_testimonials_updated ON public.testimonials;
CREATE TRIGGER trg_testimonials_updated
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3) Seed existing curated testimonials as approved
INSERT INTO public.testimonials (name, role, quote, status, source, sort_order)
SELECT * FROM (VALUES
  ('Chidera O.', 'Founder, PayFlow',
   'D4 TECH turned our messy MVP into a premium fintech product our users trust. The bar of craft is real.',
   'approved', 'admin', 1),
  ('Amaka N.', 'Head of Product, Lumen',
   'Destiny operates as founder, engineer and designer at once — rare, and it shows in the final work.',
   'approved', 'admin', 2),
  ('Kelvin A.', 'CEO, Nova Growth',
   'The website D4 TECH built for us tripled conversions in the first month. Genuinely a competitive edge.',
   'approved', 'admin', 3),
  ('Ifeoma D.', 'Marketing Lead, Ridge',
   'Every deliverable is on time, on brand, and pixel-perfect. It''s what world-class looks like.',
   'approved', 'admin', 4)
) AS v(name, role, quote, status, source, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.testimonials LIMIT 1);
