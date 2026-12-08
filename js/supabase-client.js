/*
 * SuperBee - Supabase browser client
 * Publishable key memang dirancang untuk digunakan di frontend.
 * Keamanan data tetap wajib ditegakkan dengan RLS di Supabase.
 * JANGAN pernah memasukkan service_role/secret key ke file ini.
 */
(function () {
  const SUPABASE_URL = 'https://ababldndehmltpzgdwyh.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_T33WjnDV16UH8WEYHc8VdQ_TLHRM06P';

  function init() {
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      console.error('[SuperBee] Supabase SDK belum berhasil dimuat.');
      return;
    }
    if (window.sbSupabase) return;
    window.sbSupabase = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      }
    );
    console.info('[SuperBee] Supabase client siap.');
  }

  if (window.supabase) init();
  else {
    const sdk = document.createElement('script');
    sdk.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
    sdk.onload = init;
    sdk.onerror = () => console.error('[SuperBee] Gagal memuat Supabase SDK.');
    document.head.appendChild(sdk);
  }
})();
