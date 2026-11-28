-- Fix testimonials table: add missing columns if table was created incomplete

ALTER TABLE public.testimonials
  ADD COLUMN IF NOT EXISTS name text,
  ADD COLUMN IF NOT EXISTS role text DEFAULT '',
  ADD COLUMN IF NOT EXISTS quote text,
  ADD COLUMN IF NOT EXISTS avatar_url text,
  ADD COLUMN IF NOT EXISTS status text DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS source text DEFAULT 'admin',
  ADD COLUMN IF NOT EXISTS sort_order int DEFAULT 0,
  ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

-- Backfill nulls
UPDATE public.testimonials SET name = COALESCE(name, 'Anonymous') WHERE name IS NULL;
UPDATE public.testimonials SET role = COALESCE(role, '') WHERE role IS NULL;
UPDATE public.testimonials SET quote = COALESCE(quote, '') WHERE quote IS NULL;
UPDATE public.testimonials SET status = COALESCE(status, 'approved') WHERE status IS NULL;
UPDATE public.testimonials SET source = COALESCE(source, 'admin') WHERE source IS NULL;
UPDATE public.testimonials SET sort_order = COALESCE(sort_order, 0) WHERE sort_order IS NULL;

-- NOT NULL where safe
DO $$ BEGIN
  ALTER TABLE public.testimonials ALTER COLUMN name SET NOT NULL;
EXCEPTION WHEN others THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE public.testimonials ALTER COLUMN quote SET NOT NULL;
EXCEPTION WHEN others THEN NULL;
END $$;

-- Drop bad check constraints if any, re-add
ALTER TABLE public.testimonials DROP CONSTRAINT IF EXISTS testimonials_status_check;
ALTER TABLE public.testimonials DROP CONSTRAINT IF EXISTS testimonials_source_check;
ALTER TABLE public.testimonials
  ADD CONSTRAINT testimonials_status_check CHECK (status IN ('pending', 'approved', 'rejected'));
ALTER TABLE public.testimonials
  ADD CONSTRAINT testimonials_source_check CHECK (source IN ('admin', 'public'));

CREATE INDEX IF NOT EXISTS idx_testimonials_status ON public.testimonials (status);
CREATE INDEX IF NOT EXISTS idx_testimonials_sort ON public.testimonials (sort_order, created_at DESC);

ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public read approved testimonials" ON public.testimonials;
CREATE POLICY "public read approved testimonials"
  ON public.testimonials FOR SELECT
  USING (status = 'approved');

DROP POLICY IF EXISTS "public insert pending testimonials" ON public.testimonials;
CREATE POLICY "public insert pending testimonials"
  ON public.testimonials FOR INSERT
  TO anon, authenticated
  WITH CHECK (status = 'pending' AND source = 'public');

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

DROP TRIGGER IF EXISTS trg_testimonials_updated ON public.testimonials;
CREATE TRIGGER trg_testimonials_updated
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed only if no approved rows
INSERT INTO public.testimonials (name, role, quote, status, source, sort_order)
SELECT v.name, v.role, v.quote, v.status, v.source, v.sort_order
FROM (VALUES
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
WHERE NOT EXISTS (
  SELECT 1 FROM public.testimonials WHERE status = 'approved' LIMIT 1
);

-- Skills seed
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
   OR jsonb_array_length(COALESCE(skills, '[]'::jsonb)) = 0;
