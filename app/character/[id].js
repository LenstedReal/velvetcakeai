import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { t, tv, pick } from '../../src/i18n';
import { C, F, R } from '../../src/theme';
import Photo from '../../src/components/Photo';
import { Shade } from '../../src/components/Gradient';
import { Button, Dot, IconButton, Label, Tag } from '../../src/components/UI';

export default function CharacterScreen() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const [c, setC] = useState(null);
  const [missing, setMissing] = useState(false);
  const [w, setW] = useState(0);
  const [page, setPage] = useState(0);

  useEffect(() => {
    api(`/characters/${id}`).then(setC).catch(() => setMissing(true));
  }, [id]);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (missing) {
    return (
      <View style={[styles.fill, styles.center]}>
        <Text style={styles.body}>{t('not_found')}</Text>
        <Button title={t('back')} onPress={back} variant="ghost" style={{ marginTop: 16, width: 200 }} />
      </View>
    );
  }
  if (!c) return <View style={styles.fill} />;

  const shots = (c.gallery && c.gallery.length ? c.gallery : [c.image]).filter(Boolean);
  const height = w ? w * 1.08 : 0;
  const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K` : String(n || 0));

  return (
    <View style={styles.fill} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={{ height }}>
          {!!w && (
            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}
              onScroll={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / w))} scrollEventThrottle={32}>
              {shots.map((u, i) => (
                <Photo key={u} uri={u} fallback={i === 0 ? c.fallback_image : c.image} style={{ width: w, height }} />
              ))}
            </ScrollView>
          )}
          <Shade from={0.55} strength={1} />
          {shots.length > 1 && (
            <View style={[styles.bars, { top: insets.top + 10 }]}>
              {shots.map((u, i) => <View key={u} style={[styles.bar, i === page && styles.barOn]} />)}
            </View>
          )}
          <IconButton icon="chevron-back" onPress={back} style={[styles.back, { top: insets.top + 22 }]} testID="back" />
          <View style={styles.heroText}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{c.name}</Text>
              <Text style={styles.age}>{c.age}</Text>
            </View>
            <View style={styles.statusRow}>
              <Dot /><Text style={styles.status}>{t('online')}</Text>
              {!!c.city && <Text style={styles.status}>· {c.city}</Text>}
            </View>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.stats}>
            {[[t('stat_level'), c.level || 1, 'star'], [t('stat_chats'), compact(c.message_count), 'chatbubble-ellipses'], [t('stat_photos'), compact(c.photo_count), 'camera']].map(([label, value, icon]) => (
              <View key={label} style={styles.statBox}>
                <Ionicons name={icon} size={15} color={C.accent} />
                <Text style={styles.statValue}>{value}</Text>
                <Text style={styles.statLabel}>{label}</Text>
              </View>
            ))}
          </View>
          {!!pick(c, 'occupation') && <Text style={styles.occupation}>{pick(c, 'occupation')}</Text>}
          {!!pick(c, 'tagline') && <Text style={styles.quote}>“{pick(c, 'tagline')}”</Text>}

          <Label style={styles.h}>{t('about')}</Label>
          <Text style={styles.body}>{pick(c, 'backstory') || pick(c, 'description')}</Text>

          {!!(c.personality || []).length && (
            <>
              <Label style={styles.h}>{t('personality')}</Label>
              <View style={styles.tags}>{c.personality.map((p) => <Tag key={p} label={tv(p)} />)}</View>
            </>
          )}
          {!!(c.interests || []).length && (
            <>
              <Label style={styles.h}>{t('into')}</Label>
              <View style={styles.tags}>
                {c.interests.map((p) => (
                  <View key={p} style={styles.interest}><Text style={styles.interestText}>{tv(p)}</Text></View>
                ))}
              </View>
            </>
          )}
        </View>
      </ScrollView>

      <View style={[styles.cta, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button testID="start-chat" title={t('start_chat')} icon="chatbubble-ellipses" onPress={() => router.push(`/chat/${c.id}`)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  center: { alignItems: 'center', justifyContent: 'center', padding: 30 },
  bars: { position: 'absolute', left: 12, right: 12, flexDirection: 'row', gap: 4 },
  bar: { flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.3)' },
  barOn: { backgroundColor: '#fff' },
  back: { position: 'absolute', left: 14 },
  heroText: { position: 'absolute', left: 20, right: 20, bottom: 14 },
  nameRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  name: { color: '#fff', fontSize: 42, fontFamily: F.display, fontWeight: '700' },
  age: { color: 'rgba(255,255,255,0.8)', fontSize: 26, fontWeight: '300', fontFamily: F.body },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  status: { color: 'rgba(255,255,255,0.75)', fontSize: 14, fontFamily: F.body },
  content: { paddingHorizontal: 20, paddingTop: 12 },
  stats: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statBox: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: R.md, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, gap: 2 },
  statValue: { color: C.text, fontSize: 17, fontWeight: '800', fontFamily: F.body },
  statLabel: { color: C.faint, fontSize: 11, fontFamily: F.body },
  occupation: { color: C.gold, fontSize: 14, fontWeight: '600', fontFamily: F.body },
  quote: { color: C.text, fontSize: 20, fontFamily: F.display, fontStyle: 'italic', marginTop: 10, lineHeight: 28 },
  h: { marginTop: 26, marginBottom: 10 },
  body: { color: C.sub, fontSize: 16, lineHeight: 25, fontFamily: F.body },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  interest: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, backgroundColor: C.surface2 },
  interestText: { color: C.sub, fontSize: 13, fontFamily: F.body },
  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 12, backgroundColor: 'rgba(10,10,12,0.92)', borderTopWidth: 1, borderTopColor: C.line },
});
