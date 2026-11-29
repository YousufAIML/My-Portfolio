-- ============================================================
-- SAFE ADDITIVE MIGRATION — mdyousuf.me
-- Run in Supabase SQL Editor. Existing tables & links untouched.
-- ============================================================

-- ── 1. Optional columns on projects (nullable, preserves existing rows)
ALTER TABLE projects ADD COLUMN IF NOT EXISTS category text;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS featured_rank int;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS architecture_tags text[];
ALTER TABLE projects ADD COLUMN IF NOT EXISTS key_metric text;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS gallery_images text[] DEFAULT '{}';

-- ── 2. Optional columns on skills (nullable)
ALTER TABLE skills ADD COLUMN IF NOT EXISTS pillar text;
ALTER TABLE skills ADD COLUMN IF NOT EXISTS tier text;
ALTER TABLE skills ADD COLUMN IF NOT EXISTS proof_metric text;

-- ── 3. NEW experiences table (conditional Experience section)
CREATE TABLE IF NOT EXISTS experiences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role text NOT NULL,
  company text NOT NULL,
  period text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  tech_stack text[] NOT NULL DEFAULT '{}',
  order_index int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE experiences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read experiences" ON experiences;
CREATE POLICY "Public read experiences"
  ON experiences FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anon upsert experiences" ON experiences;
CREATE POLICY "Anon upsert experiences"
  ON experiences FOR ALL USING (true) WITH CHECK (true);

-- ── 4. NEW milestones table (Field Logs & Gallery)
CREATE TABLE IF NOT EXISTS milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  event_category text NOT NULL
    CHECK (event_category IN (
      'Hackathons & Sprints',
      'Tech Hubs & Visits',
      'Competitions & Wins',
      'Launches & Milestones'
    )),
  event_date date NOT NULL,
  location text NOT NULL DEFAULT '',
  summary text NOT NULL DEFAULT '',
  cover_image_url text NOT NULL DEFAULT '',
  gallery_images text[] NOT NULL DEFAULT '{}',
  highlight_badge text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read milestones" ON milestones;
CREATE POLICY "Public read milestones"
  ON milestones FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anon upsert milestones" ON milestones;
CREATE POLICY "Anon upsert milestones"
  ON milestones FOR ALL USING (true) WITH CHECK (true);

-- ── 5. Storage bucket + public read & anon upload policies for milestone-media & assets
INSERT INTO storage.buckets (id, name, public)
VALUES ('milestone-media', 'milestone-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read milestone-media" ON storage.objects;
CREATE POLICY "Public read milestone-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'milestone-media');

DROP POLICY IF EXISTS "Anon upload milestone-media" ON storage.objects;
CREATE POLICY "Anon upload milestone-media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'milestone-media');

DROP POLICY IF EXISTS "Anon update milestone-media" ON storage.objects;
CREATE POLICY "Anon update milestone-media"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'milestone-media')
  WITH CHECK (bucket_id = 'milestone-media');

DROP POLICY IF EXISTS "Anon delete milestone-media" ON storage.objects;
CREATE POLICY "Anon delete milestone-media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'milestone-media');

-- Also ensure existing 'assets' bucket allows Admin CRM uploads (profile photo, resume, projects)
DROP POLICY IF EXISTS "Public read assets" ON storage.objects;
CREATE POLICY "Public read assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'assets');

DROP POLICY IF EXISTS "Anon upload assets" ON storage.objects;
CREATE POLICY "Anon upload assets"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'assets');

DROP POLICY IF EXISTS "Anon update assets" ON storage.objects;
CREATE POLICY "Anon update assets"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'assets')
  WITH CHECK (bucket_id = 'assets');

DROP POLICY IF EXISTS "Anon delete assets" ON storage.objects;
CREATE POLICY "Anon delete assets"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'assets');
