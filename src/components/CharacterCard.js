import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C, R } from '../theme';
import { pick, t, tv } from '../i18n';
import Photo from './Photo';
import { AccentFill, BadgeFill, CardFill, Shade } from './Gradient';
import { Dot, LiveBadge, Tag } from './UI';

/** Character card of the old site: portrait, badges, name row, description, tags, footer. */
export default function CharacterCard({ c, onDelete }) {
  const open = () => router.push(`/character/${c.id}`);
  return (
    <Pressable testID="character-card" onPress={open} style={({ pressed }) => [styles.wrap, pressed && { opacity: 0.9 }]}>
      <CardFill style={styles.card}>
        <Photo uri={c.image} fallback={c.fallback_image} variant="p" style={styles.photo}>
          <Shade from={0.55} strength={0.85} />
          <View style={styles.badges}>
            <View style={{ gap: 4 }}>
              {c.is_new && !c.owner_id && (
                <BadgeFill kind="new" style={styles.badge}>
                  <Ionicons name="sparkles" size={10} color="#fff" />
                  <Text style={styles.badgeText}>{t('badge_new')}</Text>
                </BadgeFill>
              )}
              {!!c.owner_id && (
                <BadgeFill kind="custom" style={styles.badge}>
                  <Ionicons name="create" size={10} color="#fff" />
                  <Text style={styles.badgeText}>{t('badge_custom')}</Text>
                </BadgeFill>
              )}
            </View>
            {c.has_live && !c.owner_id ? <LiveBadge label={t('badge_live')} /> : <View />}
          </View>
        </Photo>

        <View style={styles.body}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>{c.name}</Text>
            <Text style={styles.age}>{c.age}</Text>
            <View style={{ flex: 1 }} />
            <Dot size={9} border={false} />
          </View>
          <Text style={styles.desc} numberOfLines={2}>{pick(c, 'description') || pick(c, 'occupation') || pick(c, 'tagline')}</Text>
          <View style={styles.tags}>
            {(c.personality || []).slice(0, 2).map((p) => <Tag key={p} small label={tv(p)} />)}
          </View>
          <View style={styles.foot}>
            <View style={styles.icons}>
              <Ionicons name="image" size={13} color={C.t40} />
              <Ionicons name="mic" size={13} color={C.t40} />
              <Ionicons name="flame" size={13} color={C.t40} />
            </View>
            {onDelete ? (
              <Pressable testID="card-delete" onPress={() => onDelete(c)} hitSlop={8} style={styles.del}>
                <Ionicons name="trash" size={13} color="#fff" />
              </Pressable>
            ) : (
              <Pressable testID="card-chat" onPress={() => router.push(`/chat/${c.id}`)} hitSlop={6}>
                <AccentFill style={styles.chatBtn}>
                  <Ionicons name="chatbubble-ellipses" size={11} color="#fff" />
                  <Text style={styles.chatText} numberOfLines={1}>{t('chat_now')}</Text>
                </AccentFill>
              </Pressable>
            )}
          </View>
        </View>
      </CardFill>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: R.lg },
  card: { borderRadius: R.lg, overflow: 'hidden', borderWidth: 1, borderColor: C.lineSoft },
  photo: { width: '100%', aspectRatio: 0.75 },
  badges: { position: 'absolute', top: 8, left: 8, right: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 7, paddingVertical: 3, borderRadius: 7, alignSelf: 'flex-start' },
  badgeText: { color: '#fff', fontSize: 10.5, fontWeight: '800' },
  body: { padding: 12 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { color: '#fff', fontSize: 15.5, fontWeight: '700', flexShrink: 1 },
  age: { color: C.t50, fontSize: 13.5 },
  desc: { color: C.t50, fontSize: 12.5, lineHeight: 18, marginTop: 6, minHeight: 36 },
  tags: { flexDirection: 'row', gap: 4, marginTop: 8, overflow: 'hidden', height: 22 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.lineSoft },
  icons: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  chatBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, height: 28, borderRadius: 14, overflow: 'hidden' },
  chatText: { color: '#fff', fontSize: 11.5, fontWeight: '700' },
  del: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(239,68,68,0.8)' },
});
