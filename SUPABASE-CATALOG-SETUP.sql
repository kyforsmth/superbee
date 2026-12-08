-- SuperBee catalog cloud sync setup
-- Jalankan sekali di Supabase SQL Editor.
-- Admin pertama sudah dibuat di Authentication; profilnya harus memiliki role='admin'.

-- 1) Tabel menu_items memerlukan stok agar sesuai dengan form admin SuperBee.
ALTER TABLE public.menu_items
  ADD COLUMN IF NOT EXISTS stock integer NOT NULL DEFAULT 0;

-- Pastikan nilai default tersedia untuk item baru.
ALTER TABLE public.menu_items
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ALTER COLUMN price SET DEFAULT 0,
  ALTER COLUMN is_available SET DEFAULT true,
  ALTER COLUMN created_at SET DEFAULT now(),
  ALTER COLUMN updated_at SET DEFAULT now();
ALTER TABLE public.products
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ALTER COLUMN stock SET DEFAULT 0,
  ALTER COLUMN price SET DEFAULT 0,
  ALTER COLUMN is_available SET DEFAULT true,
  ALTER COLUMN created_at SET DEFAULT now(),
  ALTER COLUMN updated_at SET DEFAULT now();

-- 2) Isi nama admin (opsional) dan pastikan role tetap admin.
UPDATE public.profiles
SET full_name = COALESCE(NULLIF(full_name, ''), 'Admin SuperBee'), role = 'admin'
WHERE id IN (SELECT id FROM auth.users WHERE email = 'admin@gmail.com');

-- 3) RLS untuk profil: user hanya dapat membaca profil miliknya sendiri.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT TO authenticated USING (id = auth.uid());

-- 4) Katalog dapat dibaca publik; hanya profil admin terautentikasi yang dapat mengubahnya.
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "catalog_public_read_menu" ON public.menu_items;
DROP POLICY IF EXISTS "catalog_admin_insert_menu" ON public.menu_items;
DROP POLICY IF EXISTS "catalog_admin_update_menu" ON public.menu_items;
DROP POLICY IF EXISTS "catalog_admin_delete_menu" ON public.menu_items;
DROP POLICY IF EXISTS "catalog_public_read_products" ON public.products;
DROP POLICY IF EXISTS "catalog_admin_insert_products" ON public.products;
DROP POLICY IF EXISTS "catalog_admin_update_products" ON public.products;
DROP POLICY IF EXISTS "catalog_admin_delete_products" ON public.products;

CREATE POLICY "catalog_public_read_menu" ON public.menu_items
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "catalog_admin_insert_menu" ON public.menu_items
  FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));
CREATE POLICY "catalog_admin_update_menu" ON public.menu_items
  FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));
CREATE POLICY "catalog_admin_delete_menu" ON public.menu_items
  FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

CREATE POLICY "catalog_public_read_products" ON public.products
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "catalog_admin_insert_products" ON public.products
  FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));
CREATE POLICY "catalog_admin_update_products" ON public.products
  FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));
CREATE POLICY "catalog_admin_delete_products" ON public.products
  FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- 5) Storage: foto katalog publik untuk dibaca, hanya admin boleh upload/ubah/hapus.
-- Bucket superbee-images harus sudah dibuat sebagai PUBLIC.
DROP POLICY IF EXISTS "catalog_images_admin_insert" ON storage.objects;
DROP POLICY IF EXISTS "catalog_images_admin_update" ON storage.objects;
DROP POLICY IF EXISTS "catalog_images_admin_delete" ON storage.objects;
CREATE POLICY "catalog_images_admin_insert" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'superbee-images' AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));
CREATE POLICY "catalog_images_admin_update" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'superbee-images' AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'))
  WITH CHECK (bucket_id = 'superbee-images' AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));
CREATE POLICY "catalog_images_admin_delete" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'superbee-images' AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'));

-- 6) Realtime publication: jalankan jika tabel belum ditambahkan ke publication.
-- Jika mendapat pesan "already member", tabel sudah aktif dan aman diabaikan.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'menu_items') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.menu_items;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'products') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
  END IF;
END $$;
