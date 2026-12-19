// NAKSHATRA Theme - Light Blue & Black

const colors = {
  // Primary
  primary: '#00B4D8',
  primaryLight: '#48CAE4',
  primaryDark: '#0077B6',
  primaryGlow: 'rgba(0, 180, 216, 0.3)',
  primaryGlow2: 'rgba(0, 180, 216, 0.1)',

  // Accent
  accent: '#00F5FF',
  accentGlow: 'rgba(0, 245, 255, 0.4)',

  // Background
  background: '#000000',
  backgroundDark: '#050510',
  backgroundCard: '#0A0A1A',
  backgroundCard2: '#0D1117',

  // Surface
  surface: '#0F1923',
  surfaceLight: '#152030',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#90CAF9',
  textMuted: '#546E7A',
  textAccent: '#00F5FF',

  // Status
  success: '#00E676',
  warning: '#FFB300',
  error: '#FF1744',

  // Ring colors
  ring1: '#00F5FF',
  ring2: '#00B4D8',
  ring3: '#0077B6',
  ring4: 'rgba(0, 245, 255, 0.2)',

  // Border
  border: 'rgba(0, 180, 216, 0.3)',
  borderLight: 'rgba(0, 245, 255, 0.5)',
};

const fonts = {
  regular: 'System',
  sizes: {
    xs: 11,
    sm: 13,
    md: 16,
    lg: 20,
    xl: 24,
    xxl: 32,
    title: 42,
  },
};

const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

const borderRadius = {
  sm: 8,
  md: 12,
  lg: 20,
  xl: 32,
  full: 999,
};

module.exports = { colors, fonts, spacing, borderRadius };
