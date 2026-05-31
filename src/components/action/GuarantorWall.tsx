import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Guarantor } from '../../types';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { TrustBadge } from '../ui/TrustBadge';

interface GuarantorWallProps {
  guarantors: Guarantor[];
}

function GuarantorWallComponent({ guarantors }: GuarantorWallProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Mur des Répondants</Text>
      {guarantors.map((guarantor, index) => (
        <View
          key={guarantor.id}
          style={[
            styles.row,
            index < guarantors.length - 1 && styles.rowBorder,
          ]}>
          <Image
            source={{ uri: guarantor.user.avatarUrl }}
            style={styles.avatar}
          />
          <View style={styles.info}>
            <Text style={styles.name}>{guarantor.user.displayName}</Text>
            <View style={styles.scoreRow}>
              <Text style={styles.score}>{guarantor.trustScore}</Text>
              <Text style={styles.scoreLabel}> confiance</Text>
              <TrustBadge score={guarantor.trustScore} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

export const GuarantorWall = React.memo(GuarantorWallComponent);

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  sectionTitle: {
    ...typography.title,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  name: {
    ...typography.body,
    fontWeight: '600',
    marginBottom: 4,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  score: {
    ...typography.trustScore,
  },
  scoreLabel: {
    ...typography.label,
    color: colors.secondary,
  },
});
