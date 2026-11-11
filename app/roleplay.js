import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../src/api';
import { pick, t } from '../src/i18n';
import { C, F, R } from '../src/theme';
import Photo from '../src/components/Photo';
import { SCENE_ART } from '../src/cast';
import { IconButton, Label, Title } from '../src/components/UI';

const ICON = { Heart: 'heart', Briefcase: 'briefcase', Sun: 'sunny', Cloud: 'rainy', Home: 'home', Dumbbell: 'barbell', Book: 'book', Music: 'musical-notes', Bed: 'bed', Phone: 'call', Building: 'business', ChefHat: 'restaurant' };

export default function Roleplay() {
  const insets = useSafeAreaInsets();
  const [scenarios, setScenarios] = useState([]);
  const [chars, setChars] = useState([]);
  const [chosen, setChosen] = useState(null);
  useEffect(() => {
    api('/scenarios').then(setScenarios).catch(() => {});
    api('/characters').then(setChars).catch(() => {});
  }, []);
  const back = () => (chosen ? setChosen(null) : router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={styles.fill}>
      <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
        <IconButton icon="chevron-back" onPress={back} style={{ backgroundColor: 'transparent' }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {!chosen ? (
          <>
            <Title>{t('roleplay_title')}</Title>
            <Text style={styles.sub}>{t('roleplay_sub')}</Text>
            <View style={styles.grid}>
              {scenarios.map((s) => (
                <Pressable key={s.id} testID="scenario" onPress={() => setChosen(s)} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
                  <Photo source={SCENE_ART[s.id]} style={{ width: '100%', aspectRatio: 1.5 }}>
                    <View style={styles.icon}><Ionicons name={ICON[s.icon] || 'heart'} size={16} color="#fff" /></View>
                  </Photo>
                  <View style={{ padding: 12 }}>
                    <Text style={styles.cat}>{pick(s, 'category')}</Text>
                    <Text style={styles.title}>{pick(s, 'title')}</Text>
                    <Text style={styles.desc} numberOfLines={2}>{pick(s, 'description')}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </>
        ) : (
          <>
            <Title>{pick(chosen, 'title')}</Title>
            <Text style={styles.quote}>“{pick(chosen, 'prompt')}”</Text>
            <Label style={{ marginTop: 22, marginBottom: 12 }}>{t('roleplay_pick')}</Label>
            <View style={styles.people}>
              {chars.map((c) => (
                <Pressable key={c.id} testID="roleplay-partner" style={styles.person}
                  onPress={() => router.push({ pathname: `/chat/${c.id}`, params: { text: pick(chosen, 'prompt') } })}>
                  <Photo uri={c.image} fallback={c.fallback_image} radius={R.md} style={{ width: '100%', aspectRatio: 0.8 }} />
                  <Text style={styles.personName} numberOfLines={1}>{c.name}</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  bar: { paddingHorizontal: 10, paddingBottom: 4 },
  sub: { color: C.sub, fontSize: 15, marginTop: 4, marginBottom: 18, fontFamily: F.body },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: { width: '48%', flexGrow: 1, borderRadius: R.md, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  icon: { position: 'absolute', top: 8, left: 8, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(236,72,153,0.85)', alignItems: 'center', justifyContent: 'center' },
  cat: { color: C.gold, fontSize: 11, fontWeight: '700', fontFamily: F.body },
  title: { color: C.text, fontSize: 16, fontWeight: '700', marginTop: 2, fontFamily: F.body },
  desc: { color: C.sub, fontSize: 13, marginTop: 4, lineHeight: 18, fontFamily: F.body },
  quote: { color: C.text, fontSize: 18, fontStyle: 'italic', fontFamily: F.display, marginTop: 10, lineHeight: 26 },
  people: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  person: { width: '31%' },
  personName: { color: C.sub, fontSize: 12, marginTop: 5, textAlign: 'center', fontFamily: F.body },
});
