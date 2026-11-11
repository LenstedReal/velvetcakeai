import React from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

/** Dark fade at the bottom of photos so white text stays readable. */
export function Shade({ from = 0.35, strength = 0.92, style }) {
  return (
    <LinearGradient
      pointerEvents="none"
      colors={['rgba(10,10,12,0)', `rgba(10,10,12,${strength})`]}
      locations={[from, 1]}
      style={[StyleSheet.absoluteFill, style]}
    />
  );
}

export function AccentFill({ style, children }) {
  return (
    <LinearGradient colors={['#EC4899', '#9333EA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={style}>
      {children}
    </LinearGradient>
  );
}
