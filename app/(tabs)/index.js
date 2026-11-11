import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../../src/api';
import { t, tv, pick } from '../../src/i18n';
import { C, F, R } from '../../src/theme';
import Photo from '../../src/components/Photo';
import { Shade } from '../../src/components/Gradient';
import { Button, Chip, Dot, Label } from '../../src/components/UI';
import LangSwitch from '../../src/components/LangSwitch';

const TILES = [
  { key: 'tile_live', href: '/live', icon: 'flame', color: '#FF7A93', bg: 'rgba(229,70,110,0.16)' },
  { key: 'tile_roleplay', href: '/roleplay', icon: 'sparkles', color: '#C9A2FF', bg: 'rgba(160,110,255,0.16)' },
  { key: 'tile_roulette', href: '/roulette', icon: 'shuffle', color: '#E9C48A', bg: 'rgba(233,196,138,0.14)' },
  { key: 'tile_generate', href: '/generate', icon: 'camera', color: '#7FD6FF', bg: 'rgba(90,190,255,0.14)' },
];

const FILTERS = [
  { id: 'all', key: 'filter_all', test: () => true },
  { id: 'women', key: 'filter_women', test: (c) => c.gender === 'female' && c.style !== 'anime' },
  { id: 'men', key: 'filter_men', test: (c) => c.gender === 'male' },
  { id: 'anime', key: 'filter_anime', test: (c) => c.style === 'anime' },
];

