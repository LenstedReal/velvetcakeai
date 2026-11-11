import React, { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { getLang, t } from '../../src/i18n';
import { C, PAD } from '../../src/theme';
import Photo from '../../src/components/Photo';
import AdSlot from '../../src/components/AdSlot';
import Signature from '../../src/components/Signature';
import { Tint } from '../../src/components/Gradient';
import { Button } from '../../src/components/UI';

const when = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const loc = getLang() === 'tr' ? 'tr-TR' : 'en-US';
  try {
    return new Date().toDateString() === d.toDateString()
      ? d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' })
      : d.toLocaleDateString(loc, { day: 'numeric', month: 'short' });
  } catch { return ''; }
};

export default function Chats() {
  const insets = useSafeAreaInsets();
  const [list, setList] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const load = useCallback(async () => {
    try { setList(await api('/conversations')); } catch { setList((l) => l || []); }
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <ScrollView style={styles.fill} contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 36 }}
      refreshControl={<RefreshControl tintColor={C.pink} colors={[C.pink]} refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}>
      <Text style={styles.title}>{t('chats_title')}</Text>

      {list && list.length === 0 && (
        <View style={styles.empty}>
          <Tint strong style={styles.emptyIcon}><Ionicons name="chatbubbles" size={40} color={C.pink4} /></Tint>
          <Text style={styles.emptyTitle}>{t('chats_empty')}</Text>
          <Text style={styles.emptyBody}>{t('chats_empty_body')}</Text>
          <Button title={t('go_discover')} icon="sparkles" onPress={() => router.replace('/')} style={{ marginTop: 22, alignSelf: 'stretch' }} />
        </View>
      )}

      {(list || []).map((cv) => {
        const c = cv.character || {};
        const last = cv.last_message;
        const preview = last ? (last.media_type === 'image' || last.media_url ? `📷 ${t('photo')}` : last.content) : '';
        return (
          <Pressable key={cv.id} testID="chat-row" onPress={() => router.push(`/chat/${c.id}`)}
            style={({ pressed }) => [styles.row, pressed && { backgroundColor: C.surface }]}>
            <View>
              <View style={styles.avatarRing}>
                <Photo uri={c.image} fallback={c.fallback_image} variant="s" radius={26} style={styles.avatar} />
              </View>
              <View style={styles.dot} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.top}>
                <Text style={styles.name} numberOfLines={1}>{c.name}</Text>
                {!!last && <Text style={styles.time}>{when(last.created_at)}</Text>}
              </View>
              <Text style={styles.preview} numberOfLines={1}>
                {last && last.role === 'user' ? `${t('you')}: ` : ''}{preview}
              </Text>
            </View>
          </Pressable>
        );
      })}

      <AdSlot style={{ marginTop: 22 }} />
      <Signature made style={{ marginTop: 26 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  title: { color: '#fff', fontSize: 28, fontWeight: '800', paddingHorizontal: PAD, marginBottom: 12 },
  empty: { alignItems: 'center', padding: 30, marginTop: 30 },
  emptyIcon: { width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  emptyTitle: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 18 },
  emptyBody: { color: C.t60, fontSize: 15, textAlign: 'center', marginTop: 8, lineHeight: 22 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: PAD, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.lineSoft },
  avatarRing: { width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: 'rgba(236,72,153,0.5)', alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 50, height: 50 },
  dot: { position: 'absolute', right: 0, bottom: 0, width: 14, height: 14, borderRadius: 7, backgroundColor: C.green, borderWidth: 2, borderColor: C.bg },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { color: '#fff', fontSize: 16, fontWeight: '700', flexShrink: 1 },
  time: { color: C.t40, fontSize: 12 },
  preview: { color: C.t60, fontSize: 14, marginTop: 3 },
});
