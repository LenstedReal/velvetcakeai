import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../../src/api';
import { pick, t } from '../../src/i18n';
import { C } from '../../src/theme';
import Photo from '../../src/components/Photo';
import { Shade } from '../../src/components/Gradient';
import { Button, IconButton } from '../../src/components/UI';

const DURATION = 6000;

/** Full-screen story: tap right = next, left = previous. */
export default function Story() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const [stories, setStories] = useState([]);
  const [chars, setChars] = useState({});
  const [i, setI] = useState(-1);
  const [p, setP] = useState(0);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  useEffect(() => {
    Promise.all([api('/stories'), api('/characters')]).then(([s, cs]) => {
      setStories(s);
      setChars(Object.fromEntries(cs.map((c) => [c.id, c])));
      setI(Math.max(0, s.findIndex((x) => x.id === id)));
    }).catch(close);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (d) => {
    const n = i + d;
    if (n >= stories.length || n < 0) { close(); return; }
    setP(0); setI(n);
  };

  useEffect(() => {
    if (i < 0) return undefined;
    const start = Date.now();
    const timer = setInterval(() => {
      const v = (Date.now() - start) / DURATION;
      if (v >= 1) { clearInterval(timer); go(1); } else setP(v);
    }, 60);
    return () => clearInterval(timer);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  const s = stories[i];
  if (!s) return <View style={styles.fill} />;
  const c = chars[s.id] || {};
  return (
    <View style={styles.fill}>
      <Photo uri={s.cover} fallback={s.avatar} variant="p" style={styles.cover} />
      <Shade from={0.55} strength={0.95} />
      <View style={[styles.bars, { top: insets.top + 8 }]}>
        {stories.map((x, k) => (
          <View key={x.id} style={styles.track}><View style={[styles.prog, { width: `${k < i ? 100 : k === i ? p * 100 : 0}%` }]} /></View>
        ))}
      </View>
      <View style={[styles.head, { top: insets.top + 20 }]}>
        <View style={styles.avatarRing}><Photo uri={s.avatar} variant="s" radius={17} style={{ width: 34, height: 34 }} /></View>
        <Text style={styles.name}>{s.name}</Text>
        <Text style={styles.when}>{t('story_now')}</Text>
        <View style={{ flex: 1 }} />
        <IconButton icon="close" onPress={close} testID="story-close" />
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
  cover: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  bars: { position: 'absolute', left: 10, right: 10, flexDirection: 'row', gap: 3 },
  track: { flex: 1, height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden' },
  prog: { height: 3, backgroundColor: '#fff' },
  head: { position: 'absolute', left: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 9 },
  avatarRing: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  name: { color: '#fff', fontSize: 15, fontWeight: '700' },
  when: { color: C.t50, fontSize: 12.5 },
  left: { position: 'absolute', left: 0, top: 90, bottom: 170, width: '35%' },
  right: { position: 'absolute', right: 0, top: 90, bottom: 170, width: '65%' },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22 },
  caption: { color: '#fff', fontSize: 20, fontStyle: 'italic', lineHeight: 28, marginBottom: 16 },
});
