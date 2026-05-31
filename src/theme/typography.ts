import { TextStyle } from 'react-native';

import { colors } from './colors';

export const typography = {
  heroNumber: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.text,
  } as TextStyle,
  largeNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
  } as TextStyle,
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  } as TextStyle,
  body: {
    fontSize: 16,
    fontWeight: '400',
    color: colors.text,
  } as TextStyle,
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textMuted,
  } as TextStyle,
  caption: {
    fontSize: 12,
    fontWeight: '400',
    color: colors.textMuted,
  } as TextStyle,
  trustScore: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.secondary,
  } as TextStyle,
} as const;
