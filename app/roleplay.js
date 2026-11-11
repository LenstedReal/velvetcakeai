import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../src/api';
import { pick, t } from '../src/i18n';
import { C, PAD, R } from '../src/theme';
import Photo from '../src/components/Photo';
import Grid from '../src/components/Grid';
import Signature from '../src/components/Signature';
import { SCENE_ART } from '../src/cast';
import { CardFill, Shade, Tint } from '../src/components/Gradient';
import { BackBar, PageIntro } from '../src/components/UI';

const ICON = { Heart: 'heart', Briefcase: 'briefcase', Sun: 'sunny', Cloud: 'rainy', Home: 'home', Dumbbell: 'barbell', Book: 'book', Music: 'musical-notes', Bed: 'bed', Phone: 'call', Building: 'business', ChefHat: 'restaurant' };

export default function Roleplay() {
  const [scenarios, setScenarios] = useState([]);
  const [chars, setChars] = useState([]);
  const [chosen, setChosen] = useState(null);
  useEffect(() => {
    api('/scenarios').then(setScenarios).catch(() => {});
    api('/characters').then(setChars).catch(() => {});
  }, []);
  const back = () => (chosen ? setChosen(null) : router.canGoBack() ? router.back() : router.replace('/'));

  // scenarios grouped by category, in the order the server sends them
  const groups = [];
  scenarios.forEach((s) => {
    const name = pick(s, 'category') || '';
    let g = groups.find((x) => x.name === name);
    if (!g) { g = { name, items: [] }; groups.push(g); }
    g.items.push(s);
  });

  return (
    <View style={styles.fill}>
      <BackBar onBack={back} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: PAD, paddingTop: 8, paddingBottom: 44 }}>
        {!chosen ? (
          <>
            <PageIntro badge={t('free')} a={t('roleplay_a')} b={t('roleplay_b')} sub={t('roleplay_sub')} />
            {groups.map((g) => (
              <View key={g.name} style={{ marginBottom: 26 }}>
                {!!g.name && <Text style={styles.cat}>{g.name}</Text>}
                <View style={{ gap: 12 }}>
                  {g.items.map((s) => (
                    <Pressable key={s.id} testID="scenario" onPress={() => setChosen(s)} style={({ pressed }) => [pressed && { opacity: 0.85 }]}>
                      <CardFill style={styles.card}>
                        <Photo source={SCENE_ART[s.id]} style={styles.art}>
                          <Shade from={0.2} strength={0.9} />
                        </Photo>
                        <View style={styles.cardBody}>
                          <View style={styles.icon}>
                            <Tint strong style={styles.iconFill}><Ionicons name={ICON[s.icon] || 'heart'} size={22} color={C.pink4} /></Tint>
                          </View>
                          <Text style={styles.title}>{pick(s, 'title')}</Text>
                          <Text style={styles.desc}>{pick(s, 'description')}</Text>
                        </View>
                      </CardFill>
                    </Pressable>
                  ))}
                </View>
              </View>
            ))}
          </>
        ) : (
          <>
            <Text style={styles.chosenTitle}>{pick(chosen, 'title')}</Text>
            <Text style={styles.pick}>{t('roleplay_pick')}</Text>
            <Tint style={styles.quoteBox}><Text style={styles.quote}>“{pick(chosen, 'prompt')}”</Text></Tint>
            <Grid style={{ marginTop: 18 }} items={chars} cols={3} gap={10} renderItem={(c) => (
              <Pressable testID="roleplay-partner" style={({ pressed }) => [styles.person, pressed && { borderColor: 'rgba(236,72,153,0.5)' }]}
                onPress={() => router.push({ pathname: `/chat/${c.id}`, params: { text: pick(chosen, 'prompt') } })}>
                <Photo uri={c.image} fallback={c.fallback_image} variant="p" style={{ width: '100%', aspectRatio: 0.75 }} />
                <View style={{ padding: 8 }}>
                  <Text style={styles.personName} numberOfLines={1}>{c.name}</Text>
                  <Text style={styles.personAge}>{c.age}</Text>
                </View>
              </Pressable>
            )} />
          </>
        )}
        <Signature made style={{ marginTop: 28 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  cat: { color: '#fff', fontSize: 22, fontWeight: '800', marginBottom: 14 },
  card: { borderRadius: R.lg, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  art: { width: '100%', height: 96 },
  cardBody: { padding: 18, paddingTop: 0, marginTop: -22 },
  icon: { width: 48, height: 48, borderRadius: R.md, overflow: 'hidden', marginBottom: 12, backgroundColor: C.card },
  iconFill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { color: '#fff', fontSize: 16.5, fontWeight: '700' },
  desc: { color: C.t50, fontSize: 14, lineHeight: 20, marginTop: 4 },
  chosenTitle: { color: '#fff', fontSize: 26, fontWeight: '800' },
  pick: { color: C.t60, fontSize: 15, marginTop: 6 },
  quoteBox: { marginTop: 16, padding: 14, borderRadius: R.lg, borderWidth: 1, borderColor: 'rgba(236,72,153,0.2)', overflow: 'hidden' },
  quote: { color: C.t80, fontSize: 14.5, lineHeight: 21, fontStyle: 'italic' },
  person: { borderRadius: R.md, overflow: 'hidden', backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  personName: { color: '#fff', fontSize: 13.5, fontWeight: '600' },
  personAge: { color: C.t40, fontSize: 12 },
});
