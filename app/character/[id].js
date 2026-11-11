import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { levelInfo, t, tv, pick } from '../../src/i18n';
import { useSession } from '../../src/session';
import { C, PAD, R } from '../../src/theme';
import Photo from '../../src/components/Photo';
import Grid from '../../src/components/Grid';
import Signature from '../../src/components/Signature';
import { BadgeFill, Shade } from '../../src/components/Gradient';
import { Bar, Button, IconButton, Label, LiveBadge, Panel, Tag } from '../../src/components/UI';

export default function CharacterScreen() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const s = useSession();
  const [c, setC] = useState(null);
  const [missing, setMissing] = useState(false);
  const [shot, setShot] = useState(0);

  useEffect(() => {
    setShot(0);
    api(`/characters/${id}`).then(setC).catch(() => setMissing(true));
  }, [id]);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (missing) {
    return (
      <View style={[styles.fill, styles.center]}>
        <Text style={styles.body}>{t('not_found')}</Text>
        <Button title={t('back')} onPress={back} variant="outline" style={{ marginTop: 16, width: 200 }} />
      </View>
    );
  }
  if (!c) return <View style={styles.fill} />;

  const shots = (c.gallery && c.gallery.length ? c.gallery : [c.image]).filter(Boolean);
  const cover = shots[Math.min(shot, shots.length - 1)] || c.image;
  const xp = (s.user && s.user.xp) || 0;
  const info = levelInfo(xp);
  const level = (s.user && s.user.level) || info.level;
  const facts = [
    { key: 'info_age', icon: 'calendar', color: C.pink4, value: String(c.age || '') },
    { key: 'info_city', icon: 'location', color: C.purple4, value: c.city || '—' },
    { key: 'info_voice', icon: 'mic', color: C.green4, value: tv(c.voice_style || '') || '—' },
  ];
  const actions = [
    { icon: 'camera', label: t('feat_photo'), go: () => router.push({ pathname: `/chat/${c.id}`, params: { ask: 'photo' } }) },
    { icon: 'flame', label: t('feat_scene'), go: () => router.replace({ pathname: '/live', params: c.owner_id ? {} : { who: c.id } }) },
    { icon: 'mic', label: t('feat_voice'), go: () => router.push(`/chat/${c.id}`) },
    { icon: 'heart', label: t('tile_roleplay'), go: () => router.push('/roleplay') },
  ];

  return (
    <View style={styles.fill}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}>
        {/* cover */}
        <View style={styles.cover}>
          <Photo uri={cover} fallback={c.fallback_image || c.image} variant="w" style={styles.coverImg} />
          <Shade from={0.3} strength={1} />
          <View style={[styles.topRow, { top: insets.top + 10 }]}>
            <IconButton icon="chevron-back" onPress={back} testID="back" />
            <View style={styles.badges}>
              {c.is_new && !c.owner_id && (
                <BadgeFill kind="new" style={styles.badge}>
                  <Ionicons name="sparkles" size={11} color="#fff" />
                  <Text style={styles.badgeText}>{t('badge_new')}</Text>
                </BadgeFill>
              )}
              {c.has_live && !c.owner_id && <LiveBadge label={t('badge_live')} />}
            </View>
          </View>
          <View style={styles.identity}>
            <View style={styles.avatarRing}>
              <Photo uri={c.image} fallback={c.fallback_image} variant="s" radius={30} style={styles.avatar} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.nameRow}>
                <Text style={styles.name} numberOfLines={1}>{c.name}</Text>
                <Text style={styles.age}>{c.age}</Text>
              </View>
              <View style={styles.statusRow}>
                <View style={styles.statusDot} />
                <Text style={styles.status}>{t('online_now')}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.content}>
          {shots.length > 1 && (
            <View style={styles.thumbs}>
              {shots.map((u, i) => (
                <Pressable key={u} testID="thumb" onPress={() => setShot(i)} style={[styles.thumb, i === shot && styles.thumbOn]}>
                  <Photo uri={u} variant="s" radius={8} style={styles.thumbImg} />
                </Pressable>
              ))}
            </View>
          )}

          {/* your level */}
          <Panel>
            <View style={styles.levelRow}>
              <View style={styles.levelLeft}>
                <Ionicons name="trophy" size={18} color={C.yellow} />
                <Text style={styles.levelText}>{t('level_n', { n: level })}</Text>
              </View>
              <Text style={styles.levelXp}>{t('xp', { n: xp })}</Text>
            </View>
            <Bar pct={info.pct} height={8} style={{ marginTop: 10 }} />
            <Text style={styles.levelNote}>{t('profile_note')}</Text>
          </Panel>

          {!!pick(c, 'occupation') && <Text style={styles.occupation}>{pick(c, 'occupation')}</Text>}
          {!!pick(c, 'tagline') && <Text style={styles.quote}>“{pick(c, 'tagline')}”</Text>}
          <Text style={styles.body}>{pick(c, 'backstory') || pick(c, 'description')}</Text>

          {!!(c.personality || []).length && (
            <>
              <Label style={styles.h}>{t('personality')}</Label>
              <View style={styles.tags}>{c.personality.map((p) => <Tag key={p} label={tv(p)} />)}</View>
            </>
          )}
          {!!(c.interests || []).length && (
            <>
              <Label style={styles.h}>{t('interests')}</Label>
              <View style={styles.tags}>{c.interests.map((p) => <Tag key={p} tone="purple" label={tv(p)} />)}</View>
            </>
          )}

          <Grid style={{ marginTop: 22 }} items={facts} cols={3} gap={8} keyOf={(f) => f.key} renderItem={(f) => (
            <View style={styles.fact}>
              <Ionicons name={f.icon} size={19} color={f.color} />
              <Text style={styles.factValue} numberOfLines={1}>{f.value}</Text>
              <Text style={styles.factLabel}>{t(f.key)}</Text>
            </View>
          )} />

          <Button testID="start-chat" title={t('start_chat_free')} icon="chatbubble-ellipses" onPress={() => router.push(`/chat/${c.id}`)} style={{ marginTop: 22 }} />
          <Grid style={{ marginTop: 10 }} items={actions} cols={4} gap={8} keyOf={(a) => a.icon} renderItem={(a) => (
            <Pressable testID={`act-${a.icon}`} onPress={a.go} accessibilityLabel={a.label}
              style={({ pressed }) => [styles.action, pressed && { backgroundColor: 'rgba(236,72,153,0.2)' }]}>
              <Ionicons name={a.icon} size={20} color="#fff" />
            </Pressable>
          )} />

          <View style={styles.features}>
            <View style={styles.feature}><Ionicons name="sparkles" size={12} color={C.pink4} /><Text style={styles.featureText}>{t('feat_chat')}</Text></View>
            <View style={styles.feature}><Ionicons name="camera" size={12} color={C.purple4} /><Text style={styles.featureText}>{t('feat_photo')}</Text></View>
            <View style={styles.feature}><Ionicons name="flame" size={12} color={C.blue} /><Text style={styles.featureText}>{t('feat_scene')}</Text></View>
            <View style={styles.feature}><Ionicons name="mic" size={12} color={C.green4} /><Text style={styles.featureText}>{t('feat_voice')}</Text></View>
          </View>
          <Signature made style={{ marginTop: 14 }} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  center: { alignItems: 'center', justifyContent: 'center', padding: 30 },
  cover: { height: 340, backgroundColor: C.card },
  coverImg: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  topRow: { position: 'absolute', left: 14, right: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badges: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  identity: { position: 'absolute', left: PAD, right: PAD, bottom: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarRing: { width: 68, height: 68, borderRadius: 34, borderWidth: 2, borderColor: C.pink, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },
  avatar: { width: 60, height: 60 },
  nameRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  name: { color: '#fff', fontSize: 26, fontWeight: '800', flexShrink: 1 },
  age: { color: C.t60, fontSize: 18 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 3 },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.green },
  status: { color: C.green4, fontSize: 13.5 },
  content: { paddingHorizontal: PAD, paddingTop: 16 },
  thumbs: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  thumb: { borderRadius: 10, borderWidth: 2, borderColor: 'transparent' },
  thumbOn: { borderColor: C.pink },
  thumbImg: { width: 52, height: 52 },
  levelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  levelLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  levelText: { color: '#fff', fontSize: 15.5, fontWeight: '700' },
  levelXp: { color: C.t50, fontSize: 13.5 },
  levelNote: { color: C.t40, fontSize: 12, marginTop: 10 },
  occupation: { color: C.pink3, fontSize: 14, fontWeight: '600', marginTop: 20 },
  quote: { color: '#fff', fontSize: 18, fontStyle: 'italic', lineHeight: 26, marginTop: 8 },
  body: { color: C.t70, fontSize: 15.5, lineHeight: 24, marginTop: 12 },
  h: { marginTop: 22, marginBottom: 10 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  fact: { alignItems: 'center', paddingVertical: 12, paddingHorizontal: 6, borderRadius: R.md, backgroundColor: C.surface, gap: 3 },
  factValue: { color: '#fff', fontSize: 14.5, fontWeight: '700', maxWidth: '100%' },
  factLabel: { color: C.t40, fontSize: 11.5 },
  action: { height: 48, borderRadius: R.md, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  features: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16, marginTop: 22, paddingTop: 14, borderTopWidth: 1, borderTopColor: C.line },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  featureText: { color: C.t40, fontSize: 12 },
});
