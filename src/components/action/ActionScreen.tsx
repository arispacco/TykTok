import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Video } from '../../types';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { CoinBalance } from '../ui/CoinBalance';
import { FlashSaleSlider } from './FlashSaleSlider';
import { GuarantorWall } from './GuarantorWall';

interface ActionScreenProps {
  video: Video;
  coinBalance: number;
  coinsLoading?: boolean;
  onSubmitOffer: (offeredPrice: number) => void;
  isSubmitting?: boolean;
}

function ActionScreenComponent({
  video,
  coinBalance,
  coinsLoading,
  onSubmitOffer,
  isSubmitting,
}: ActionScreenProps) {
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      bounces={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Écran d'Action</Text>
        <CoinBalance balance={coinBalance} isLoading={coinsLoading} />
      </View>

      <GuarantorWall guarantors={video.guarantors} />
      <FlashSaleSlider
        video={video}
        onSubmitOffer={onSubmitOffer}
        isSubmitting={isSubmitting}
      />
    </ScrollView>
  );
}

export const ActionScreen = React.memo(ActionScreenComponent);

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 32,
    paddingBottom: 48,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
    gap: 12,
  },
  title: {
    ...typography.title,
    flex: 1,
  },
});
