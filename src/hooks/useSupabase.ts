import { useCallback, useEffect, useState } from 'react';
import type { Session, User as SupabaseUser } from '@supabase/supabase-js';

import { getSupabaseClient } from '../lib/supabase';
import { Guarantor, User, Video, Wallet } from '../types';

interface VideoRow {
  id: string;
  seller_id: string;
  video_url: string;
  product_name: string;
  asking_price: number;
}

interface GuarantorRow {
  id: string;
  video_id: string;
  user_id: string;
  trust_score: number;
  profiles: {
    username: string;
    display_name: string;
    avatar_url: string | null;
  } | null;
}

interface WalletRow {
  id: string;
  user_id: string;
  balance: number;
  updated_at: string;
}

function mapProfileToUser(
  userId: string,
  profile: GuarantorRow['profiles'],
): User {
  return {
    id: userId,
    username: profile?.username ?? 'utilisateur',
    displayName: profile?.display_name ?? 'Utilisateur',
    avatarUrl: profile?.avatar_url ?? 'https://i.pravatar.cc/150',
  };
}

export function useSupabase() {
  const supabase = getSupabaseClient();
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) {
      setIsAuthLoading(false);
      return;
    }

    setIsAuthLoading(true);
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setIsAuthLoading(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        setUser(nextSession?.user ?? null);
        setIsAuthLoading(false);
      },
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [supabase]);

  const signInWithPassword = useCallback(
    async (email: string, password: string) => {
      if (!supabase) {
        return { error: new Error('Supabase non configure.') };
      }

      return supabase.auth.signInWithPassword({ email, password });
    },
    [supabase],
  );

  const signUpWithPassword = useCallback(
    async (email: string, password: string) => {
      if (!supabase) {
        return { error: new Error('Supabase non configure.') };
      }

      return supabase.auth.signUp({ email, password });
    },
    [supabase],
  );

  const signOut = useCallback(async () => {
    if (!supabase) {
      return;
    }

    await supabase.auth.signOut();
  }, [supabase]);

  const fetchWalletBalance = useCallback(
    async (userId: string): Promise<Wallet | null> => {
      if (!supabase) {
        return null;
      }

      const { data, error } = await supabase
        .from('wallets')
        .select('id, user_id, balance, updated_at')
        .eq('user_id', userId)
        .single();

      if (error || !data) {
        return null;
      }

      const row = data as WalletRow;
      return {
        id: row.id,
        userId: row.user_id,
        balance: row.balance,
        updatedAt: row.updated_at,
      };
    },
    [supabase],
  );

  const fetchVideoGuarantors = useCallback(
    async (videoId: string): Promise<Guarantor[]> => {
      if (!supabase) {
        return [];
      }

      const { data, error } = await supabase
        .from('guarantors')
        .select(
          'id, video_id, user_id, trust_score, profiles(username, display_name, avatar_url)',
        )
        .eq('video_id', videoId);

      if (error || !data) {
        return [];
      }

      return (data as unknown as GuarantorRow[]).map(row => ({
        id: row.id,
        userId: row.user_id,
        videoId: row.video_id,
        trustScore: row.trust_score,
        user: mapProfileToUser(row.user_id, row.profiles),
      }));
    },
    [supabase],
  );

  const fetchFeedVideos = useCallback(async (): Promise<Video[]> => {
    if (!supabase) {
      return [];
    }

    const { data: videoRows, error: videosError } = await supabase
      .from('videos_public')
      .select('id, seller_id, video_url, product_name, asking_price')
      .eq('status', 'active');

    if (videosError || !videoRows) {
      return [];
    }

    const videos: Video[] = [];

    for (const row of videoRows as VideoRow[]) {
      const { data: sellerProfile } = await supabase
        .from('profiles')
        .select('username, display_name, avatar_url')
        .eq('id', row.seller_id)
        .single();

      const seller = mapProfileToUser(row.seller_id, sellerProfile);
      const guarantors = await fetchVideoGuarantors(row.id);

      videos.push({
        id: row.id,
        sellerId: row.seller_id,
        videoUrl: row.video_url,
        productName: row.product_name,
        askingPrice: row.asking_price,
        seller,
        guarantors,
      });
    }

    return videos;
  }, [supabase, fetchVideoGuarantors]);

  return {
    supabase,
    session,
    user,
    isAuthLoading,
    signInWithPassword,
    signUpWithPassword,
    signOut,
    fetchWalletBalance,
    fetchVideoGuarantors,
    fetchFeedVideos,
  };
}
