-- International Department of FILES — Jonas Kûhn Archiv
-- Supabase Postgres & Storage Setup

-- 1. Articles table
CREATE TABLE IF NOT EXISTS public.articles (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  doc_id text NOT NULL UNIQUE,
  title text NOT NULL CHECK (char_length(trim(title)) > 0),
  summary text NOT NULL DEFAULT '',
  content text NOT NULL DEFAULT '',
  extracted_text text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Vorfallbericht',
  tags text[] NOT NULL DEFAULT '{}'::text[],
  author text NOT NULL DEFAULT 'Archivredaktion',
  incident_date text NOT NULL,
  file_name text,
  file_mime text,
  file_size bigint,
  file_path text,
  page_count integer NOT NULL DEFAULT 1 CHECK (page_count >= 1),
  word_count integer NOT NULL DEFAULT 0 CHECK (word_count >= 0),
  is_seed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS articles_created_at_idx ON public.articles (created_at DESC);
CREATE INDEX IF NOT EXISTS articles_category_idx ON public.articles (category);

-- 2. Explicit Data API grants (required when auto-expose is off)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.articles TO anon, authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- 3. Row-Level Security (open public archive, using TO clause — not deprecated auth.role())
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read articles" ON public.articles;
CREATE POLICY "Public read articles"
  ON public.articles FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public insert articles" ON public.articles;
CREATE POLICY "Public insert articles"
  ON public.articles FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Public update articles" ON public.articles;
CREATE POLICY "Public update articles"
  ON public.articles FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Public delete articles" ON public.articles;
CREATE POLICY "Public delete articles"
  ON public.articles FOR DELETE
  TO anon, authenticated
  USING (true);

-- 4. Public Storage bucket for uploaded PDFs/documents (15 MB max)
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('dossier-files', 'dossier-files', true, 15728640)
ON CONFLICT (id) DO UPDATE SET public = true, file_size_limit = 15728640;

-- Storage RLS policies (SELECT + INSERT + UPDATE required for upsert, plus DELETE)
DROP POLICY IF EXISTS "Public read dossier files" ON storage.objects;
CREATE POLICY "Public read dossier files"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'dossier-files');

DROP POLICY IF EXISTS "Public upload dossier files" ON storage.objects;
CREATE POLICY "Public upload dossier files"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'dossier-files');

DROP POLICY IF EXISTS "Public update dossier files" ON storage.objects;
CREATE POLICY "Public update dossier files"
  ON storage.objects FOR UPDATE
  TO anon, authenticated
  USING (bucket_id = 'dossier-files')
  WITH CHECK (bucket_id = 'dossier-files');

DROP POLICY IF EXISTS "Public delete dossier files" ON storage.objects;
CREATE POLICY "Public delete dossier files"
  ON storage.objects FOR DELETE
  TO anon, authenticated
  USING (bucket_id = 'dossier-files');
