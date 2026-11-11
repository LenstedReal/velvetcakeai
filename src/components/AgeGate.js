import React from 'react';
import { BackHandler, Image, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, R } from '../theme';
import { MARK } from '../cast';
import { t } from '../i18n';
import { useSession } from '../session';
import { Button, PinkBadge } from './UI';
import Signature from './Signature';
import LangSwitch from './LangSwitch';

/** 18+ gate, laid out like the old site's "Age Verification Required" card. */
export default function AgeGate() {
  const s = useSession();
  const insets = useSafeAreaInsets();
  const leave = () => {
    if (Platform.OS === 'android') BackHandler.exitApp();
    else Linking.openURL('https://www.google.com').catch(() => {});
  };
  const link = (label, kind) => (
    <Text style={styles.link} onPress={() => router.push(`/legal/${kind}`)}>{label}</Text>
  );
  const parts = t('gate_legal').split(/(\{terms\}|\{privacy\}|\{age\})/);
  const FEATURES = [
    ['chatbubble-ellipses', C.pink4, t('gate_f1')],
    ['image', C.purple4, t('gate_f2')],
    ['mic', C.blue, t('gate_f3')],
  ];
  return (
    <View style={styles.wrap} testID="age-gate">
      <Image source={require('../../assets/backdrop.jpg')} style={styles.backdrop} resizeMode="cover" />
      <View style={styles.dim} />
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.langRow}><LangSwitch /></View>
        <View style={styles.card}>
          <Image source={MARK} style={styles.mark} resizeMode="cover" />
          <Text style={styles.brand}>VELVET CAKE AI</Text>
          <Signature size={26} style={{ marginTop: 2, marginBottom: 14 }} />

          <PinkBadge label={t('free')} extra={t('gate_badge')} />

          <Text style={styles.title}>{t('gate_title')}</Text>
          <Text style={styles.body}>{t('gate_body')}</Text>

          <View style={styles.features}>
            {FEATURES.map(([icon, color, label]) => (
              <View key={label} style={styles.feature}>
                <Ionicons name={icon} size={20} color={color} />
                <Text style={styles.featureText} numberOfLines={2}>{label}</Text>
              </View>
            ))}
          </View>

          <Button testID="age-enter" title={t('gate_enter')} onPress={s.acceptAge} style={{ alignSelf: 'stretch' }} />
          <Pressable onPress={leave} style={styles.leave} testID="age-leave"><Text style={styles.leaveText}>{t('gate_leave')}</Text></Pressable>

          <Text style={styles.legal}>
            {parts.map((p, i) =>
              p === '{terms}' ? <Text key={i}>{link(t('terms'), 'terms')}</Text>
              : p === '{privacy}' ? <Text key={i}>{link(t('privacy'), 'privacy')}</Text>
              : p === '{age}' ? <Text key={i}>{link(t('age_policy'), 'age')}</Text>
              : <Text key={i}>{p}</Text>)}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.deep },
  backdrop: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  dim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(5,5,7,0.55)' },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 18 },
  langRow: { alignItems: 'flex-end', marginBottom: 14 },
  card: { backgroundColor: 'rgba(10,10,12,0.92)', borderRadius: R.xl, borderWidth: 1, borderColor: C.line, padding: 24, alignItems: 'center' },
  mark: { width: 104, height: 104, borderRadius: 24 },
  brand: { color: C.pink3, fontSize: 22, fontWeight: '800', letterSpacing: 2.5, marginTop: 14 },
  title: { color: '#fff', fontSize: 23, fontWeight: '800', textAlign: 'center', marginTop: 18 },
  body: { color: C.t60, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8 },
  features: { flexDirection: 'row', gap: 10, marginTop: 20, marginBottom: 20, alignSelf: 'stretch' },
  feature: { flex: 1, alignItems: 'center', gap: 5, paddingVertical: 12, paddingHorizontal: 4, borderRadius: R.md, backgroundColor: C.surface },
  featureText: { color: C.t60, fontSize: 11.5, textAlign: 'center' },
  leave: { alignItems: 'center', paddingVertical: 14 },
  leaveText: { color: C.t40, fontSize: 14 },
  legal: { color: C.t30, fontSize: 12, lineHeight: 18, textAlign: 'center' },
  link: { color: C.pink4 },
});
