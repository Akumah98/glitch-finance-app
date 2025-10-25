import { Theme } from './types/theme';

export const theme: Theme = {
  colors: {
    primary: '#00ff00',
    background: '#0a0a0a',
    card: '#111',
    text: '#fff',
    textSecondary: '#888',
    border: '#1e1e1e',
    success: '#00ff00',
    error: '#ff4444',
    warning: '#ffcc00',
    info: '#00a8ff',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    xxl: 24,
  },
};

export const useTheme = (): Theme => {
  return theme;
};

export default theme;
