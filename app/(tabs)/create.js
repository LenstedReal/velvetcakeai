import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { t, tv } from '../../src/i18n';
import { useGuarded } from '../../src/session';
import { C, PAD, R } from '../../src/theme';
import Signature from '../../src/components/Signature';
import { Button, Chip, FreeBadge, Headline, Label, Panel } from '../../src/components/UI';

const OPT = {
  ethnicity: ['Caucasian', 'Latina', 'Asian', 'African', 'Arab', 'Turkish', 'Mixed'],
  hair_color: ['Blonde', 'Brunette', 'Black', 'Red', 'Silver', 'Pink'],
  eye_color: ['Brown', 'Blue', 'Green', 'Hazel', 'Grey'],
  body_type: ['Slim', 'Athletic', 'Curvy', 'Petite', 'Muscular'],
  personality: ['Flirty', 'Seductive', 'Dominant', 'Submissive', 'Playful', 'Romantic', 'Mysterious', 'Teasing', 'Caring', 'Jealous', 'Confident', 'Witty'],
  relationship: ['Girlfriend', 'Crush', 'Online match', 'Neighbor', 'Coworker', 'Boss', 'Ex', 'Best friend', 'Stranger'],
};
const VOICE = { female: 'Seductive', male: 'Deep' };
const HAIR_STYLE = { female: 'long wavy', male: 'short' };

export default function Create() {
  const insets = useSafeAreaInsets();
  const guarded = useGuarded();
  const [f, setF] = useState({ name: '', age: 26, gender: 'female', style: 'realistic', ethnicity: 'Caucasian', hair_color: 'Brunette', eye_color: 'Brown', body_type: 'Curvy', personality: ['Flirty'], relationship: 'Crush', backstory: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const toggle = (p) => setF((x) => ({ ...x, personality: x.personality.includes(p) ? x.personality.filter((y) => y !== p) : [...x.personality, p].slice(-3) }));

  const submit = async () => {
    if (!f.name.trim() || busy) return;
    setBusy(true); setError(null);
    try {
      const c = await guarded(() => api('/characters', {
        method: 'POST',
        body: { ...f, name: f.name.trim(), hair_style: HAIR_STYLE[f.gender], voice_style: VOICE[f.gender] },
      }));
      if (c) router.push(`/character/${c.id}`);
    } catch (e) {
      setError(e && e.isBlocked ? t('blocked') : t('create_error'));
    } finally {
      setBusy(false);
    }
  };

  const row = (key, label) => (
    <>
      <Label style={styles.h}>{label}</Label>
      <View style={styles.wrap}>
        {OPT[key].map((o) => <Chip key={o} small label={tv(o)} active={f[key] === o} onPress={() => set(key, o)} />)}
      </View>
    </>
  );

  return (
    <ScrollView style={styles.fill} contentContainerStyle={{ paddingTop: insets.top + 18, paddingHorizontal: PAD, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <FreeBadge label={t('free')} extra={t('banner_extra')} style={{ alignSelf: 'flex-start' }} />
      <Headline a={t('banner_title')} b={t('banner_title2')} size={28} style={{ marginTop: 12 }} />
      <Text style={styles.sub}>{t('create_sub')}</Text>

      <Panel style={{ marginTop: 20 }}>
        <Label>{t('name')}</Label>
        <TextInput testID="create-name" value={f.name} onChangeText={(v) => set('name', v.slice(0, 30))} placeholder={t('name_ph')} placeholderTextColor={C.t30} style={styles.input} />

        <Label style={styles.h}>{t('age')}</Label>
        <View style={styles.stepper}>
          <Pressable onPress={() => set('age', Math.max(21, f.age - 1))} style={styles.stepBtn} hitSlop={6}><Ionicons name="remove" size={20} color="#fff" /></Pressable>
          <Text style={styles.ageText}>{f.age}</Text>
          <Pressable onPress={() => set('age', Math.min(60, f.age + 1))} style={styles.stepBtn} hitSlop={6}><Ionicons name="add" size={20} color="#fff" /></Pressable>
        </View>

        <Label style={styles.h}>{t('gender')}</Label>
        <View style={styles.wrap}>
          <Chip label={t('woman')} active={f.gender === 'female'} onPress={() => set('gender', 'female')} />
          <Chip label={t('man')} active={f.gender === 'male'} onPress={() => set('gender', 'male')} />
        </View>
        <Label style={styles.h}>{t('style')}</Label>
        <View style={styles.wrap}>
          <Chip label={t('realistic')} active={f.style === 'realistic'} onPress={() => set('style', 'realistic')} />
          <Chip label={t('anime')} active={f.style === 'anime'} onPress={() => set('style', 'anime')} />
        </View>
      </Panel>

      <Panel style={{ marginTop: 14 }}>
        {row('ethnicity', t('ethnicity'))}
        {row('hair_color', t('hair'))}
        {row('eye_color', t('eyes'))}
        {row('body_type', t('body'))}
      </Panel>

      <Panel style={{ marginTop: 14 }}>
        <Label>{t('vibe')}</Label>
        <View style={[styles.wrap, { marginTop: 10 }]}>
          {OPT.personality.map((p) => <Chip key={p} small label={tv(p)} active={f.personality.includes(p)} onPress={() => toggle(p)} />)}
        </View>
        {row('relationship', t('relationship'))}
        <Label style={styles.h}>{t('story')}</Label>
        <TextInput value={f.backstory} onChangeText={(v) => set('backstory', v.slice(0, 600))} placeholder={t('story_ph')} placeholderTextColor={C.t30}
          style={[styles.input, { height: 110, paddingTop: 12, textAlignVertical: 'top' }]} multiline />
      </Panel>

      {!!error && <View style={styles.errorBox}><Text style={styles.error}>{error}</Text></View>}
      <Button testID="create-submit" title={busy ? t('creating') : t('create_btn')} icon="sparkles" onPress={submit} loading={busy} disabled={!f.name.trim()} style={{ marginTop: 22 }} />
      <Signature made style={{ marginTop: 22 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  sub: { color: C.t60, fontSize: 15, marginTop: 8, lineHeight: 22 },
  h: { marginTop: 20, marginBottom: 10 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  input: { height: 50, borderRadius: R.md, backgroundColor: C.surface, color: '#fff', paddingHorizontal: 14, fontSize: 16, borderWidth: 1, borderColor: C.line, marginTop: 10 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  stepBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  ageText: { color: '#fff', fontSize: 26, fontWeight: '700', minWidth: 40, textAlign: 'center' },
  errorBox: { marginTop: 16, padding: 12, borderRadius: R.md, backgroundColor: 'rgba(239,68,68,0.1)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)' },
  error: { color: C.red3, textAlign: 'center', fontSize: 14 },
});