export default function Discover() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const colW = (Math.min(width, 480) - 16 * 2 - 12) / 2;
  const [chars, setChars] = useState(null);
  const [filter, setFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try { setChars(await api('/characters')); } catch { setChars((c) => c || []); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const list = useMemo(() => {
    const f = FILTERS.find((x) => x.id === filter);
    // own creations first, then the cast
    return (chars || []).filter(f.test).sort((a, b) => (b.owner_id ? 1 : 0) - (a.owner_id ? 1 : 0));
  }, [chars, filter]);
  // the spotlight always goes to one of the official cast; own creations lead the grid
  const featured = list.find((c) => !c.owner_id) || list[0];
  const rest = list.filter((c) => c !== featured);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: 28 }}
      refreshControl={<RefreshControl tintColor={C.accent} refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
    >
      <View style={styles.header}>
        <View style={styles.brand}>
          <Image source={require('../../assets/mark.jpg')} style={styles.mark} />
          <View>
            <Text style={styles.brandName}>Velvet</Text>
            <Text style={styles.brandSub}>CAKE AI</Text>
          </View>
        </View>
        <LangSwitch />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {FILTERS.map((f) => (
          <Chip key={f.id} label={t(f.key)} active={filter === f.id} onPress={() => setFilter(f.id)} />
        ))}
      </ScrollView>

      {!chars && <Skeleton colW={colW} />}

      {featured && (
        <Pressable testID="featured-card" onPress={() => router.push(`/character/${featured.id}`)} style={styles.featuredWrap}>
          <Photo uri={featured.image} fallback={featured.fallback_image} radius={R.xl} style={styles.featured}>
            <Shade from={0.3} />
            <View style={styles.featuredText}>
              <Label style={{ color: C.gold }}>{t('featured')}</Label>
              <View style={styles.nameRow}>
                <Text style={styles.featuredName}>{featured.name}</Text>
                <Text style={styles.featuredAge}>{featured.age}</Text>
              </View>
              <Text style={styles.meta}>{[pick(featured, 'occupation'), featured.city].filter(Boolean).join(' · ')}</Text>
              {!!pick(featured, 'tagline') && <Text style={styles.quote}>“{pick(featured, 'tagline')}”</Text>}
              <Button testID="featured-message" title={t('message')} icon="chatbubble-ellipses"
                onPress={() => router.push(`/chat/${featured.id}`)} style={{ marginTop: 16 }} />
            </View>
          </Photo>
        </Pressable>
      )}

      {list.length > 0 && (
        <>
          <View style={styles.tiles}>
            {TILES.map((tile) => (
              <Pressable key={tile.href} testID={`tile-${tile.key}`} onPress={() => router.push(tile.href)}
                style={({ pressed }) => [styles.tile, { width: (Math.min(width, 480) - 32 - 10) / 2 }, pressed && { backgroundColor: C.surface2 }]}>
                <View style={[styles.tileIcon, { backgroundColor: tile.bg }]}><Ionicons name={tile.icon} size={20} color={tile.color} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.tileTitle} numberOfLines={1}>{t(tile.key)}</Text>
                  <Text style={styles.tileSub} numberOfLines={1}>{t(`${tile.key}_sub`)}</Text>
                </View>
              </Pressable>
            ))}
          </View>

          <Label style={styles.section}>{t('stories')}</Label>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stories}>
            {list.filter((c) => !c.owner_id).map((c) => (
              <Pressable key={c.id} testID="story" onPress={() => router.push(`/story/${c.id}`)} style={styles.story}>
                <View style={styles.ring}>
                  <Photo uri={c.image} fallback={c.fallback_image} radius={32} style={styles.storyImg} />
                </View>
                <View style={styles.storyDot}><Dot size={13} /></View>
                <Text numberOfLines={1} style={styles.storyName}>{c.name}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <Label style={styles.section}>{t('everyone')}</Label>
          <View style={styles.grid}>
            {rest.map((c) => (
              <Pressable key={c.id} testID="character-card" onPress={() => router.push(`/character/${c.id}`)}
                style={({ pressed }) => [{ width: colW, transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
                <Photo uri={c.image} fallback={c.fallback_image} radius={R.lg} style={{ width: colW, height: colW * 1.42 }}>
                  <Shade from={0.45} />
                  <View style={styles.cardText}>
                    <View style={styles.cardRow}>
                      <Text numberOfLines={1} style={styles.cardName}>{c.name}<Text style={styles.cardAge}>  {c.age}</Text></Text>
                      <Dot />
                    </View>
                    <Text numberOfLines={1} style={styles.cardMeta}>{pick(c, 'occupation') || (c.personality || []).slice(0, 2).map(tv).join(' · ')}</Text>
                  </View>
                </Photo>
              </Pressable>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

function Skeleton({ colW }) {
  return (
    <View style={{ paddingHorizontal: 16 }}>
      <View style={[styles.featured, { backgroundColor: C.surface2, borderRadius: R.xl }]} />
      <View style={[styles.grid, { paddingHorizontal: 0, marginTop: 16 }]}>
        {[0, 1, 2, 3].map((i) => <View key={i} style={{ width: colW, height: colW * 1.42, borderRadius: R.lg, backgroundColor: C.surface2 }} />)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 14 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 38, height: 38, borderRadius: 11 },
  brandName: { color: C.text, fontSize: 24, fontFamily: F.display, fontWeight: '700', lineHeight: 26 },
  brandSub: { color: C.faint, fontSize: 9, letterSpacing: 3, fontWeight: '700', fontFamily: F.body },
  chips: { paddingHorizontal: 16, gap: 8, paddingBottom: 16 },
  featuredWrap: { paddingHorizontal: 16 },
  featured: { width: '100%', aspectRatio: 0.78 },
  featuredText: { position: 'absolute', left: 20, right: 20, bottom: 20 },
  nameRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 6 },
  featuredName: { color: '#fff', fontSize: 40, fontFamily: F.display, fontWeight: '700' },
  featuredAge: { color: 'rgba(255,255,255,0.8)', fontSize: 24, fontFamily: F.body, fontWeight: '300' },
  meta: { color: 'rgba(255,255,255,0.75)', fontSize: 14, fontFamily: F.body, marginTop: 2 },
  quote: { color: '#fff', fontSize: 17, fontFamily: F.display, fontStyle: 'italic', marginTop: 10, lineHeight: 24 },
  section: { paddingHorizontal: 16, marginTop: 26, marginBottom: 12 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 16, marginTop: 16 },
  tile: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: R.md, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  tileIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tileTitle: { color: C.text, fontSize: 14, fontWeight: '700', fontFamily: F.body },
  tileSub: { color: C.faint, fontSize: 12, marginTop: 1, fontFamily: F.body },
  stories: { paddingHorizontal: 16, gap: 14 },
  story: { width: 70, alignItems: 'center' },
  ring: { padding: 2.5, borderRadius: 36, borderWidth: 2, borderColor: C.accent },
  storyImg: { width: 62, height: 62 },
  storyDot: { position: 'absolute', top: 52, right: 6 },
  storyName: { color: C.sub, fontSize: 12, marginTop: 6, fontFamily: F.body },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 16 },
  cardText: { position: 'absolute', left: 12, right: 12, bottom: 12 },
  cardRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  cardName: { color: '#fff', fontSize: 18, fontWeight: '700', fontFamily: F.display, flexShrink: 1 },
  cardAge: { color: 'rgba(255,255,255,0.75)', fontSize: 15, fontWeight: '400', fontFamily: F.body },
  cardMeta: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 3, fontFamily: F.body },
});
