import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../../src/api';
import { pick, t } from '../../src/i18n';
import { C, F } from '../../src/theme';
import Photo from '../../src/components/Photo';
import { Shade } from '../../src/components/Gradient';
import { Button, IconButton } from '../../src/components/UI';

const DURATION = 6000;

/** Full-screen story, Instagram style: tap right = next, left = previous. */
export default function Story() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const [stories, setStories] = useState([]);
  const [chars, setChars] = useState({});
  const [i, setI] = useState(-1);
  const [p, setP] = useState(0);

  useEffect(() => {
    Promise.all([api('/stories'), api('/characters')]).then(([s, cs]) => {
      setStories(s);
      setChars(Object.fromEntries(cs.map((c) => [c.id, c])));
      setI(Math.max(0, s.findIndex((x) => x.id === id)));
    }).catch(() => router.back());
  }, [id]);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const go = (d) => { setP(0); setI((x) => { const n = x + d; if (n >= stories.length || n < 0) { close(); return x; } return n; }); };

  useEffect(() => {
    if (i < 0) return undefined;
    const start = Date.now();
    const timer = setInterval(() => {
      const v = (Date.now() - start) / DURATION;
      if (v >= 1) { clearInterval(timer); go(1); } else setP(v);
    }, 50);
    return () => clearInterval(timer);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  const s = stories[i];
  if (!s) return <View style={styles.fill} />;
  const c = chars[s.id] || {};
  return (
    <View style={styles.fill}>
      <Photo uri={s.cover} fallback={s.avatar} style={StyleSheet.absoluteFill} />
      <Shade from={0.55} strength={0.95} />
      <View style={[styles.bars, { top: insets.top + 8 }]}>
        {stories.map((x, k) => (
          <View key={x.id} style={styles.track}><View style={[styles.prog, { width: `${k < i ? 100 : k === i ? p * 100 : 0}%` }]} /></View>
        ))}
      </View>
      <View style={[styles.head, { top: insets.top + 20 }]}>
        <Photo uri={s.avatar} radius={18} style={{ width: 36, height: 36 }} />
        <Text style={styles.name}>{s.name}</Text>
        <Text style={styles.when}>{t('story_now')}</Text>
        <View style={{ flex: 1 }} />
        <IconButton icon="close" onPress={close} />
      </View>
      <Pressable style={styles.left} onPress={() => go(-1)} />
      <Pressable style={styles.right} onPress={() => go(1)} />
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 20 }]}>
        {!!pick(c, 'tagline') && <Text style={styles.caption}>“{pick(c, 'tagline')}”</Text>}
        <Button testID="story-message" title={t('watch_story')} icon="chatbubble-ellipses" onPress={() => router.replace(`/chat/${s.id}`)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  bars: { position: 'absolute', left: 10, right: 10, flexDirection: 'row', gap: 3 },
  track: { flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden' },
  prog: { height: 3, backgroundColor: '#fff' },
  head: { position: 'absolute', left: 14, right: 14, flexDirection: 'row', alignItems: 'center', gap: 10, zIndex: 2 },
  name: { color: '#fff', fontSize: 15, fontWeight: '700', fontFamily: F.body },
  when: { color: 'rgba(255,255,255,0.6)', fontSize: 13, fontFamily: F.body },
  left: { position: 'absolute', left: 0, top: 90, bottom: 160, width: '35%' },
  right: { position: 'absolute', right: 0, top: 90, bottom: 160, width: '65%' },
  bottom: { position: 'absolute', left: 18, right: 18, bottom: 0, gap: 14 },
  caption: { color: '#fff', fontSize: 22, fontFamily: F.display, fontStyle: 'italic', lineHeight: 30 },
});
