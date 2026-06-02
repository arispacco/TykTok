-- Bootstrap MVP auth/profile/wallet.
-- Internal privileged code lives outside the exposed public schema.

CREATE SCHEMA IF NOT EXISTS private;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS phone_number TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS kyc_level INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS hero_points INTEGER NOT NULL DEFAULT 0;

ALTER TABLE public.videos
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS views_count BIGINT NOT NULL DEFAULT 0;

CREATE POLICY profiles_insert_own ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY videos_insert_own ON public.videos
  FOR INSERT WITH CHECK (auth.uid() = seller_id);

CREATE POLICY videos_update_own ON public.videos
  FOR UPDATE USING (auth.uid() = seller_id)
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY guarantors_insert_own ON public.guarantors
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_email_prefix TEXT;
BEGIN
  v_email_prefix := split_part(COALESCE(NEW.email, NEW.id::TEXT), '@', 1);

  INSERT INTO public.profiles (
    id,
    username,
    display_name,
    avatar_url,
    phone_number,
    kyc_level,
    hero_points
  )
  VALUES (
    NEW.id,
    lower(regexp_replace(v_email_prefix, '[^a-zA-Z0-9_]+', '_', 'g')) || '_' || substring(NEW.id::TEXT, 1, 8),
    COALESCE(NEW.raw_user_meta_data->>'display_name', v_email_prefix),
    NEW.raw_user_meta_data->>'avatar_url',
    NEW.phone,
    CASE WHEN NEW.phone_confirmed_at IS NULL THEN 0 ELSE 1 END,
    0
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.wallets (user_id, balance)
  VALUES (NEW.id, 0)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION private.handle_new_user();

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.profiles, public.guarantors TO anon, authenticated;
GRANT SELECT ON public.wallets, public.transactions TO authenticated;
GRANT INSERT, UPDATE ON public.profiles TO authenticated;
GRANT INSERT, UPDATE ON public.videos TO authenticated;
GRANT INSERT ON public.guarantors TO authenticated;
