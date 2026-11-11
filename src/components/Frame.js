import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { C } from '../theme';

/** On wide screens the app sits in a phone-width column, like a real mobile app. */
export default function Frame({ children }) {
  return (
    <View style={styles.outer}>
      <View style={styles.inner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, backgroundColor: Platform.OS === 'web' ? '#050406' : C.bg, alignItems: 'center' },
  inner: {
    flex: 1, width: '100%', maxWidth: 480, backgroundColor: C.bg, overflow: 'hidden',
    ...(Platform.OS === 'web' ? { borderLeftWidth: 1, borderRightWidth: 1, borderColor: 'rgba(255,255,255,0.04)' } : null),
  },
});
