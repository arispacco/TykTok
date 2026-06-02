import React, { useCallback, useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { TwoDimensionalFeed } from '../components/feed/TwoDimensionalFeed';
import { MOCK_FEED_VIDEOS } from '../data/mockFeed';
import { useWallet } from '../context/WalletContext';
import { useFlashSale } from '../hooks/useFlashSale';
import { isSupabaseConfigured } from '../config/env';
import { useSupabase } from '../hooks/useSupabase';
import { Video } from '../types';
import { colors } from '../theme/colors';

export function FeedScreen() {
  const { balance, isLoading, refreshBalance, deductCoins } = useWallet();
  const { fetchFeedVideos, user } = useSupabase();
  const [remoteVideos, setRemoteVideos] = useState<Video[] | null>(null);

  React.useEffect(() => {
    if (!isSupabaseConfigured() || !user) {
      return;
    }
    fetchFeedVideos().then(videos => {
      if (videos.length > 0) {
        setRemoteVideos(videos);
      }
    });
  }, [fetchFeedVideos, user]);

  const videos = useMemo(
    () => remoteVideos ?? MOCK_FEED_VIDEOS,
    [remoteVideos],
  );

  const handleFlashSuccess = useCallback(async () => {
    if (isSupabaseConfigured()) {
      await refreshBalance();
    }
  }, [refreshBalance]);

  const handleFlashError = useCallback((message: string) => {
    Alert.alert('Marché Flash', message);
  }, []);

  const { concludeFlashSale, isSubmitting } = useFlashSale({
    onSuccess: result => {
      if (!isSupabaseConfigured() && result.amount) {
        deductCoins(result.amount);
      }
      handleFlashSuccess();
      Alert.alert(
        'Marché Flash',
        result.success ? 'Offre acceptée ! Transaction réussie.' : 'Échec.',
      );
    },
    onError: handleFlashError,
  });

  const handleSubmitOffer = useCallback(
    (videoId: string, offeredPrice: number) => {
      const video = videos.find(v => v.id === videoId);
      if (!video) {
        return;
      }

      if (balance < offeredPrice) {
        Alert.alert('Marché Flash', 'Solde Coins insuffisant.');
        return;
      }

      concludeFlashSale(videoId, offeredPrice, video.askingPrice);
    },
    [videos, balance, concludeFlashSale],
  );

  return (
    <View style={styles.container}>
      <TwoDimensionalFeed
        videos={videos}
        coinBalance={balance}
        coinsLoading={isLoading}
        onSubmitOffer={handleSubmitOffer}
        isSubmitting={isSubmitting}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.videoBg,
  },
});
