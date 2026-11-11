import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../src/api';
import { t } from '../src/i18n';
import { C, PAD, R } from '../src/theme';
import Photo from '../src/components/Photo';
import Grid from '../src/components/Grid';
import Signature from '../src/components/Signature';
import { BackBar, Chip, IconButton } from '../src/components/UI';

export default function Gallery() {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState(null);
  const [onlyFav, setOnlyFav] = useState(false);
  const [open, setOpen] = useState(null);
  const [reported, setReported] = useState({});
  const load = useCallback(() => { api('/media').then(setItems).catch(() => setItems([])); }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const fav = async (m) => {
    const r = await api(`/media/${m.id}/favorite`, { method: 'PATCH' }).catch(() => null);
    if (r) setItems((l) => l.map((x) => (x.id === m.id ? { ...x, favorite: r.favorite } : x)));
  };
  const del = async (m) => {
    await api(`/media/${m.id}`, { method: 'DELETE' }).catch(() => null);
    setItems((l) => l.filter((x) => x.id !== m.id)); setOpen(null);
  };
  const report = async (m) => {
    if (reported[m.id]) return;
    setReported((r) => ({ ...r, [m.id]: true }));
    try { await api('/reports', { method: 'POST', body: { character_id: m.character_id, content: m.url, reason: 'gallery image' } }); } catch { /* ignore */ }
  };
  const list = (items || []).filter((m) => !onlyFav || m.favorite);

  return (
    <View style={styles.fill}>
      <BackBar fallback="/me" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: PAD, paddingTop: 8, paddingBottom: 44 }}>
        <Text style={styles.title}>{t('gallery')}</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 14, marginBottom: 16 }}>
          <Chip label={t('filter_all')} active={!onlyFav} onPress={() => setOnlyFav(false)} />
          <Chip label={t('favorites')} dot={C.pink} active={onlyFav} onPress={() => setOnlyFav(true)} />
        </View>
        {items && list.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="images" size={56} color="rgba(255,255,255,0.2)" />
            <Text style={styles.emptyText}>{t('gallery_empty')}</Text>
          </View>
        )}
        <Grid items={list} cols={3} gap={8} renderItem={(m) => (
          <Pressable testID="gallery-item" onPress={() => setOpen(m)}>
            <Photo uri={m.url} radius={10} style={{ width: '100%', aspectRatio: 0.75 }}>
              {m.favorite && <View style={styles.heart}><Ionicons name="heart" size={13} color="#fff" /></View>}
            </Photo>
          </Pressable>
        )} />
        <Signature made style={{ marginTop: 28 }} />
      </ScrollView>

      {open && (
        <View style={styles.viewer}>
          <Photo uri={open.url} contain style={styles.viewerImg} />
          <View style={[styles.viewerBar, { top: insets.top + 10 }]}>
            <IconButton icon="close" onPress={() => setOpen(null)} testID="viewer-close" />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <IconButton icon={open.favorite ? 'heart' : 'heart-outline'} color={open.favorite ? C.pink4 : '#fff'}
                onPress={() => { fav(open); setOpen({ ...open, favorite: !open.favorite }); }} />
              <IconButton icon="trash-outline" onPress={() => del(open)} />
            </View>
          </View>
          <Pressable testID="viewer-report" onPress={() => report(open)} hitSlop={10} style={[styles.viewerReport, { bottom: insets.bottom + 18 }]}>
            <Text style={styles.reportText}>{reported[open.id] ? t('reported') : t('report')}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  title: { color: '#fff', fontSize: 28, fontWeight: '800' },
  empty: { aspectRatio: 1.4, borderRadius: R.lg, borderWidth: 2, borderStyle: 'dashed', borderColor: C.line, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.02)' },
  emptyText: { color: C.t40, fontSize: 14, marginTop: 10, textAlign: 'center', paddingHorizontal: 24, lineHeight: 20 },
  heart: { position: 'absolute', top: 6, right: 6, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(236,72,153,0.9)' },
  viewer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#000' },
  viewerImg: { flex: 1, backgroundColor: '#000' },
  viewerBar: { position: 'absolute', left: 14, right: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  viewerReport: { position: 'absolute', alignSelf: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.6)' },
  reportText: { color: C.t70, fontSize: 13 },
});
