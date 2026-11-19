export const colors = {
  primary: '#0B4EA2',
  primaryDark: '#083A78',
  primarySoft: '#E7EFFA',
  accent: '#FFC400',
  background: '#F4F6FA',
  surface: '#FFFFFF',
  border: '#DCE3ED',
  text: '#0F172A',
  textMuted: '#5B6B82',
  success: '#0E7A57',
  successSoft: '#E3F5EE',
  danger: '#B42318',
  dangerSoft: '#FDECEA',
  warningSoft: '#FFF6DA',
  warningText: '#7A5300',
  disabled: '#B7C2D0',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
} as const;

export const font = {
  title: 28,
  heading: 20,
  body: 16,
  small: 14,
  tiny: 12,
} as const;

export const shadow = {
  shadowColor: '#0B1B33',
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;
