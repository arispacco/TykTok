export const colors = {
  background: '#F4EFE6',
  primary: '#B95C30',
  secondary: '#5C6B46',
  text: '#2D2825',
  textMuted: 'rgba(45, 40, 37, 0.7)',
  border: '#E3D8C8',
  inputBg: '#FFFFFF',
  videoBg: '#2D2825',
  white: '#FFFFFF',
} as const;

export type ColorKey = keyof typeof colors;
