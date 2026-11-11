import { Platform } from 'react-native';

export const C = {
  bg: '#0A0A0C',
  surface: '#15131C',
  surface2: '#1F1B2A',
  line: 'rgba(255,255,255,0.08)',
  text: '#F6F1F3',
  sub: 'rgba(246,241,243,0.62)',
  faint: 'rgba(246,241,243,0.38)',
  accent: '#EC4899',
  accent2: '#9333EA',
  purple: '#C4B5FD',
  free: '#34D399',
  gold: '#E9C48A',
  online: '#3DDC84',
  danger: '#FF6B6B',
};

export const F = {
  display: Platform.select({ web: '"Playfair Display", Georgia, serif', default: undefined }),
  body: Platform.select({ web: 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif', default: undefined }),
};

export const R = { sm: 10, md: 16, lg: 24, xl: 32 };
