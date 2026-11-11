import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { C, F } from '../theme';
import { useSession } from '../session';

export default function LangSwitch() {
  const s = useSession();
  return (
    <View style={styles.wrap} testID="lang-switch">
      {['en', 'tr'].map((l) => (
        <Pressable key={l} testID={`lang-${l}`} onPress={() => s.setLang(l)} style={[styles.opt, s.lang === l && styles.on]}>
          <Text style={[styles.txt, s.lang === l && { color: '#fff' }]}>{l.toUpperCase()}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', backgroundColor: 'rgba(10,10,12,0.6)', borderRadius: 16, padding: 3, borderWidth: 1, borderColor: C.line },
  opt: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 13 },
  on: { backgroundColor: C.accent },
  txt: { color: C.sub, fontWeight: '700', fontSize: 12, fontFamily: F.body },
});
