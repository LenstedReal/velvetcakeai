import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { t } from '../../src/i18n';
import { C, PAD, R } from '../../src/theme';
import { MARK, TILE_ART } from '../../src/cast';
import { CONTACT_EMAIL } from '../../src/legal';
import Photo from '../../src/components/Photo';
import Grid from '../../src/components/Grid';
import CharacterCard from '../../src/components/CharacterCard';
import Signature from '../../src/components/Signature';
import LangSwitch from '../../src/components/LangSwitch';
import AdSlot from '../../src/components/AdSlot';
import { AccentFill, CardFill, Glow, Shade, Tint } from '../../src/components/Gradient';
import { Button, Chip, Dot, FreeBadge, Headline, LiveBadge, PinkBadge } from '../../src/components/UI';

const FILTERS = [
  { id: 'all', key: 'filter_all', test: () => true },
  { id: 'women', key: 'filter_women', dot: C.pink, test: (c) => c.gender === 'female' && c.style !== 'anime' },
  { id: 'men', key: 'filter_men', dot: C.blue, test: (c) => c.gender === 'male' },
  { id: 'anime', key: 'filter_anime', dot: C.purple5, test: (c) => c.style === 'anime' },
  { id: 'new', key: 'filter_new', dot: C.yellow, test: (c) => !!c.is_new },
];

const TILES = [
  { key: 'tile_roleplay', href: '/roleplay', icon: 'heart', art: 'roleplay' },
  { key: 'tile_roulette', href: '/roulette', icon: 'dice', art: 'roulette' },
  { key: 'tile_generate', href: '/generate', icon: 'image', art: 'studio' },
  { key: 'tile_gallery', href: '/gallery', icon: 'images', art: 'live' },
];

const FEATURES = [
  { key: 'banner_f1', icon: 'image', color: C.pink4 },
  { key: 'banner_f2', icon: 'flame', color: C.purple4 },
  { key: 'banner_f3', icon: 'mic', color: C.green4 },
  { key: 'banner_f4', icon: 'chatbubble-ellipses', color: C.blue },
  { key: 'banner_f5', icon: 'heart', color: '#F87171' },
  { key: 'banner_f6', icon: 'color-wand', color: C.yellow },
];

const FAQ = [1, 2, 3, 4, 5, 6, 7];

