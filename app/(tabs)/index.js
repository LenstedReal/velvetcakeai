import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { t, tv, pick } from '../../src/i18n';
import { C, F, R } from '../../src/theme';
import { TILE_ART } from '../../src/cast';
import Photo from '../../src/components/Photo';
import { AccentFill, Shade } from '../../src/components/Gradient';
import { Button, Chip, Dot } from '../../src/components/UI';
import LangSwitch from '../../src/components/LangSwitch';
import AdSlot from '../../src/components/AdSlot';

const TILES = [
  { key: 'tile_live', href: '/live', icon: 'flame', art: 'live' },
  { key: 'tile_roleplay', href: '/roleplay', icon: 'sparkles', art: 'roleplay' },
  { key: 'tile_roulette', href: '/roulette', icon: 'shuffle', art: 'roulette' },
  { key: 'tile_generate', href: '/generate', icon: 'camera', art: 'studio' },
];

const FILTERS = [
  { id: 'all', key: 'filter_all', test: () => true },
  { id: 'women', key: 'filter_women', test: (c) => c.gender === 'female' && c.style !== 'anime' },
  { id: 'men', key: 'filter_men', test: (c) => c.gender === 'male' },
  { id: 'anime', key: 'filter_anime', test: (c) => c.style === 'anime' },
  { id: 'new', key: 'filter_new', test: (c) => !!c.is_new },
];

