import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { isSupabaseConfigured } from '../config/env';
import { MOCK_INITIAL_COIN_BALANCE } from '../data/mockFeed';
import { getSupabaseClient } from '../lib/supabase';
import { TransferCoinsResult, TransactionType } from '../types';

interface WalletContextValue {
  balance: number;
  isLoading: boolean;
  error: string | null;
  refreshBalance: () => Promise<void>;
  transferCoins: (
    toUserId: string,
    amount: number,
    type?: TransactionType,
    metadata?: Record<string, unknown>,
  ) => Promise<string | null>;
  deductCoins: (amount: number) => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

interface WalletProviderProps {
  children: React.ReactNode;
  userId?: string;
}

export function WalletProvider({
  children,
  userId,
}: WalletProviderProps) {
  const [balance, setBalance] = useState(MOCK_INITIAL_COIN_BALANCE);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shouldUseRemoteWallet = isSupabaseConfigured() && Boolean(userId);

  const refreshBalance = useCallback(async () => {
    if (!shouldUseRemoteWallet || !userId) {
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('wallets')
        .select('balance')
        .eq('user_id', userId)
        .single();

      if (fetchError) {
        setError(fetchError.message);
        return;
      }

      if (data && typeof data.balance === 'number') {
        setBalance(data.balance);
      }
    } finally {
      setIsLoading(false);
    }
  }, [shouldUseRemoteWallet, userId]);

  useEffect(() => {
    refreshBalance();
  }, [refreshBalance]);

  const transferCoins = useCallback(
    async (
      toUserId: string,
      amount: number,
      type: TransactionType = 'transfer',
      metadata: Record<string, unknown> = {},
    ): Promise<string | null> => {
      if (!shouldUseRemoteWallet || !userId) {
        if (balance < amount) {
          setError('Solde insuffisant.');
          return null;
        }
        setBalance(prev => prev - amount);
        return `mock-tx-${Date.now()}`;
      }

      const supabase = getSupabaseClient();
      if (!supabase) {
        setError('Client Supabase indisponible.');
        return null;
      }

      setIsLoading(true);
      setError(null);

      try {
        const { data, error: rpcError } = await supabase.rpc(
          'transfer_coins',
          {
            p_buyer_id: userId,
            p_seller_id: toUserId,
            p_amount: amount,
            p_type: type,
            p_metadata: metadata,
          },
        );

        if (rpcError) {
          setError(rpcError.message);
          return null;
        }

        const result = data as TransferCoinsResult;
        await refreshBalance();
        return result.transaction_id;
      } finally {
        setIsLoading(false);
      }
    },
    [balance, refreshBalance, shouldUseRemoteWallet, userId],
  );

  const deductCoins = useCallback((amount: number) => {
    setBalance(prev => Math.max(0, prev - amount));
  }, []);

  const value = useMemo(
    () => ({
      balance,
      isLoading,
      error,
      refreshBalance,
      transferCoins,
      deductCoins,
    }),
    [balance, isLoading, error, refreshBalance, transferCoins, deductCoins],
  );

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
}

export function useWallet(): WalletContextValue {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet doit être utilisé dans WalletProvider');
  }
  return context;
}
