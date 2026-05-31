import { useCallback, useState } from 'react';

import { isSupabaseConfigured } from '../config/env';
import { getSupabaseClient } from '../lib/supabase';
import { FlashSaleResult } from '../types';

/** Ratio mock — le vrai floor_price reste côté serveur uniquement */
const MOCK_FLOOR_RATIO = 0.7;

interface UseFlashSaleOptions {
  onSuccess: (result: FlashSaleResult) => void;
  onError: (message: string) => void;
}

export function useFlashSale({ onSuccess, onError }: UseFlashSaleOptions) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const concludeFlashSale = useCallback(
    async (
      videoId: string,
      offeredPrice: number,
      askingPrice: number,
    ): Promise<FlashSaleResult> => {
      setIsSubmitting(true);

      try {
        if (!isSupabaseConfigured()) {
          const mockFloor = Math.round(askingPrice * MOCK_FLOOR_RATIO);
          await new Promise<void>(resolve => setTimeout(resolve, 400));

          if (offeredPrice < mockFloor) {
            const result: FlashSaleResult = {
              success: false,
              reason: 'below_floor',
            };
            onError('Offre inférieure au prix plancher.');
            return result;
          }

          const result: FlashSaleResult = {
            success: true,
            transactionId: `mock-${Date.now()}`,
            amount: offeredPrice,
            sellerId: 'seller-1',
          };
          onSuccess(result);
          return result;
        }

        const supabase = getSupabaseClient();
        if (!supabase) {
          onError('Client Supabase indisponible.');
          return { success: false, reason: 'no_client' };
        }

        const { data, error } = await supabase.rpc('conclude_flash_sale', {
          p_video_id: videoId,
          p_offered_price: offeredPrice,
        });

        if (error) {
          onError(error.message);
          return { success: false, reason: error.message };
        }

        const result = data as FlashSaleResult;

        if (result.success) {
          onSuccess(result);
        } else {
          const message =
            result.reason === 'below_floor'
              ? 'Offre inférieure au prix plancher.'
              : result.reason ?? 'Échec de la vente flash.';
          onError(message);
        }

        return result;
      } finally {
        setIsSubmitting(false);
      }
    },
    [onSuccess, onError],
  );

  return { concludeFlashSale, isSubmitting };
}