const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}K` : String(n || 0));

export default function Discover() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const W = Math.min(width, 480);
  const colW = (W - 16 * 2 - 12) / 2;
  const heroW = W - 32;
  const [chars, setChars] = useState(null);
  const [filter, setFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [slide, setSlide] = useState(0);
  const hero = useRef(null);

  const load = useCallback(async () => {
    try { setChars(await api('/characters')); } catch { setChars((c) => c || []); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const official = useMemo(() => (chars || []).filter((c) => !c.owner_id), [chars]);
  const heroes = useMemo(() => [...official].sort((a, b) => (b.level || 0) - (a.level || 0)).slice(0, 5), [official]);
  const list = useMemo(() => {
    const f = FILTERS.find((x) => x.id === filter);
    return (chars || []).filter(f.test).sort((a, b) => (b.owner_id ? 1 : 0) - (a.owner_id ? 1 : 0));
  }, [chars, filter]);

  // hero carousel advances by itself, like the old site
  useEffect(() => {
    if (heroes.length < 2) return undefined;
    const id = setInterval(() => {
      setSlide((s) => {
        const n = (s + 1) % heroes.length;
        if (hero.current) hero.current.scrollTo({ x: n * (heroW + 12), animated: true });
        return n;
      });
    }, 5000);
    return () => clearInterval(id);
  }, [heroes.length, heroW]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: 28 }}
      refreshControl={<RefreshControl tintColor={C.accent} refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
    >
      {/* header */}
      <View style={styles.header}>
        <View style={styles.brand}>
          <Image source={require('../../assets/mark.jpg')} style={styles.mark} />
          <View>
            <Text style={styles.brandName}>VELVET CAKE AI</Text>
            <View style={styles.freeBadge}><Text style={styles.freeText}>{t('free')}</Text></View>
          </View>
        </View>
        <LangSwitch />
      </View>

      {/* hero carousel */}
      {!chars && <View style={[styles.heroCard, { width: heroW, height: heroW * 1.05, marginHorizontal: 16, backgroundColor: C.surface2 }]} />}
      {heroes.length > 0 && (
        <>
          <ScrollView ref={hero} horizontal pagingEnabled={false} snapToInterval={heroW + 12} decelerationRate="fast"
            showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
            onScroll={(e) => setSlide(Math.round(e.nativeEvent.contentOffset.x / (heroW + 12)))} scrollEventThrottle={32}>
            {heroes.map((c, i) => (
              <Pressable key={c.id} testID={i === 0 ? 'featured-card' : undefined} onPress={() => router.push(`/character/${c.id}`)}>
                <Photo uri={c.image} fallback={c.fallback_image} radius={R.xl} style={[styles.heroCard, { width: heroW, height: heroW * 1.05 }]}>
                  <Shade from={0.35} />
                  <View style={styles.heroTop}>
                    <View style={styles.live}><View style={styles.liveDot} /><Text style={styles.liveText}>{t('badge_live')}</Text></View>
                    <View style={styles.heroPill}><Ionicons name="sparkles" size={12} color={C.free} /><Text style={styles.heroPillText}>{t('hero_badge')}</Text></View>
                  </View>
                  <View style={styles.heroText}>
                    <Text style={styles.heroKicker}>{t('hero_title')} <Text style={{ color: C.accent }}>{t('hero_title2')}</Text></Text>
                    <View style={styles.nameRow}>
                      <Text style={styles.heroName}>{c.name}</Text>
                      <Text style={styles.heroAge}>{c.age}</Text>
                    </View>
                    {!!pick(c, 'tagline') && <Text style={styles.quote} numberOfLines={2}>“{pick(c, 'tagline')}”</Text>}
                    <Button testID={i === 0 ? 'featured-message' : undefined} title={t('hero_cta')} icon="chatbubble-ellipses"
                      onPress={() => router.push(`/chat/${c.id}`)} style={{ marginTop: 14 }} />
                  </View>
                </Photo>
              </Pressable>
            ))}
          </ScrollView>
          <View style={styles.dots}>
            {heroes.map((c, i) => <View key={c.id} style={[styles.dot, i === slide && styles.dotOn]} />)}
          </View>
        </>
      )}

      {/* stories */}
      {official.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stories}>
          {official.map((c) => (
            <Pressable key={c.id} testID="story" onPress={() => router.push(`/story/${c.id}`)} style={styles.story}>
              <AccentFill style={styles.ring}>
                <View style={styles.ringInner}><Photo uri={c.image} fallback={c.fallback_image} radius={30} style={styles.storyImg} /></View>
              </AccentFill>
              <Text numberOfLines={1} style={styles.storyName}>{c.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {/* feature tiles with artwork */}
      <View style={styles.tiles}>
        {TILES.map((tile) => (
          <Pressable key={tile.href} testID={`tile-${tile.key}`} onPress={() => router.push(tile.href)}
            style={({ pressed }) => [{ width: colW, opacity: pressed ? 0.85 : 1 }]}>
            <Photo source={TILE_ART[tile.art]} radius={R.md} style={{ width: colW, height: 92 }}>
              <View style={styles.tileShade} />
              <View style={styles.tileText}>
                <View style={styles.tileIcon}><Ionicons name={tile.icon} size={15} color="#fff" /></View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.tileTitle} numberOfLines={1}>{t(tile.key)}</Text>
                  <Text style={styles.tileSub} numberOfLines={1}>{t(`${tile.key}_sub`)}</Text>
                </View>
              </View>
            </Photo>
          </Pressable>
        ))}
      </View>

      <AdSlot style={{ marginTop: 20 }} />

      {/* cast */}
      <View style={styles.castHead}>
        <Text style={styles.castTitle}>{t('cast_title')}</Text>
        <Text style={styles.castSub}>{t('cast_sub')}</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {FILTERS.map((f) => (
          <Chip key={f.id} label={t(f.key)} active={filter === f.id} onPress={() => setFilter(f.id)} />
        ))}
      </ScrollView>

      <View style={styles.grid}>
        {list.map((c) => (
          <Pressable key={c.id} testID="character-card" onPress={() => router.push(`/character/${c.id}`)}
            style={({ pressed }) => [styles.card, { width: colW, transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
            <Photo uri={c.image} fallback={c.fallback_image} style={{ width: colW, height: colW * 1.12 }}>
              <Shade from={0.6} strength={0.85} />
              <View style={styles.badges}>
                {c.is_new ? <View style={styles.newBadge}><Text style={styles.badgeText}>{t('badge_new')}</Text></View> : <View />}
                <View style={styles.lvBadge}><Text style={styles.lvText}>{t('lv', { n: c.level || 1 })}</Text></View>
              </View>
              <View style={styles.cardName}>
                <Text numberOfLines={1} style={styles.cardNameText}>{c.name}<Text style={styles.cardAge}>  {c.age}</Text></Text>
                <Dot />
              </View>
            </Photo>
            <View style={styles.cardBody}>
              <Text numberOfLines={2} style={styles.cardDesc}>{pick(c, 'description') || pick(c, 'occupation')}</Text>
              <View style={styles.tagRow}>
                {(c.personality || []).slice(0, 2).map((p) => (
                  <View key={p} style={styles.tag}><Text style={styles.tagText} numberOfLines={1}>{tv(p)}</Text></View>
                ))}
              </View>
              <View style={styles.cardFoot}>
                <View style={styles.stat}><Ionicons name="chatbubble-ellipses" size={12} color={C.faint} /><Text style={styles.statText}>{compact(c.message_count)}</Text></View>
                <Pressable testID="card-chat" onPress={() => router.push(`/chat/${c.id}`)}>
                  <AccentFill style={styles.chatBtn}><Text style={styles.chatBtnText}>{t('chat_now')}</Text></AccentFill>
                </Pressable>
              </View>
            </View>
          </Pressable>
        ))}
      </View>

      {/* create banner */}
      <Pressable testID="create-banner" onPress={() => router.replace('/create')} style={{ paddingHorizontal: 16, marginTop: 22 }}>
        <AccentFill style={styles.banner}>
          <View style={styles.freeBadgeDark}><Text style={styles.freeText}>{t('free')}</Text></View>
          <Text style={styles.bannerTitle}>{t('banner_title')}</Text>
          <Text style={styles.bannerSub}>{t('banner_sub')}</Text>
          <View style={styles.bannerBtn}><Ionicons name="sparkles" size={15} color={C.accent2} /><Text style={styles.bannerBtnText}>{t('banner_cta')}</Text></View>
        </AccentFill>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 14 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 42, height: 42, borderRadius: 12 },
  brandName: { color: '#F9A8D4', fontSize: 17, fontWeight: '800', letterSpacing: 1, fontFamily: F.body },
  freeBadge: { alignSelf: 'flex-start', marginTop: 3, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 5, backgroundColor: 'rgba(52,211,153,0.16)', borderWidth: 1, borderColor: 'rgba(52,211,153,0.35)' },
  freeBadgeDark: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, backgroundColor: 'rgba(0,0,0,0.3)' },
  freeText: { color: C.free, fontSize: 10, fontWeight: '800', letterSpacing: 0.5, fontFamily: F.body },
  heroCard: { borderRadius: R.xl },
  heroTop: { position: 'absolute', top: 14, left: 14, right: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  live: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#EF4444', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  liveText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 1, fontFamily: F.body },
  heroPill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(10,10,12,0.6)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  heroPillText: { color: C.free, fontSize: 11, fontWeight: '700', fontFamily: F.body },
  heroText: { position: 'absolute', left: 18, right: 18, bottom: 18 },
  heroKicker: { color: '#fff', fontSize: 13, fontWeight: '700', fontFamily: F.body, opacity: 0.9 },
  nameRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 2 },
  heroName: { color: '#fff', fontSize: 36, fontFamily: F.display, fontWeight: '700' },
  heroAge: { color: 'rgba(255,255,255,0.8)', fontSize: 22, fontFamily: F.body, fontWeight: '300' },
  quote: { color: '#fff', fontSize: 15, fontFamily: F.display, fontStyle: 'italic', marginTop: 4, lineHeight: 21 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.2)' },
  dotOn: { width: 18, backgroundColor: C.accent },
  stories: { paddingHorizontal: 16, gap: 12, paddingTop: 18 },
  story: { width: 68, alignItems: 'center' },
  ring: { width: 66, height: 66, borderRadius: 33, alignItems: 'center', justifyContent: 'center' },
  ringInner: { width: 62, height: 62, borderRadius: 31, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  storyImg: { width: 58, height: 58 },
  storyName: { color: C.sub, fontSize: 11.5, marginTop: 5, fontFamily: F.body },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 16, marginTop: 20 },
  tileShade: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(10,10,12,0.5)' },
  tileText: { position: 'absolute', left: 10, right: 10, bottom: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  tileIcon: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(236,72,153,0.85)' },
  tileTitle: { color: '#fff', fontSize: 14, fontWeight: '800', fontFamily: F.body },
  tileSub: { color: 'rgba(255,255,255,0.75)', fontSize: 11.5, fontFamily: F.body },
  castHead: { paddingHorizontal: 16, marginTop: 28 },
  castTitle: { color: C.text, fontSize: 22, fontWeight: '800', fontFamily: F.body },
  castSub: { color: C.sub, fontSize: 13.5, marginTop: 3, fontFamily: F.body },
  chips: { paddingHorizontal: 16, gap: 8, paddingVertical: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 16 },
  card: { borderRadius: R.lg, overflow: 'hidden', backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  badges: { position: 'absolute', top: 8, left: 8, right: 8, flexDirection: 'row', justifyContent: 'space-between' },
  newBadge: { backgroundColor: C.accent, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800', fontFamily: F.body },
  lvBadge: { backgroundColor: 'rgba(147,51,234,0.75)', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  lvText: { color: '#fff', fontSize: 10, fontWeight: '800', fontFamily: F.body },
  cardName: { position: 'absolute', left: 10, right: 10, bottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  cardNameText: { color: '#fff', fontSize: 17, fontWeight: '800', fontFamily: F.body, flexShrink: 1 },
  cardAge: { color: 'rgba(255,255,255,0.75)', fontSize: 14, fontWeight: '400' },
  cardBody: { padding: 10 },
  cardDesc: { color: C.sub, fontSize: 12.5, lineHeight: 17, minHeight: 34, fontFamily: F.body },
  tagRow: { flexDirection: 'row', gap: 5, marginTop: 8, overflow: 'hidden' },
  tag: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, backgroundColor: 'rgba(236,72,153,0.16)', flexShrink: 1 },
  tagText: { color: '#F9A8D4', fontSize: 10.5, fontWeight: '600', fontFamily: F.body },
  cardFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { color: C.faint, fontSize: 11.5, fontFamily: F.body },
  chatBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14 },
  chatBtnText: { color: '#fff', fontSize: 12, fontWeight: '800', fontFamily: F.body },
  banner: { borderRadius: R.xl, padding: 20 },
  bannerTitle: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 10, lineHeight: 28, fontFamily: F.body },
  bannerSub: { color: 'rgba(255,255,255,0.85)', fontSize: 14, marginTop: 6, fontFamily: F.body },
  bannerBtn: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start', backgroundColor: '#fff', paddingHorizontal: 16, height: 42, borderRadius: 21, marginTop: 16 },
  bannerBtnText: { color: C.accent2, fontSize: 14, fontWeight: '800', fontFamily: F.body },
});
