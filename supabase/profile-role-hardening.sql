-- Apply this script to the existing UTECH Supabase project before deploying
-- profile editing changes. It intentionally grants updates only on safe,
-- user-editable profile fields; role remains controlled by a trusted operator.

begin;

revoke update on table public.profiles from public, anon, authenticated;
grant update (full_name, avatar_url) on table public.profiles to authenticated;

commit;
