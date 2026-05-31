import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { shadows } from '../../theme/shadows';

interface CoinBalanceProps {
  balance: number;
  isLoading?: boolean;
}

function formatCoins(amount: number): string {
  return amount.toLocaleString('fr-FR');
}

function CoinBalanceComponent({ balance, isLoading }: CoinBalanceProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Solde Coins</Text>
      <Text style={styles.amount}>
        {isLoading ? '—' : formatCoins(balance)}
      </Text>
    </View>
  );
}

export const CoinBalance = React.memo(CoinBalanceComponent);

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.inputBg,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.subtle,
  },
  label: {
    ...typography.caption,
    marginBottom: 4,
  },
  amount: {
    ...typography.largeNumber,
    color: colors.primary,
  },
});
