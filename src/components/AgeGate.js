import React from 'react';
import { Image, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { C, F } from '../theme';
import { t } from '../i18n';
import { useSession } from '../session';
import { Button } from './UI';
import { Shade } from './Gradient';
import LangSwitch from './LangSwitch';

export default function AgeGate() {
  const s = useSession();
  const leave = () => (Platform.OS === 'web' ? window.location.replace('https://www.google.com') : Linking.openURL('https://www.google.com'));
  const link = (label, kind) => (
    <Text style={styles.link} onPress={() => router.push(`/legal/${kind}`)}>{label}</Text>
  );
  const parts = t('gate_legal').split(/(\{terms\}|\{privacy\}|\{age\})/);
  return (
    <View style={styles.wrap} testID="age-gate">
      <View style={styles.hero}>
        <Image source={require('../../assets/mark.jpg')} style={styles.mark} resizeMode="contain" />
        <Shade from={0.55} strength={1} />
      </View>
      <View style={styles.top}><LangSwitch /></View>
      <View style={styles.bottom}>
        <Text style={styles.badge}>18+</Text>
        <Text style={styles.title}>{t('gate_title')}</Text>
        <Text style={styles.body}>{t('gate_body')}</Text>
        <Button testID="age-enter" title={t('gate_enter')} onPress={s.acceptAge} style={{ marginTop: 22 }} />
        <Pressable onPress={leave} style={styles.leave}><Text style={styles.leaveText}>{t('gate_leave')}</Text></Pressable>
        <Text style={styles.legal}>
          {parts.map((p, i) =>
            p === '{terms}' ? <Text key={i}>{link(t('terms'), 'terms')}</Text>
            : p === '{privacy}' ? <Text key={i}>{link(t('privacy'), 'privacy')}</Text>
            : p === '{age}' ? <Text key={i}>{link(t('age_policy'), 'age')}</Text>
            : <Text key={i}>{p}</Text>)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.bg, justifyContent: 'flex-end' },
  hero: { position: 'absolute', top: 0, left: 0, right: 0, aspectRatio: 1 },
  mark: { width: '100%', height: '100%' },
  top: { position: 'absolute', top: 18, right: 18 },
  bottom: { padding: 26, paddingBottom: 34 },
  badge: { alignSelf: 'flex-start', color: C.gold, borderColor: C.gold, borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, fontWeight: '800', fontSize: 12, marginBottom: 14, overflow: 'hidden' },
  title: { color: C.text, fontSize: 38, fontFamily: F.display, fontWeight: '700' },
  body: { color: C.sub, fontSize: 16, lineHeight: 24, marginTop: 10, fontFamily: F.body },
  leave: { alignItems: 'center', paddingVertical: 14 },
  leaveText: { color: C.faint, fontSize: 14, fontFamily: F.body },
  legal: { color: C.faint, fontSize: 12, lineHeight: 18, textAlign: 'center', fontFamily: F.body },
  link: { color: '#F7A9BE', textDecorationLine: 'underline' },
});
