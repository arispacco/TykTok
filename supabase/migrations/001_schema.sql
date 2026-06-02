-- TykTok MVP Phase 1 — Schéma principal

-- Wallets
CREATE TABLE IF NOT EXISTS public.wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  balance INTEGER NOT NULL DEFAULT 0 CHECK (balance >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id)
);

-- Transactions
CREATE TYPE public.transaction_type AS ENUM (
  'flash_sale',
  'transfer',
  'purchase',
  'reward'
);

CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_wallet_id UUID NOT NULL REFERENCES public.wallets(id),
  to_wallet_id UUID NOT NULL REFERENCES public.wallets(id),
  amount INTEGER NOT NULL CHECK (amount > 0),
  type public.transaction_type NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Profiles (public user info)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Videos (floor_price jamais exposé au client via vue publique)
CREATE TABLE IF NOT EXISTS public.videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  video_url TEXT NOT NULL,
  product_name TEXT NOT NULL,
  asking_price INTEGER NOT NULL CHECK (asking_price > 0),
  floor_price INTEGER NOT NULL CHECK (floor_price > 0),
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Vue publique sans floor_price
CREATE OR REPLACE VIEW public.videos_public
WITH (security_invoker = true) AS
SELECT
  id,
  seller_id,
  video_url,
  product_name,
  asking_price,
  status,
  created_at
FROM public.videos;

-- Guarantors
CREATE TABLE IF NOT EXISTS public.guarantors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  video_id UUID NOT NULL REFERENCES public.videos(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  trust_score INTEGER NOT NULL CHECK (trust_score >= 0 AND trust_score <= 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (video_id, user_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_wallets_user_id ON public.wallets(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_from ON public.transactions(from_wallet_id);
CREATE INDEX IF NOT EXISTS idx_transactions_to ON public.transactions(to_wallet_id);
CREATE INDEX IF NOT EXISTS idx_guarantors_video_id ON public.guarantors(video_id);

-- RLS
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guarantors ENABLE ROW LEVEL SECURITY;

-- Wallets: lecture/écriture uniquement pour le propriétaire
CREATE POLICY wallets_select_own ON public.wallets
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY wallets_update_own ON public.wallets
  FOR UPDATE USING (auth.uid() = user_id);

-- Transactions: lecture si impliqué
CREATE POLICY transactions_select_involved ON public.transactions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.wallets w
      WHERE w.id = from_wallet_id AND w.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.wallets w
      WHERE w.id = to_wallet_id AND w.user_id = auth.uid()
    )
  );

-- Profiles: lecture publique
CREATE POLICY profiles_select_all ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Videos: pas de SELECT direct sur floor_price pour anon — utiliser la vue
CREATE POLICY videos_no_direct_select ON public.videos
  FOR SELECT USING (false);

-- Guarantors: lecture publique
CREATE POLICY guarantors_select_all ON public.guarantors
  FOR SELECT USING (true);

GRANT SELECT ON public.videos_public TO anon, authenticated;

-- Trigger updated_at wallets
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER wallets_updated_at
  BEFORE UPDATE ON public.wallets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
