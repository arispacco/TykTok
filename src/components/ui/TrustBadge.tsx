import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

const TRUST_THRESHOLD = 80;

interface TrustBadgeProps {
  score: number;
}

function TrustBadgeComponent({ score }: TrustBadgeProps) {
  if (score < TRUST_THRESHOLD) {
    return null;
  }

  return (
    <View style={styles.badge}>
      <Text style={styles.text}>Confiance</Text>
    </View>
  );
}

export const TrustBadge = React.memo(TrustBadgeComponent);

const styles = StyleSheet.create({
  badge: {
    backgroundColor: colors.secondary,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 8,
  },
  text: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '700',
  },
});
