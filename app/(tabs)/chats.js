import React, { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { getLang, t } from '../../src/i18n';
import { C, F } from '../../src/theme';
import Photo from '../../src/components/Photo';
import { Button, Dot, Title } from '../../src/components/UI';
import AdSlot from '../../src/components/AdSlot';

const when = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const loc = getLang() === 'tr' ? 'tr-TR' : 'en-US';
  return new Date().toDateString() === d.toDateString()
    ? d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString(loc, { day: 'numeric', month: 'short' });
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
    <ScrollView style={styles.fill} contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 30 }}
      refreshControl={<RefreshControl tintColor={C.accent} refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}>
      <Title style={styles.title}>{t('chats_title')}</Title>
      <AdSlot style={{ marginBottom: 12 }} />
      {list && list.length === 0 && (
        <View style={styles.empty}>
          <Ionicons name="chatbubbles-outline" size={46} color={C.faint} />
          <Text style={styles.emptyTitle}>{t('chats_empty')}</Text>
          <Text style={styles.emptyBody}>{t('chats_empty_body')}</Text>
          <Button title={t('go_discover')} onPress={() => router.replace('/')} style={{ marginTop: 20, alignSelf: 'stretch' }} />
        </View>
      )}
      {(list || []).map((cv) => {
        const c = cv.character || {};
        const last = cv.last_message;
        const preview = last ? (last.media_type === 'image' ? `📷 ${t('photo')}` : last.content) : '';
        return (
          <Pressable key={cv.id} testID="chat-row" onPress={() => router.push(`/chat/${c.id}`)}
            style={({ pressed }) => [styles.row, pressed && { backgroundColor: C.surface }]}>
            <View>
              <Photo uri={c.image} fallback={c.fallback_image} radius={28} style={styles.avatar} />
              <View style={styles.dot}><Dot size={13} /></View>
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.top}>
                <Text style={styles.name} numberOfLines={1}>{c.name}</Text>
                {last && <Text style={styles.time}>{when(last.created_at)}</Text>}
              </View>
              <Text style={styles.preview} numberOfLines={1}>
                {last && last.role === 'user' ? `${t('you')}: ` : ''}{preview}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  title: { paddingHorizontal: 20, marginBottom: 12 },
  empty: { alignItems: 'center', padding: 30, marginTop: 40 },
  emptyTitle: { color: C.text, fontSize: 20, fontFamily: F.display, fontWeight: '700', marginTop: 14 },
  emptyBody: { color: C.sub, fontSize: 15, textAlign: 'center', marginTop: 6, lineHeight: 22, fontFamily: F.body },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingVertical: 12 },
  avatar: { width: 56, height: 56 },
  dot: { position: 'absolute', right: 1, bottom: 1 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { color: C.text, fontSize: 16, fontWeight: '700', fontFamily: F.body, flexShrink: 1 },
  time: { color: C.faint, fontSize: 12, fontFamily: F.body },
  preview: { color: C.sub, fontSize: 14, marginTop: 3, fontFamily: F.body },
});
