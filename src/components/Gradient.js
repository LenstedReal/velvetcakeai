import React from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const FILL = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };

/** Dark fade at the bottom of a photo so white text stays readable. */
export function Shade({ from = 0.4, strength = 0.9, style }) {
  return (
    <LinearGradient
      colors={['rgba(10,10,12,0)', `rgba(10,10,12,${strength})`]}
      locations={[from, 1]}
      style={[FILL, styles.noTouch, style]}
    />
  );
}

/** Pink → purple, left to right: the main button colour of the old site. */
export function AccentFill({ style, children }) {
  return (
    <LinearGradient colors={['#EC4899', '#9333EA']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={style}>
      {children}
    </LinearGradient>
  );
}

/** Card background of the old site: deep blue-violet fading into the page. */
export function CardFill({ style, children }) {
  return (
    <LinearGradient colors={['#1A1A2E', '#0A0A0C']} style={style}>
      {children}
    </LinearGradient>
  );
}

/** Soft pink/purple wash used for highlighted panels. */
export function Tint({ style, children, strong }) {
  const a = strong ? 0.22 : 0.12;
  return (
    <LinearGradient colors={[`rgba(236,72,153,${a})`, `rgba(168,85,247,${a})`]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={style}>
      {children}
    </LinearGradient>
  );
}

/** Yellow → orange (NEW badge) and purple → pink (TOP badge). */
export function BadgeFill({ kind = 'new', style, children }) {
  const colors = kind === 'new' ? ['#FACC15', '#F97316'] : kind === 'custom' ? ['#34D399', '#14B8A6'] : ['#A855F7', '#EC4899'];
  return (
    <LinearGradient colors={colors} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={style}>
      {children}
    </LinearGradient>
  );
}

/** Large coloured glow in a corner, like the blurred circles on the old site. */
export function Glow({ color = '236,72,153', side = 'left', style }) {
  const left = side === 'left';
  return (
    <LinearGradient
      colors={[`rgba(${color},0.16)`, `rgba(${color},0)`]}
      start={{ x: left ? 0 : 1, y: 0.2 }} end={{ x: left ? 1 : 0, y: 0.8 }}
      style={[FILL, styles.noTouch, style]}
    />
  );
}

const styles = StyleSheet.create({
  noTouch: { pointerEvents: 'none' },
});
