import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../src/api';
import { pick, t } from '../src/i18n';
import { C, PAD, R } from '../src/theme';
import Photo from '../src/components/Photo';
import Signature from '../src/components/Signature';
import { AccentFill, CardFill, Shade, Tint } from '../src/components/Gradient';
import { BackBar, Button, PageIntro } from '../src/components/UI';

export default function Roulette() {
  const [all, setAll] = useState(null);
  const [cur, setCur] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [error, setError] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const spin = async () => {
    if (spinning) return;
    setError(false);
    let list = all;
    if (!list) {
      setSpinning(true);
      try { list = await api('/characters', { params: { owner: 'official' } }); setAll(list); } catch { setSpinning(false); setError(true); return; }
    }
    if (!list.length) { setSpinning(false); return; }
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
    <View style={styles.fill}>
      <BackBar />
      <ScrollView contentContainerStyle={{ paddingHorizontal: PAD, paddingTop: 8, paddingBottom: 44, alignItems: 'center' }}>
        <PageIntro badge={t('free')} a={t('roulette_a')} b={t('roulette_b')} sub={t('roulette_sub')} />

        {!cur && !spinning && (
          <View style={[styles.box, styles.placeholder]}>
            <Ionicons name="dice" size={88} color="rgba(255,255,255,0.2)" />
            <Text style={styles.hint}>{t('spin_hint')}</Text>
          </View>
        )}
        {!cur && spinning && (
          <Tint style={[styles.box, styles.loading]}><ActivityIndicator size="large" color={C.pink4} /></Tint>
        )}
        {cur && (
          <CardFill style={styles.result}>
            <Photo uri={cur.image} fallback={cur.fallback_image} variant="p" style={styles.photo}>
              <Shade from={0.5} strength={0.95} />
              <View style={styles.info}>
                <Text style={styles.name}>{cur.name}, {cur.age}</Text>
                {!!pick(cur, 'occupation') && <Text style={styles.rel}>{pick(cur, 'occupation')}</Text>}
              </View>
            </Photo>
            {!spinning && (
              <View style={{ padding: 18 }}>
                <Text style={styles.desc}>{pick(cur, 'description') || pick(cur, 'tagline')}</Text>
                <Button testID="roulette-chat" title={t('chat_with', { name: cur.name })} icon="chatbubble-ellipses"
                  onPress={() => router.push(`/chat/${cur.id}`)} style={{ marginTop: 14 }} />
              </View>
            )}
          </CardFill>
        )}

        {error && <Text style={styles.error}>{t('offline')}</Text>}

        <Pressable testID="spin" onPress={spin} disabled={spinning} style={({ pressed }) => [styles.spinWrap, (pressed || spinning) && { opacity: 0.7 }]}>
          <AccentFill style={styles.spin}>
            <Ionicons name="dice" size={22} color="#fff" />
            <Text style={styles.spinText}>{cur ? t('spin_again') : t('spin')}</Text>
          </AccentFill>
        </Pressable>

        <Signature made style={{ marginTop: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  box: { width: '86%', aspectRatio: 0.75, borderRadius: R.xl, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  placeholder: { borderWidth: 2, borderStyle: 'dashed', borderColor: C.line, backgroundColor: 'rgba(255,255,255,0.02)' },
  loading: { borderWidth: 1, borderColor: 'rgba(236,72,153,0.2)' },
  hint: { color: C.t40, fontSize: 15, marginTop: 14 },
  result: { width: '86%', borderRadius: R.xl, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(236,72,153,0.3)' },
  photo: { width: '100%', aspectRatio: 0.75 },
  info: { position: 'absolute', left: 16, right: 16, bottom: 14 },
  name: { color: '#fff', fontSize: 24, fontWeight: '800' },
  rel: { color: C.pink3, fontSize: 14, marginTop: 2 },
  desc: { color: C.t70, fontSize: 14.5, lineHeight: 21 },
  error: { color: C.red3, fontSize: 14, marginTop: 14, textAlign: 'center' },
  spinWrap: { marginTop: 22, borderRadius: 30, overflow: 'hidden' },
  spin: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 40, height: 58 },
  spinText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
