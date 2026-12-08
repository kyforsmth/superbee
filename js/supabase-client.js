/* SuperBee Supabase client. Publishable key aman untuk frontend; RLS tetap wajib. */
(function () {
  const SUPABASE_URL = 'https://ababldndehmltpzgdwyh.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_T33WjnDV16UH8WEYHc8VdQ_TLHRM06P';
  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    console.error('[SuperBee] Supabase SDK belum dimuat.');
    window.sbSupabase = null;
    return;
  }
  window.sbSupabase = window.sbSupabase || window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }
  );
})();
