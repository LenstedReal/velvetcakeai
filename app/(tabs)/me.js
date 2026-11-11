import React, { useCallback, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { levelInfo, t } from '../../src/i18n';
import { useSession } from '../../src/session';
import { C, PAD, R } from '../../src/theme';
import { CONTACT_EMAIL } from '../../src/legal';
import Grid from '../../src/components/Grid';
import CharacterCard from '../../src/components/CharacterCard';
import LangSwitch from '../../src/components/LangSwitch';
import AdSlot from '../../src/components/AdSlot';
import Signature from '../../src/components/Signature';
import { refillText } from '../../src/components/LimitSheet';
import { Tint } from '../../src/components/Gradient';
import { Bar, Button, Chip, Label, Panel } from '../../src/components/UI';

const KINDS = ['messages', 'images', 'voice', 'characters'];

export default function Me() {
  const insets = useSafeAreaInsets();
  const s = useSession();
  const [mine, setMine] = useState(null);
  const [all, setAll] = useState([]);
  const [tab, setTab] = useState('my');
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false);
  const L = s.limits;
  const xp = (s.user && s.user.xp) || 0;
  const info = levelInfo(xp);
  const level = (s.user && s.user.level) || info.level;

  const load = useCallback(() => {
    api('/characters', { params: { owner: 'me' } }).then(setMine).catch(() => setMine([]));
    api('/characters', { params: { owner: 'official' } }).then(setAll).catch(() => {});
    s.refreshLimits();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const removeChar = async (c) => {
    try { await api(`/characters/${c.id}`, { method: 'DELETE' }); } catch { /* ignore */ }
    setMine((l) => (l || []).filter((x) => x.id !== c.id));
  };

  const del = async () => {
    if (!confirm) { setConfirm(true); return; }
    try { await s.deleteEverything(); setDone(true); setMine([]); s.refreshLimits(); } catch { /* ignore */ }
    setConfirm(false);
  };

  const stats = [
    { key: 'stat_level', icon: 'trophy', color: C.yellow, value: level, hot: true },
    { key: 'stat_xp', icon: 'sparkles', color: C.purple4, value: xp.toLocaleString ? xp.toLocaleString('en-US') : xp },
    { key: 'stat_messages', icon: 'chatbubble-ellipses', color: C.pink4, value: (s.user && s.user.total_messages) || 0 },
    { key: 'stat_ais', icon: 'sparkles', color: C.emerald, value: mine ? mine.length : 0 },
  ];
  const shown = tab === 'my' ? (mine || []) : all;

  return (
    <ScrollView style={styles.fill} contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: PAD, paddingBottom: 40 }}>
      <Text style={styles.title}>{t('me_title')}</Text>
      <Text style={styles.sub}>{t('me_sub')}</Text>
      <Button testID="me-create" title={t('me_create')} icon="add" onPress={() => router.replace('/create')} style={{ marginTop: 16 }} />

      <Grid style={{ marginTop: 18 }} items={stats} cols={2} gap={12} keyOf={(x) => x.key} renderItem={(st) => {
        const inner = (
          <>
            <View style={styles.statHead}>
              <Ionicons name={st.icon} size={18} color={st.color} />
              <Text style={styles.statLabel}>{t(st.key)}</Text>
            </View>
            <Text style={styles.statValue}>{st.value}</Text>
          </>
        );
        return st.hot
          ? <Tint strong style={[styles.stat, { borderColor: 'rgba(236,72,153,0.2)' }]}>{inner}</Tint>
          : <View style={[styles.stat, { backgroundColor: C.surface }]}>{inner}</View>;
      }} />
      <Bar pct={info.pct} height={8} style={{ marginTop: 14 }} />
      {info.next !== null && <Text testID="next-level" style={styles.next}>{t('next_level', { n: info.toNext, l: info.level + 1 })}</Text>}

      <View style={styles.tabs}>
        <Chip testID="tab-my" label={t('my_creations', { n: mine ? mine.length : 0 })} active={tab === 'my'} onPress={() => setTab('my')} />
        <Chip testID="tab-all" label={t('all_companions')} active={tab === 'all'} onPress={() => setTab('all')} />
      </View>

      {tab === 'my' && mine && mine.length === 0 ? (
        <View style={styles.empty}>
          <Tint strong style={styles.emptyIcon}><Ionicons name="sparkles" size={40} color={C.pink4} /></Tint>
          <Text style={styles.emptyTitle}>{t('me_empty_title')}</Text>
          <Text style={styles.emptyBody}>{t('me_empty_body')}</Text>
        </View>
      ) : (
        <Grid items={shown} cols={2} gap={12} renderItem={(c) => <CharacterCard c={c} onDelete={tab === 'my' ? removeChar : undefined} />} />
      )}

      <Pressable onPress={() => router.push('/gallery')} testID="open-gallery" style={({ pressed }) => [styles.rowCard, pressed && { opacity: 0.85 }]}>
        <View style={styles.rowLeft}>
          <Ionicons name="images" size={20} color={C.pink4} />
          <Text style={styles.item}>{t('my_gallery')}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={C.t40} />
      </Pressable>

      <Panel style={{ marginTop: 14 }}>
        <View testID="usage-card">
          <Label>{t('usage')}</Label>
          {KINDS.map((k) => {
            const it = L && L.items && L.items[k];
            const used = it ? it.used : 0;
            const limit = it ? it.limit : 0;
            const pct = limit ? Math.min(1, used / limit) : 0;
            return (
              <View key={k} style={{ marginTop: 14 }}>
                <View style={styles.usageRow}>
                  <Text style={styles.item}>{t(k)}</Text>
                  <Text style={styles.usageNum}>{it ? `${used} / ${limit}` : '–'}</Text>
                </View>
                <Bar pct={pct} height={6} style={{ marginTop: 8 }} />
              </View>
            );
          })}
          <Text style={styles.note}>{t('usage_note', { when: L ? refillText(L.reset_at) : '' })}</Text>
        </View>
      </Panel>

      <View style={[styles.rowCard, { marginTop: 14 }]}>
        <Text style={styles.item}>{t('language')}</Text>
        <LangSwitch />
      </View>

      <Panel style={{ marginTop: 14 }}>
        <Label style={{ marginBottom: 4 }}>{t('legal')}</Label>
        {[['terms', 'terms'], ['privacy', 'privacy'], ['age', 'age_policy']].map(([kind, key]) => (
          <Pressable key={kind} testID={`legal-${kind}`} onPress={() => router.push(`/legal/${kind}`)} style={styles.link}>
            <Text style={styles.item}>{t(key)}</Text>
            <Ionicons name="chevron-forward" size={18} color={C.t40} />
          </Pressable>
        ))}
        <Pressable onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`).catch(() => {})} style={[styles.link, { borderBottomWidth: 0 }]}>
          <Text style={styles.item}>{t('contact')}</Text>
          <Text selectable style={styles.muted} numberOfLines={1}>{CONTACT_EMAIL}</Text>
        </Pressable>
      </Panel>

      <Pressable onPress={del} testID="delete-data" style={styles.danger}>
        <Ionicons name="trash-outline" size={18} color={C.red3} />
        <Text style={styles.dangerText}>{done ? t('deleted') : confirm ? t('delete_confirm') : t('delete_data')}</Text>
      </Pressable>

      <AdSlot style={{ marginTop: 24 }} />
      <Signature made style={{ marginTop: 26 }} />
      <Text style={styles.rights}>{t('footer_rights')}</Text>
      <Text style={styles.rightsNote}>{t('footer_note')}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  title: { color: '#fff', fontSize: 28, fontWeight: '800', lineHeight: 34 },
  sub: { color: C.t60, fontSize: 14.5, marginTop: 6 },
  stat: { borderRadius: R.md, padding: 14, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  statHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statLabel: { color: C.t60, fontSize: 13.5 },
  statValue: { color: '#fff', fontSize: 28, fontWeight: '800', marginTop: 6 },
  next: { color: C.t40, fontSize: 12.5, marginTop: 8 },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 24, marginBottom: 16 },
  empty: { alignItems: 'center', paddingVertical: 34 },
  emptyIcon: { width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  emptyTitle: { color: '#fff', fontSize: 21, fontWeight: '800', marginTop: 18, textAlign: 'center' },
  emptyBody: { color: C.t60, fontSize: 15, textAlign: 'center', marginTop: 8, lineHeight: 22 },
  rowCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.surface, borderRadius: R.lg, borderWidth: 1, borderColor: C.line, padding: 16, marginTop: 22 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  usageRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  usageNum: { color: C.t60, fontSize: 14 },
  note: { color: C.t40, fontSize: 13, lineHeight: 19, marginTop: 16 },
  item: { color: '#fff', fontSize: 15 },
  muted: { color: C.t40, fontSize: 12.5, flexShrink: 1, marginLeft: 10 },
  link: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.lineSoft },
  danger: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, marginTop: 14, borderRadius: R.lg, borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)', backgroundColor: 'rgba(239,68,68,0.08)' },
  dangerText: { color: C.red3, fontSize: 15, flex: 1 },
  rights: { color: C.t40, fontSize: 12.5, textAlign: 'center', marginTop: 14 },
  rightsNote: { color: C.t30, fontSize: 11.5, textAlign: 'center', marginTop: 4 },
});