export default function Home() {
  const insets = useSafeAreaInsets();
  const [chars, setChars] = useState(null);
  const [filter, setFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [slide, setSlide] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  const load = useCallback(async () => {
    try { setChars(await api('/characters')); } catch { setChars((c) => c || []); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const official = useMemo(() => (chars || []).filter((c) => !c.owner_id), [chars]);
  const heroes = useMemo(() => official.slice(0, 6), [official]);
  const live = useMemo(() => official.filter((c) => c.has_live).slice(0, 6), [official]);
  const list = useMemo(() => {
    const f = FILTERS.find((x) => x.id === filter) || FILTERS[0];
    return (chars || []).filter(f.test).sort((a, b) => (b.owner_id ? 1 : 0) - (a.owner_id ? 1 : 0));
  }, [chars, filter]);

  // the hero changes by itself every 5 seconds, like the old site
  useEffect(() => {
    if (heroes.length < 2) return undefined;
    const id = setInterval(() => setSlide((s) => (s + 1) % heroes.length), 5000);
    return () => clearInterval(id);
  }, [heroes.length]);

  const cur = heroes.length ? heroes[slide % heroes.length] : null;
  const step = (d) => heroes.length && setSlide((s) => (s + d + heroes.length) % heroes.length);
  const openLive = (id) => router.replace({ pathname: '/live', params: id ? { who: id } : {} });

  return (
    <View style={styles.fill}>
      {/* header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.brand}>
          <Image source={MARK} style={styles.mark} resizeMode="cover" />
          <View>
            <Text style={styles.brandName}>VELVET CAKE AI</Text>
            <Signature size={17} center={false} style={{ marginTop: -3 }} />
          </View>
        </View>
        <LangSwitch />
      </View>

      <ScrollView
        style={styles.fill}
        contentContainerStyle={{ paddingBottom: 0 }}
        refreshControl={<RefreshControl tintColor={C.pink} colors={[C.pink]} refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
      >
        {/* hero */}
        <View style={styles.hero}>
          <Glow color="236,72,153" side="left" />
          <Glow color="168,85,247" side="right" />
          <View style={styles.heroCardWrap}>
            {cur ? (
              <Pressable testID="hero-card" onPress={() => router.push(`/character/${cur.id}`)}>
                <Photo uri={cur.image} fallback={cur.fallback_image} variant="p" radius={R.xl} style={styles.heroCard}>
                  <Shade from={0.55} strength={0.7} />
                  <View style={styles.heroPills}>
                    {cur.has_live && <LiveBadge round label={t('badge_live')} />}
                    <View style={styles.freePill}><Text style={styles.freePillText}>{t('badge_free')}</Text></View>
                  </View>
                  <View style={styles.heroName}>
                    <Text style={styles.heroNameText}>{cur.name}</Text>
                    <View style={styles.onlineRow}>
                      <Dot size={8} border={false} />
                      <Text style={styles.onlineText}>{t('online_now')}</Text>
                    </View>
                  </View>
                </Photo>
              </Pressable>
            ) : (
              <View style={[styles.heroCard, { backgroundColor: C.card, borderRadius: R.xl }]} />
            )}
            {heroes.length > 1 && (
              <>
                <Pressable testID="hero-prev" onPress={() => step(-1)} hitSlop={8} style={[styles.chev, { left: 8 }]}>
                  <Ionicons name="chevron-back" size={22} color="#fff" />
                </Pressable>
                <Pressable testID="hero-next" onPress={() => step(1)} hitSlop={8} style={[styles.chev, { right: 8 }]}>
                  <Ionicons name="chevron-forward" size={22} color="#fff" />
                </Pressable>
              </>
            )}
          </View>
          <View style={styles.dots}>
            {heroes.map((c, i) => (
              <Pressable key={c.id} onPress={() => setSlide(i)} hitSlop={6}>
                <View style={[styles.dot, i === slide % Math.max(heroes.length, 1) && styles.dotOn]} />
              </Pressable>
            ))}
          </View>

          <PinkBadge label={t('free')} extra={t('hero_badge_extra')} style={{ marginTop: 22 }} />
          <Headline a={t('hero_title')} b={t('hero_title2')} size={36} center style={{ marginTop: 14 }} />
          <Text style={styles.heroBody}>{t('hero_body')}</Text>
          <Button testID="hero-chat" title={t('hero_cta')} icon="chatbubble-ellipses" disabled={!cur}
            onPress={() => cur && router.push(`/chat/${cur.id}`)} style={{ alignSelf: 'stretch', marginTop: 20 }} />
          <Button testID="hero-generate" variant="outline" title={t('hero_generate')} icon="image"
            onPress={() => router.push('/generate')} style={{ alignSelf: 'stretch', marginTop: 12 }} />
          <View style={styles.trust}>
            <View style={styles.trustItem}><Dot size={8} border={false} /><Text style={styles.trustText}>{t('hero_t1')}</Text></View>
            <View style={styles.trustItem}><Ionicons name="sparkles" size={14} color={C.pink4} /><Text style={styles.trustText}>{t('hero_t2', { n: official.length || 15 })}</Text></View>
            <View style={styles.trustItem}><Ionicons name="mic" size={14} color={C.purple4} /><Text style={styles.trustText}>{t('hero_t3')}</Text></View>
          </View>
        </View>

        {/* stories */}
        <View style={styles.storiesWrap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stories}>
            <Pressable testID="story-create" onPress={() => router.replace('/create')} style={styles.story}>
              <View style={styles.storyCreate}><Ionicons name="add" size={26} color={C.t50} /></View>
              <Text numberOfLines={1} style={[styles.storyName, { color: C.t60 }]}>{t('story_create')}</Text>
            </Pressable>
            {official.map((c) => (
              <Pressable key={c.id} testID="story" onPress={() => router.push(`/story/${c.id}`)} style={styles.story}>
                <View>
                  <AccentFill style={styles.ring}>
                    <View style={styles.ringInner}>
                      <Photo uri={c.image} fallback={c.fallback_image} variant="s" radius={29} style={styles.storyImg} />
                    </View>
                  </AccentFill>
                  <View style={styles.storyDot} />
                </View>
                <Text numberOfLines={1} style={styles.storyName}>{c.name}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* live action */}
        {live.length > 0 && (
          <View style={styles.section}>
            <View style={styles.titleRow}>
              <Text style={styles.h2}>{t('live_section')}</Text>
              <FreeBadge small label={t('badge_free')} style={{ alignSelf: 'flex-start', marginTop: 4 }} />
            </View>
            <Text style={styles.sectionSub}>{t('live_section_sub')}</Text>
            <Pressable testID="live-all" onPress={() => openLive()} hitSlop={8} style={{ alignSelf: 'flex-start', marginTop: 10, marginBottom: 16 }}>
              <Text style={styles.viewAll}>{t('view_all')}</Text>
            </Pressable>
            <Grid items={live} cols={2} gap={12} renderItem={(c) => (
              <View>
                <Pressable testID="live-card" onPress={() => openLive(c.id)}>
                  <Photo uri={c.image} fallback={c.fallback_image} variant="p" radius={R.md} style={styles.liveCard}>
                    <Shade from={0.5} strength={0.8} />
                    <View style={styles.liveTop}><LiveBadge label={t('badge_live')} /></View>
                    <View style={styles.liveInfo}>
                      <Text style={styles.liveName} numberOfLines={1}>{c.name}</Text>
                      <Text style={styles.liveAge}>{t('years', { n: c.age })}</Text>
                    </View>
                  </Photo>
                </Pressable>
                <Pressable onPress={() => openLive(c.id)} style={({ pressed }) => [styles.startLive, pressed && { opacity: 0.8 }]}>
                  <Tint strong style={styles.startLiveFill}><Text style={styles.startLiveText}>{t('start_live')}</Text></Tint>
                </Pressable>
              </View>
            )} />
          </View>
        )}

        {/* more to explore */}
        <View style={[styles.section, { paddingTop: 0 }]}>
          <Text style={styles.h2}>{t('explore')}</Text>
          <Grid style={{ marginTop: 14 }} items={TILES} cols={2} gap={12} keyOf={(x) => x.key} renderItem={(tile) => (
            <Pressable testID={`tile-${tile.key}`} onPress={() => router.push(tile.href)} style={({ pressed }) => [pressed && { opacity: 0.85 }]}>
              <Photo source={TILE_ART[tile.art]} radius={R.md} style={styles.tile}>
                <View style={styles.tileShade} />
                <View style={styles.tileText}>
                  <AccentFill style={styles.tileIcon}><Ionicons name={tile.icon} size={15} color="#fff" /></AccentFill>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.tileTitle} numberOfLines={1}>{t(tile.key)}</Text>
                    <Text style={styles.tileSub} numberOfLines={1}>{t(`${tile.key}_sub`)}</Text>
                  </View>
                </View>
              </Photo>
            </Pressable>
          )} />
        </View>

        <AdSlot style={{ marginBottom: 12 }} />

        {/* characters */}
        <View style={styles.section}>
          <Text style={styles.h1}>{t('cast_title')}</Text>
          <Text style={styles.sectionSub}>
            {t('cast_sub')} <Text style={{ color: C.pink4, fontWeight: '600' }}>{t('cast_free')}</Text>
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={{ marginHorizontal: -PAD }}>
            {FILTERS.map((f) => (
              <Chip key={f.id} testID={`filter-${f.id}`} label={t(f.key)} dot={f.dot} active={filter === f.id} onPress={() => setFilter(f.id)} />
            ))}
          </ScrollView>
          {!chars && (
            <Grid items={[{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }]} cols={2} gap={12}
              renderItem={() => <View style={styles.skeleton} />} />
          )}
          <Grid items={list} cols={2} gap={12} renderItem={(c) => <CharacterCard c={c} />} />
        </View>

        {/* create banner */}
        <View style={[styles.section, { paddingTop: 4 }]}>
          <CardFill style={styles.banner}>
            <FreeBadge label={t('free')} extra={t('banner_extra')} style={{ alignSelf: 'flex-start' }} />
            <Headline a={t('banner_title')} b={t('banner_title2')} size={27} style={{ marginTop: 14 }} />
            <Text style={styles.bannerBody}>{t('banner_body')}</Text>
            <Grid style={{ marginTop: 16 }} items={FEATURES} cols={2} gap={10} keyOf={(f) => f.key} renderItem={(f) => (
              <View style={styles.feature}>
                <Ionicons name={f.icon} size={15} color={f.color} />
                <Text style={styles.featureText} numberOfLines={1}>{t(f.key)}</Text>
              </View>
            )} />
            <Button testID="create-banner" title={t('banner_cta')} icon="sparkles" onPress={() => router.replace('/create')} style={{ marginTop: 20 }} />
            <Signature made style={{ marginTop: 18 }} />
          </CardFill>
        </View>

        {/* faq */}
        <View style={styles.faq}>
          <FreeBadge label={t('faq_badge')} />
          <Text style={[styles.h1, { textAlign: 'center', marginTop: 14 }]}>{t('faq_title')}</Text>
          <Text style={[styles.sectionSub, { textAlign: 'center' }]}>{t('faq_sub')}</Text>
          <View style={{ marginTop: 20, gap: 10 }}>
            {FAQ.map((n) => {
              const open = openFaq === n;
              return (
                <Pressable key={n} testID="faq-item" onPress={() => setOpenFaq(open ? 0 : n)} style={styles.faqItem}>
                  <View style={styles.faqHead}>
                    <Text style={styles.faqQ}>{t(`faq_q${n}`)}</Text>
                    <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={19} color={C.pink4} />
                  </View>
                  {open && <Text style={styles.faqA}>{t(`faq_a${n}`)}</Text>}
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.faqMore}>{t('faq_more')}</Text>
          <Pressable onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`).catch(() => {})} hitSlop={8}>
            <Text style={styles.faqContact}>{t('faq_contact')}</Text>
          </Pressable>
          <Signature made style={{ marginTop: 22 }} />
        </View>

        {/* footer */}
        <View style={styles.footer}>
          <View style={styles.footBrand}>
            <Image source={MARK} style={styles.footMark} resizeMode="cover" />
            <View>
              <Text style={styles.footName}>VELVET CAKE AI</Text>
              <Signature size={20} center={false} style={{ marginTop: -2 }} />
            </View>
          </View>
          <Text style={styles.footAbout}>{t('footer_about')}</Text>
          <Text selectable style={styles.footMail}>{CONTACT_EMAIL}</Text>

          <Text style={styles.footHead}>{t('legal')}</Text>
          {[['terms', 'terms'], ['privacy', 'privacy'], ['age', 'age_policy']].map(([kind, key]) => (
            <Pressable key={kind} testID={`foot-${kind}`} onPress={() => router.push(`/legal/${kind}`)} hitSlop={6}>
              <Text style={styles.footLink}>{t(key)}</Text>
            </Pressable>
          ))}
          <Pressable onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`).catch(() => {})} hitSlop={6}>
            <Text style={styles.footLink}>{t('contact')}</Text>
          </Pressable>

          <Tint style={styles.footFree}>
            <Ionicons name="sparkles" size={16} color={C.pink4} />
            <Text style={styles.footFreeText}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>{t('free')}</Text> {t('footer_free_rest')}
            </Text>
          </Tint>

          <Text style={styles.footRights}>{t('footer_rights')}</Text>
          <Text style={styles.footNote}>{t('footer_note')}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: PAD, paddingBottom: 8, backgroundColor: 'rgba(10,10,12,0.97)', borderBottomWidth: 1, borderBottomColor: C.lineSoft },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  mark: { width: 40, height: 40, borderRadius: 11 },
  brandName: { color: C.pink3, fontSize: 16, fontWeight: '800', letterSpacing: 1.2 },

  hero: { paddingHorizontal: PAD, paddingTop: 22, paddingBottom: 30, alignItems: 'center' },
  heroCardWrap: { width: '86%' },
  heroCard: { width: '100%', aspectRatio: 0.75 },
  heroPills: { position: 'absolute', top: 14, right: 14, alignItems: 'flex-end', gap: 8 },
  freePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: 'rgba(16,185,129,0.25)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.4)' },
  freePillText: { color: C.emerald, fontSize: 11, fontWeight: '800' },
  heroName: { position: 'absolute', left: 20, right: 20, bottom: 20 },
  heroNameText: { color: '#fff', fontSize: 25, fontWeight: '800' },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 4 },
  onlineText: { color: C.t70, fontSize: 13.5 },
  chev: { position: 'absolute', top: '46%', width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 14 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.3)' },
  dotOn: { width: 24, backgroundColor: C.pink },
  heroBody: { color: C.t60, fontSize: 16, lineHeight: 24, textAlign: 'center', marginTop: 12 },
  trust: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 18, marginTop: 22 },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  trustText: { color: C.t40, fontSize: 13 },

  storiesWrap: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.lineSoft, paddingVertical: 14 },
  stories: { paddingHorizontal: PAD, gap: 14 },
  story: { width: 70, alignItems: 'center' },
  storyCreate: { width: 66, height: 66, borderRadius: 33, borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)', borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface },
  ring: { width: 66, height: 66, borderRadius: 33, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  ringInner: { width: 62, height: 62, borderRadius: 31, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  storyImg: { width: 58, height: 58 },
  storyDot: { position: 'absolute', right: 2, bottom: 2, width: 14, height: 14, borderRadius: 7, backgroundColor: C.green, borderWidth: 2, borderColor: C.bg },
  storyName: { color: '#fff', fontSize: 12, marginTop: 6, maxWidth: 70 },

  section: { paddingHorizontal: PAD, paddingVertical: 30 },
  titleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  h1: { color: '#fff', fontSize: 27, fontWeight: '800', lineHeight: 33 },
  h2: { color: '#fff', fontSize: 23, fontWeight: '800', lineHeight: 29 },
  sectionSub: { color: C.t60, fontSize: 14.5, lineHeight: 21, marginTop: 8 },
  viewAll: { color: C.pink4, fontSize: 14, fontWeight: '600' },
  liveCard: { width: '100%', aspectRatio: 0.75 },
  liveTop: { position: 'absolute', top: 8, left: 8 },
  liveInfo: { position: 'absolute', left: 12, right: 12, bottom: 10 },
  liveName: { color: '#fff', fontSize: 15, fontWeight: '600' },
  liveAge: { color: C.t60, fontSize: 12.5, marginTop: 1 },
  startLive: { marginTop: 8, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(236,72,153,0.3)' },
  startLiveFill: { height: 38, alignItems: 'center', justifyContent: 'center' },
  startLiveText: { color: C.pink4, fontSize: 14, fontWeight: '600' },

  tile: { width: '100%', height: 92 },
  tileShade: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(10,10,12,0.5)' },
  tileText: { position: 'absolute', left: 10, right: 10, bottom: 10, flexDirection: 'row', alignItems: 'center', gap: 9 },
  tileIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  tileTitle: { color: '#fff', fontSize: 14.5, fontWeight: '700' },
  tileSub: { color: C.t70, fontSize: 12 },

  chips: { paddingHorizontal: PAD, gap: 8, paddingTop: 18, paddingBottom: 18 },
  skeleton: { width: '100%', aspectRatio: 0.58, borderRadius: R.lg, backgroundColor: C.surface },

  banner: { borderRadius: R.xl, borderWidth: 1, borderColor: C.line, padding: 22, overflow: 'hidden' },
  bannerBody: { color: C.t60, fontSize: 15, lineHeight: 22, marginTop: 12 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  featureText: { color: C.t70, fontSize: 13.5, flexShrink: 1 },

  faq: { backgroundColor: C.deep, paddingHorizontal: PAD, paddingVertical: 36 },
  faqItem: { borderRadius: R.lg, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface, padding: 16 },
  faqHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  faqQ: { flex: 1, color: '#fff', fontSize: 15.5, fontWeight: '600', lineHeight: 21 },
  faqA: { color: C.t60, fontSize: 14.5, lineHeight: 22, marginTop: 12 },
  faqMore: { color: C.t50, fontSize: 14.5, textAlign: 'center', marginTop: 28 },
  faqContact: { color: C.pink4, fontSize: 15, fontWeight: '600', textAlign: 'center', marginTop: 10 },

  footer: { backgroundColor: C.deep, borderTopWidth: 1, borderTopColor: C.lineSoft, paddingHorizontal: PAD, paddingTop: 32, paddingBottom: 36 },
  footBrand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  footMark: { width: 56, height: 56, borderRadius: 14 },
  footName: { color: C.pink3, fontSize: 19, fontWeight: '800', letterSpacing: 1.5 },
  footAbout: { color: C.t50, fontSize: 14, lineHeight: 21, marginTop: 16 },
  footMail: { color: C.t40, fontSize: 13, marginTop: 10 },
  footHead: { color: '#fff', fontSize: 16, fontWeight: '700', marginTop: 26, marginBottom: 4 },
  footLink: { color: C.t50, fontSize: 14.5, paddingVertical: 8 },
  footFree: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: R.md, borderWidth: 1, borderColor: 'rgba(236,72,153,0.2)', marginTop: 22, overflow: 'hidden' },
  footFreeText: { flex: 1, color: C.t80, fontSize: 13.5, lineHeight: 19 },
  footRights: { color: C.t40, fontSize: 13, marginTop: 24 },
  footNote: { color: C.t30, fontSize: 12, marginTop: 6 },
});
