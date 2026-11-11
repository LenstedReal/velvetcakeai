import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../src/api';
import { getLang, pick, t } from '../src/i18n';
import { useGuarded } from '../src/session';
import { C, PAD, R } from '../src/theme';
import Photo from '../src/components/Photo';
import Grid from '../src/components/Grid';
import Signature from '../src/components/Signature';
import { Tint } from '../src/components/Gradient';
import { BackBar, Button, PageIntro, Panel } from '../src/components/UI';

const IDEAS = {
  en: ['red silk dress at a candlelit dinner', 'mirror selfie in the morning', 'beach at sunset', 'cozy at home in an oversized sweater', 'black evening gown on a rooftop', 'workout outfit at the gym'],
  tr: ['mum ışığında kırmızı ipek elbise', 'sabah aynada selfie', 'gün batımında sahilde', 'evde bol bir kazakla', 'çatı katında siyah gece elbisesi', 'spor salonunda antrenman kıyafeti'],
};

export default function Generate() {
  const guarded = useGuarded();
  const [chars, setChars] = useState([]);
  const [who, setWho] = useState(null);
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState([]);
  const [reported, setReported] = useState({});
  const ideas = IDEAS[getLang()] || IDEAS.en;

  useEffect(() => { api('/characters').then((l) => { setChars(l); setWho((w) => w || (l[0] && l[0].id)); }).catch(() => {}); }, []);
  const selected = chars.find((c) => c.id === who);

  const go = async () => {
    if (busy || !who) return;
    setBusy(true); setError(null);
    try {
      const res = await guarded(() => api('/images/generate', { method: 'POST', body: { character_id: who, prompt: prompt.trim(), nsfw: true } }));
      if (res && res.url) setResults((r) => [{ id: res.id || res.url, url: res.url }, ...r]);
    } catch (e) { setError(e && e.isBlocked ? t('blocked') : t('gen_error')); } finally { setBusy(false); }
  };

  const report = async (img) => {
    if (reported[img.id]) return;
    setReported((r) => ({ ...r, [img.id]: true }));
    try { await api('/reports', { method: 'POST', body: { character_id: who, content: img.url, reason: 'generated image' } }); } catch { /* ignore */ }
  };

  const tiles = busy ? [{ id: '__busy' }, ...results] : results;

  return (
    <View style={styles.fill}>
      <BackBar />
      <ScrollView contentContainerStyle={{ paddingHorizontal: PAD, paddingTop: 8, paddingBottom: 44 }} keyboardShouldPersistTaps="handled">
        <PageIntro badge={t('free')} a={t('gen_a')} b={t('gen_b')} sub={t('gen_sub')} />

        <Panel>
          <View style={styles.panelHead}><Ionicons name="color-wand" size={16} color={C.pink4} /><Text style={styles.panelTitle}>{t('gen_who')}</Text></View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }} style={{ marginHorizontal: -4 }}>
            {chars.map((c) => (
              <Pressable key={c.id} testID="gen-pick" onPress={() => setWho(c.id)} style={[styles.pick, who === c.id && { borderColor: C.pink }]}>
                <Photo uri={c.image} fallback={c.fallback_image} variant="s" style={styles.pickImg} />
                <View style={styles.pickNameWrap}><Text numberOfLines={1} style={styles.pickName}>{c.name}</Text></View>
              </Pressable>
            ))}
          </ScrollView>
          {selected && (
            <View style={styles.selected}>
              <Photo uri={selected.image} fallback={selected.fallback_image} variant="s" radius={12} style={{ width: 54, height: 54 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.selName}>{selected.name}</Text>
                <Text style={styles.selDesc} numberOfLines={2}>{pick(selected, 'description') || pick(selected, 'tagline')}</Text>
              </View>
            </View>
          )}
        </Panel>

        <Panel style={{ marginTop: 14 }}>
          <Text style={styles.panelTitle}>{t('gen_prompt')}</Text>
          <TextInput testID="gen-prompt" value={prompt} onChangeText={(v) => setPrompt(v.slice(0, 400))} placeholder={t('gen_ph')} placeholderTextColor={C.t30} multiline style={styles.input} />
          <View style={styles.ideas}>
            {ideas.map((i) => (
              <Pressable key={i} testID="gen-idea" onPress={() => setPrompt(i)} style={[styles.idea, prompt === i && styles.ideaOn]}>
                <Text style={[styles.ideaText, prompt === i && { color: C.pink3 }]} numberOfLines={1}>{i}</Text>
              </Pressable>
            ))}
          </View>
        </Panel>

        {!!error && (
          <View style={styles.errorBox}><Ionicons name="alert-circle" size={16} color={C.red3} /><Text style={styles.error}>{error}</Text></View>
        )}
        <Button testID="gen-go" title={busy ? t('gen_working') : t('gen_btn')} icon="sparkles" onPress={go} loading={busy} disabled={!who} style={{ marginTop: 16 }} />

        <Text style={[styles.panelTitle, { marginTop: 26, marginBottom: 12 }]}>{t('gen_creations')}</Text>
        {tiles.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="image" size={56} color="rgba(255,255,255,0.2)" />
            <Text style={styles.emptyText}>{t('gen_none')}</Text>
          </View>
        ) : (
          <Grid items={tiles} cols={2} gap={12} renderItem={(img) => (img.id === '__busy' ? (
            <Tint style={styles.busyTile}><ActivityIndicator size="large" color={C.pink4} /></Tint>
          ) : (
            <View>
              <Photo uri={img.url} radius={R.md} style={styles.result} />
              <Pressable testID="gen-report" onPress={() => report(img)} hitSlop={8} style={{ alignSelf: 'flex-end', marginTop: 6 }}>
                <Text style={styles.report}>{reported[img.id] ? t('reported') : t('report')}</Text>
              </Pressable>
            </View>
          ))} />
        )}
        <Signature made style={{ marginTop: 28 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  panelHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  panelTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  pick: { width: 74, borderRadius: 12, overflow: 'hidden', borderWidth: 2, borderColor: 'transparent' },
  pickImg: { width: 70, height: 70 },
  pickNameWrap: { backgroundColor: 'rgba(0,0,0,0.6)', paddingVertical: 3, paddingHorizontal: 3 },
  pickName: { color: '#fff', fontSize: 11, textAlign: 'center' },
  selected: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 },
  selName: { color: '#fff', fontSize: 15, fontWeight: '600' },
  selDesc: { color: C.t50, fontSize: 12.5, lineHeight: 17, marginTop: 2 },
  input: { minHeight: 96, borderRadius: R.md, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, color: '#fff', padding: 12, fontSize: 15, textAlignVertical: 'top', marginTop: 12 },
  ideas: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  idea: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 15, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, maxWidth: '100%' },
  ideaOn: { backgroundColor: 'rgba(236,72,153,0.2)', borderColor: 'rgba(236,72,153,0.3)' },
  ideaText: { color: C.t70, fontSize: 12.5 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14, padding: 12, borderRadius: R.md, backgroundColor: 'rgba(239,68,68,0.1)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)' },
  error: { flex: 1, color: C.red3, fontSize: 13.5 },
  empty: { aspectRatio: 1.4, borderRadius: R.lg, borderWidth: 2, borderStyle: 'dashed', borderColor: C.line, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.02)' },
  emptyText: { color: C.t40, fontSize: 14, marginTop: 10, textAlign: 'center', paddingHorizontal: 20 },
  busyTile: { width: '100%', aspectRatio: 0.75, borderRadius: R.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(236,72,153,0.2)', overflow: 'hidden' },
  result: { width: '100%', aspectRatio: 0.75 },
  report: { color: C.t40, fontSize: 11.5 },
});
