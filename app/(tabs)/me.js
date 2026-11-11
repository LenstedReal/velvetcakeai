import React, { useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { levelInfo, t } from '../../src/i18n';
import { useSession } from '../../src/session';
import { C, F, R } from '../../src/theme';
import { Label, Title } from '../../src/components/UI';
import LangSwitch from '../../src/components/LangSwitch';
import { refillText } from '../../src/components/LimitSheet';
import { CONTACT_EMAIL } from '../../src/legal';

const KINDS = ['messages', 'images', 'voice', 'characters'];

export default function Me() {
  const insets = useSafeAreaInsets();
  const s = useSession();
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false);
  const L = s.limits;

  const del = async () => {
    if (!confirm) { setConfirm(true); return; }
    try { await s.deleteEverything(); setDone(true); s.refreshLimits(); } catch { /* ignore */ }
    setConfirm(false);
  };

  return (
    <ScrollView style={styles.fill} contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 20, paddingBottom: 40 }}>
      <View style={styles.logoCard}>
        <Image source={require('../../assets/wordmark.jpg')} style={styles.wordmark} resizeMode="contain" />
      </View>
      <Title style={{ marginTop: 18 }}>{t('me_title')}</Title>
      <Text style={styles.sub}>{t('version')}</Text>

      {(() => {
        const info = levelInfo(s.user && s.user.xp);
        return (
          <View style={styles.card} testID="level-card">
            <View style={styles.usageRow}>
              <Text style={styles.levelBig}>{t('level', { n: (s.user && s.user.level) || info.level })}</Text>
              <Text style={styles.usageNum}>{t('xp', { n: (s.user && s.user.xp) || 0 })}</Text>
            </View>
            <View style={styles.track}><View style={[styles.fillBar, { width: `${info.pct * 100}%`, backgroundColor: C.gold }]} /></View>
            {info.next !== null && <Text style={styles.note}>{t('next_level', { n: info.toNext, l: info.level + 1 })}</Text>}
          </View>
        );
      })()}

      <Pressable onPress={() => router.push('/gallery')} style={[styles.card, styles.between]} testID="open-gallery">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Ionicons name="images" size={20} color={C.accent} />
          <Text style={styles.item}>{t('my_gallery')}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={C.faint} />
      </Pressable>

      <View style={styles.card} testID="usage-card">
        <Label>{t('usage')}</Label>
        {KINDS.map((k) => {
          const it = L && L.items && L.items[k];
          const used = it ? it.used : 0;
          const limit = it ? it.limit : 0;
          const pct = limit ? Math.min(1, used / limit) : 0;
          return (
            <View key={k} style={{ marginTop: 14 }}>
              <View style={styles.usageRow}>
                <Text style={styles.usageName}>{t(k)}</Text>
                <Text style={styles.usageNum}>{it ? `${used} / ${limit}` : '–'}</Text>
              </View>
              <View style={styles.track}><View style={[styles.fillBar, { width: `${pct * 100}%`, backgroundColor: pct >= 1 ? C.gold : C.accent }]} /></View>
            </View>
          );
        })}
        <Text style={styles.note}>{t('usage_note', { when: L ? refillText(L.reset_at) : '' })}</Text>
      </View>

      <View style={[styles.card, styles.between]}>
        <Text style={styles.item}>{t('language')}</Text>
        <LangSwitch />
      </View>

      <View style={styles.card}>
        <Label style={{ marginBottom: 4 }}>{t('legal')}</Label>
        {[['terms', 'terms'], ['privacy', 'privacy'], ['age', 'age_policy']].map(([kind, key]) => (
          <Pressable key={kind} onPress={() => router.push(`/legal/${kind}`)} style={styles.link}>
            <Text style={styles.item}>{t(key)}</Text>
            <Ionicons name="chevron-forward" size={18} color={C.faint} />
          </Pressable>
        ))}
        <Pressable onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)} style={styles.link}>
          <Text style={styles.item}>{t('contact')}</Text>
          <Text style={styles.muted}>{CONTACT_EMAIL}</Text>
        </Pressable>
      </View>

      <Pressable onPress={del} style={[styles.card, styles.danger]} testID="delete-data">
        <Ionicons name="trash-outline" size={18} color={C.danger} />
        <Text style={styles.dangerText}>{done ? t('deleted') : confirm ? t('delete_confirm') : t('delete_data')}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  logoCard: { backgroundColor: '#000', borderRadius: R.lg, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center' },
  wordmark: { width: '100%', aspectRatio: 1391 / 367 },
  sub: { color: C.faint, fontSize: 13, marginTop: 4, fontFamily: F.body },
  card: { backgroundColor: C.surface, borderRadius: R.lg, padding: 18, marginTop: 16, borderWidth: 1, borderColor: C.line },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  usageRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  levelBig: { color: C.gold, fontSize: 22, fontWeight: '700', fontFamily: F.display },
  usageName: { color: C.text, fontSize: 15, fontFamily: F.body },
  usageNum: { color: C.sub, fontSize: 14, fontFamily: F.body },
  track: { height: 6, borderRadius: 3, backgroundColor: C.surface2, marginTop: 8, overflow: 'hidden' },
  fillBar: { height: 6, borderRadius: 3 },
  note: { color: C.faint, fontSize: 13, lineHeight: 19, marginTop: 16, fontFamily: F.body },
  item: { color: C.text, fontSize: 15, fontFamily: F.body },
  muted: { color: C.faint, fontSize: 13, fontFamily: F.body },
  link: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line },
  danger: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dangerText: { color: C.danger, fontSize: 15, flex: 1, fontFamily: F.body },
});
