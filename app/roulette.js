import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../src/api';
import { pick, t } from '../src/i18n';
import { C, F, R } from '../src/theme';
import Photo from '../src/components/Photo';
import { Shade } from '../src/components/Gradient';
import { Button, IconButton, Title } from '../src/components/UI';

export default function Roulette() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [all, setAll] = useState(null);
  const [cur, setCur] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const timer = useRef(null);
  const w = Math.min(width, 480) - 48;

  const spin = async () => {
    if (spinning) return;
    let list = all;
    if (!list) { try { list = await api('/characters', { params: { owner: 'official' } }); setAll(list); } catch { return; } }
    setSpinning(true);
    let n = 0;
    const total = 14 + Math.floor(Math.random() * 8);
    const step = () => {
      setCur(list[Math.floor(Math.random() * list.length)]);
      n += 1;
      if (n < total) timer.current = setTimeout(step, 60 + n * 12);
      else setSpinning(false);
    };
    step();
  };

  return (
    <View style={[styles.fill, { paddingTop: insets.top + 8 }]}>
      <IconButton icon="chevron-back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={{ backgroundColor: 'transparent', marginLeft: 10 }} />
      <View style={{ paddingHorizontal: 24, flex: 1 }}>
        <Title>{t('roulette_title')}</Title>
        <Text style={styles.sub}>{t('roulette_sub')}</Text>
        <Photo uri={cur && cur.image} fallback={cur && cur.fallback_image} radius={R.xl} style={{ width: w, height: w * 1.2, marginTop: 18 }}>
          {!cur && <View style={styles.q}><Text style={styles.qText}>?</Text></View>}
          {cur && <Shade from={0.5} />}
          {cur && (
            <View style={styles.info}>
              <Text style={styles.name}>{cur.name}<Text style={styles.age}>  {cur.age}</Text></Text>
              {!spinning && <Text style={styles.tag}>“{pick(cur, 'tagline')}”</Text>}
            </View>
          )}
        </Photo>
        <View style={{ marginTop: 18, gap: 10 }}>
          {cur && !spinning && <Button testID="roulette-chat" title={t('chat_with', { name: cur.name })} icon="chatbubble-ellipses" onPress={() => router.push(`/chat/${cur.id}`)} />}
          <Button testID="spin" title={cur ? t('spin_again') : t('spin')} icon="shuffle" variant={cur && !spinning ? 'ghost' : 'primary'} onPress={spin} disabled={spinning} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  sub: { color: C.sub, fontSize: 15, marginTop: 4, fontFamily: F.body },
  q: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  qText: { color: C.faint, fontSize: 90, fontFamily: F.display },
  info: { position: 'absolute', left: 18, right: 18, bottom: 18 },
  name: { color: '#fff', fontSize: 32, fontWeight: '700', fontFamily: F.display },
  age: { color: 'rgba(255,255,255,0.8)', fontSize: 20, fontWeight: '300', fontFamily: F.body },
  tag: { color: '#fff', fontSize: 15, fontStyle: 'italic', marginTop: 6, fontFamily: F.display },
});
