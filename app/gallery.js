import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../src/api';
import { t } from '../src/i18n';
import { C, F, R } from '../src/theme';
import Photo from '../src/components/Photo';
import { Chip, IconButton, Title } from '../src/components/UI';

export default function Gallery() {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState(null);
  const [onlyFav, setOnlyFav] = useState(false);
  const [open, setOpen] = useState(null);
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
  const list = (items || []).filter((m) => !onlyFav || m.favorite);

  return (
    <View style={styles.fill}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 10 }}>
        <IconButton icon="chevron-back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/me'))} style={{ backgroundColor: 'transparent' }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Title>{t('gallery')}</Title>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
          <Chip label={t('filter_all')} active={!onlyFav} onPress={() => setOnlyFav(false)} />
          <Chip label={t('favorites')} active={onlyFav} onPress={() => setOnlyFav(true)} />
        </View>
        {items && list.length === 0 && <Text style={styles.empty}>{t('gallery_empty')}</Text>}
        <View style={styles.grid}>
          {list.map((m) => (
            <Pressable key={m.id} style={{ width: '31.5%' }} onPress={() => setOpen(m)}>
              <Photo uri={m.url} radius={10} style={{ width: '100%', aspectRatio: 0.75 }}>
                {m.favorite && <View style={styles.heart}><Ionicons name="heart" size={14} color="#fff" /></View>}
              </Photo>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      {open && (
        <View style={styles.viewer}>
          <Photo uri={open.url} style={{ flex: 1 }} />
          <View style={[styles.viewerBar, { top: insets.top + 10 }]}>
            <IconButton icon="close" onPress={() => setOpen(null)} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <IconButton icon={open.favorite ? 'heart' : 'heart-outline'} onPress={() => { fav(open); setOpen({ ...open, favorite: !open.favorite }); }} />
              <IconButton icon="trash-outline" onPress={() => del(open)} />
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  empty: { color: C.sub, fontSize: 15, marginTop: 30, textAlign: 'center', lineHeight: 22, fontFamily: F.body },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 16 },
  heart: { position: 'absolute', top: 6, right: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  viewer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#000' },
  viewerBar: { position: 'absolute', left: 14, right: 14, flexDirection: 'row', justifyContent: 'space-between' },
});
