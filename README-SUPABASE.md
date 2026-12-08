# SuperBee – Supabase Catalog Sync

This build keeps the existing SuperBee pages/design and moves the Menu F&B + product catalog to Supabase.

## Before running
1. Open Supabase SQL Editor.
2. Run the full `SUPABASE-CATALOG-SETUP.sql` file.
3. Confirm the Storage bucket `superbee-images` exists and is Public.
4. Confirm `admin@gmail.com` exists in Authentication and `public.profiles.role` for that user is `admin`.
5. Deploy this project to Vercel or serve it from a local web server (do not open HTML with `file://`).
6. Visit `/admin/login.html`, sign in with the Supabase Admin email/password, then manage Menu F&B or Katalog Produk.

## What syncs now
- Menu F&B: add/edit/delete, price, description, category, stock, availability, and photo.
- Products: add/edit/delete, price, description, category, stock, availability, and photo.
- Customer pages read the same catalog from Supabase. Realtime refresh works when the SQL setup has enabled the tables in `supabase_realtime`; focus refresh is also enabled.

## Not yet cloud-synced
Customer login/profile, booking, orders, payment verification, and history still use the old browser LocalStorage demo model. They need a separate migration before they will be shared across devices.

## Notes
- `menu_items.stock` is added by the setup SQL because the original Supabase table did not include a stock column, while the existing UI uses stock.
- On the first successful Admin session, if the cloud catalog tables are empty, the existing local demo catalog is copied into Supabase once. If either table already contains records, that table is not seeded.
- Never add a Supabase service-role/secret key to frontend code. The publishable key in `js/supabase-client.js` is intended for browser use; RLS controls writes.
