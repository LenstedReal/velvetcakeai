import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../theme';
import { SCRIPT, useScriptFont } from '../fonts';
import { t } from '../i18n';

/**
 * The classic signature: "by LenstedReal" in an elegant handwriting font.
 * made=true adds the small "Made with ♥" in front, as on the old site.
 */
export default function Signature({ size = 22, color = C.pink4, made, center = true, style }) {
  const script = useScriptFont();
  return (
    <View style={[styles.row, center && { justifyContent: 'center' }, style]}>
      {made && (
        <>
          <Text style={styles.made}>{t('made_with')}</Text>
          <Ionicons name="heart" size={11} color="#F87171" />
        </>
      )}
      <Text
        numberOfLines={1}
        style={script
          ? { fontFamily: SCRIPT, fontSize: size, lineHeight: Math.round(size * 1.45), color, paddingHorizontal: 4, flexShrink: 0 }
          : { fontStyle: 'italic', fontWeight: '600', fontSize: Math.round(size * 0.68), color, letterSpacing: 0.3, flexShrink: 0 }}
      >
        by LenstedReal
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  made: { color: C.t30, fontSize: 12 },
});
