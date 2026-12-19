-- Fungsi event trigger bawaan opsi "Enable RLS automatically": tidak perlu bisa dipanggil lewat API.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
