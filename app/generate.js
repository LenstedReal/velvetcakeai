import React, { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../src/api';
import { getLang, t } from '../src/i18n';
import { useGuarded } from '../src/session';
import { C, F, R } from '../src/theme';
import Photo from '../src/components/Photo';
import { Button, Chip, IconButton, Label, Title } from '../src/components/UI';

const IDEAS = {
  en: ['red silk dress at a candlelit dinner', 'mirror selfie in the morning', 'beach at sunset in a bikini', 'cozy at home in an oversized sweater', 'black evening gown on a rooftop', 'workout outfit at the gym'],
  tr: ['mum ışığında kırmızı ipek elbise', 'sabah aynada selfie', 'gün batımında sahilde bikiniyle', 'evde bol bir kazakla', 'çatı katında siyah gece elbisesi', 'spor salonunda antrenman kıyafeti'],
};

export default function Generate() {
  const insets = useSafeAreaInsets();
  const guarded = useGuarded();
  const [chars, setChars] = useState([]);
  const [who, setWho] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState([]);
  const ideas = IDEAS[getLang()] || IDEAS.en;

  useEffect(() => { api('/characters').then((l) => { setChars(l); setWho((w) => w || (l[0] && l[0].id)); }).catch(() => {}); }, []);

  const go = async () => {
    if (busy) return;
    setBusy(true); setError(null);
    try {
      const res = await guarded(() => api('/images/generate', { method: 'POST', body: { character_id: who, prompt: prompt.trim(), nsfw: true } }));
      if (res && res.url) setResults((r) => [res.url, ...r]);
    } catch (e) { setError(e && e.isBlocked ? t('blocked') : t('gen_error')); } finally { setBusy(false); }
  };

  return (
    <View style={styles.fill}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 10 }}>
        <IconButton icon="chevron-back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={{ backgroundColor: 'transparent' }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Title>{t('gen_title')}</Title>
        <Text style={styles.sub}>{t('gen_sub')}</Text>
        <Label style={styles.h}>{t('gen_who')}</Label>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {chars.map((c) => (
            <Pressable key={c.id} onPress={() => setWho(c.id)} style={[styles.pick, who === c.id && { borderColor: C.accent }]}>
              <Photo uri={c.image} fallback={c.fallback_image} radius={12} style={{ width: 60, height: 76 }} />
              <Text numberOfLines={1} style={styles.pickName}>{c.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <Label style={styles.h}>{t('gen_scene')}</Label>
        <TextInput testID="gen-prompt" value={prompt} onChangeText={setPrompt} placeholder={t('gen_ph')} placeholderTextColor={C.faint} multiline
          style={[styles.input, Platform.OS === 'web' && { outlineStyle: 'none' }]} />
        <View style={styles.ideas}>{ideas.map((i) => <Chip key={i} small label={i} onPress={() => setPrompt(i)} active={prompt === i} />)}</View>
        {!!error && <Text style={styles.err}>{error}</Text>}
        <Button testID="gen-go" title={busy ? t('gen_working') : t('gen_btn')} icon="sparkles" onPress={go} loading={busy} disabled={!who} style={{ marginTop: 18 }} />
        <View style={styles.grid}>
          {results.length === 0 && <Text style={styles.none}>{t('gen_none')}</Text>}
          {results.map((u) => <Photo key={u} uri={u} radius={R.md} style={{ width: '48%', aspectRatio: 0.75 }} />)}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  sub: { color: C.sub, fontSize: 15, marginTop: 4, fontFamily: F.body },
  h: { marginTop: 20, marginBottom: 10 },
  pick: { borderRadius: 14, padding: 3, borderWidth: 2, borderColor: 'transparent', alignItems: 'center' },
  pickName: { color: C.sub, fontSize: 11, marginTop: 4, maxWidth: 60, fontFamily: F.body },
  input: { minHeight: 80, borderRadius: R.md, backgroundColor: C.surface2, color: C.text, padding: 14, fontSize: 15, fontFamily: F.body, borderWidth: 1, borderColor: C.line },
  ideas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  err: { color: '#FFB4B4', marginTop: 12, textAlign: 'center', fontFamily: F.body },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 22, justifyContent: 'space-between' },
  none: { color: C.faint, fontSize: 14, fontFamily: F.body },
});
