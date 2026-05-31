-- TykTok MVP Phase 1 — RPC sécurisées

-- Transfert atomique de Coins entre acheteur et vendeur
CREATE OR REPLACE FUNCTION public.transfer_coins(
  p_buyer_id UUID,
  p_seller_id UUID,
  p_amount INTEGER,
  p_type public.transaction_type,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_buyer_wallet public.wallets%ROWTYPE;
  v_seller_wallet public.wallets%ROWTYPE;
  v_transaction_id UUID;
BEGIN
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'amount_must_be_positive';
  END IF;

  IF auth.uid() IS NULL OR auth.uid() <> p_buyer_id THEN
    RAISE EXCEPTION 'unauthorized_buyer';
  END IF;

  SELECT * INTO v_buyer_wallet
  FROM public.wallets
  WHERE user_id = p_buyer_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'buyer_wallet_not_found';
  END IF;

  SELECT * INTO v_seller_wallet
  FROM public.wallets
  WHERE user_id = p_seller_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'seller_wallet_not_found';
  END IF;

  IF v_buyer_wallet.balance < p_amount THEN
    RAISE EXCEPTION 'insufficient_balance';
  END IF;

  UPDATE public.wallets
  SET balance = balance - p_amount
  WHERE id = v_buyer_wallet.id;

  UPDATE public.wallets
  SET balance = balance + p_amount
  WHERE id = v_seller_wallet.id;

  INSERT INTO public.transactions (
    from_wallet_id,
    to_wallet_id,
    amount,
    type,
    metadata
  )
  VALUES (
    v_buyer_wallet.id,
    v_seller_wallet.id,
    p_amount,
    p_type,
    p_metadata
  )
  RETURNING id INTO v_transaction_id;

  RETURN v_transaction_id;
END;
$$;

-- Conclusion vente flash : floor_price comparé côté serveur uniquement
CREATE OR REPLACE FUNCTION public.conclude_flash_sale(
  p_video_id UUID,
  p_offered_price INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_video public.videos%ROWTYPE;
  v_buyer_id UUID;
  v_coin_amount INTEGER;
  v_transaction_id UUID;
BEGIN
  v_buyer_id := auth.uid();

  IF v_buyer_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'reason', 'not_authenticated');
  END IF;

  SELECT * INTO v_video
  FROM public.videos
  WHERE id = p_video_id AND status = 'active'
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'reason', 'video_not_found');
  END IF;

  IF p_offered_price < v_video.floor_price THEN
    RETURN jsonb_build_object('success', false, 'reason', 'below_floor');
  END IF;

  -- Montant en Coins = prix offert (arrondi entier)
  v_coin_amount := p_offered_price;

  v_transaction_id := public.transfer_coins(
    v_buyer_id,
    v_video.seller_id,
    v_coin_amount,
    'flash_sale'::public.transaction_type,
    jsonb_build_object(
      'video_id', p_video_id,
      'offered_price', p_offered_price
    )
  );

  UPDATE public.videos
  SET status = 'sold'
  WHERE id = p_video_id;

  RETURN jsonb_build_object(
    'success', true,
    'transaction_id', v_transaction_id,
    'amount', v_coin_amount,
    'seller_id', v_video.seller_id
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object(
      'success', false,
      'reason', SQLERRM
    );
END;
$$;

-- Accorder exécution aux utilisateurs authentifiés
GRANT EXECUTE ON FUNCTION public.transfer_coins TO authenticated;
GRANT EXECUTE ON FUNCTION public.conclude_flash_sale TO authenticated;
