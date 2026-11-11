import { Platform } from 'react-native';

export const C = {
  bg: '#0B090D',
  surface: '#15121A',
  surface2: '#1E1A24',
  line: 'rgba(255,255,255,0.08)',
  text: '#F6F1F3',
  sub: 'rgba(246,241,243,0.62)',
  faint: 'rgba(246,241,243,0.38)',
  accent: '#E5466E',
  accent2: '#B8325A',
  gold: '#E9C48A',
  online: '#3DDC84',
  danger: '#FF6B6B',
};

export const F = {
  display: Platform.select({ web: '"Playfair Display", Georgia, serif', default: undefined }),
  body: Platform.select({ web: 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif', default: undefined }),
};

export const R = { sm: 10, md: 16, lg: 24, xl: 32 };
