-- Pendamping Prisma untuk Supabase PostgreSQL (SRS-SEC-01)
-- Jalankan SEKALI setelah `npx prisma migrate deploy` atau `npx prisma db push`.

-- 1. Constraint singleton dan indeks case-insensitive pada nama tamu
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'wedding_settings_singleton_true'
  ) THEN
    ALTER TABLE public.wedding_settings
      ADD CONSTRAINT wedding_settings_singleton_true CHECK (singleton_key = true);
  END IF;
END
$$;

CREATE INDEX IF NOT EXISTS idx_guests_name_lower ON public.guests (lower(name));

-- 2. Aktifkan Row Level Security (RLS) di seluruh tabel
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wedding_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- 3. Helper peran admin (cek app_metadata.role = 'admin', bukan sekadar login)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT COALESCE((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- Tidak ada policy untuk role anon sama sekali.
DROP POLICY IF EXISTS "admin_all_guests" ON public.guests;
CREATE POLICY "admin_all_guests" ON public.guests
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_all_wishes" ON public.wishes;
CREATE POLICY "admin_all_wishes" ON public.wishes
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_all_wedding_settings" ON public.wedding_settings;
CREATE POLICY "admin_all_wedding_settings" ON public.wedding_settings
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_all_gallery" ON public.gallery;
CREATE POLICY "admin_all_gallery" ON public.gallery
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- rate_limits sengaja tanpa policy anon/authenticated (hanya diakses server).

-- 4. Bucket Storage Supabase untuk foto & musik latar (public read, upload via server)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'wedding-media',
  'wedding-media',
  true,
  4194304,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg']
)
ON CONFLICT (id) DO NOTHING;
