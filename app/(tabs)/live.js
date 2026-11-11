import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { getLang, levelInfo, SCENES, sceneFor, t } from '../../src/i18n';
import { useGuarded, useSession } from '../../src/session';
import { C, F, R } from '../../src/theme';
import Photo from '../../src/components/Photo';
import { Shade } from '../../src/components/Gradient';
import { Label, Title } from '../../src/components/UI';

const CHOICES = [
  { id: 'go', icon: 'heart', follow: 'follow_go' },
  { id: 'challenge', icon: 'flash', follow: 'follow_challenge' },
  { id: 'tease', icon: 'happy', follow: 'follow_tease' },
  { id: 'kiss', icon: 'flame', follow: 'follow_kiss' },
];

export default function Live() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const s = useSession();
  const guarded = useGuarded();
  const [chars, setChars] = useState([]);
  const [sel, setSel] = useState(null);
  const [shot, setShot] = useState(null); // { url, reaction, scene }
  const [busy, setBusy] = useState(null);
  const [note, setNote] = useState(null);
  const level = (s.user && s.user.level) || levelInfo(s.user && s.user.xp).level;
  const stageW = Math.min(width, 480) - 32;

  useEffect(() => {
    api('/characters', { params: { owner: 'official' } }).then((l) => { setChars(l); setSel((x) => x || l[0]); }).catch(() => {});
  }, []);

  const run = async (scene) => {
    if (!sel || busy) return;
    if (scene.level > level) { setNote(t('live_need', { n: scene.level })); return; }
    setNote(null); setBusy(scene.id);
    try {
      const res = await guarded(() => api('/live-action/perform', {
        method: 'POST', params: { action: scene.prompt, character_id: sel.id, lang: getLang() },
      }));
      if (res) setShot({ url: res.image_url, reaction: res.reaction, scene: scene.label, who: sel.id });
    } catch {
      setNote(t('live_error'));
    } finally {
      setBusy(null);
    }
  };

  const male = sel && sel.gender === 'male';
  const scenes = SCENES.map((x) => sceneFor(x, sel && sel.gender));
  const showing = shot && sel && shot.who === sel.id;

  return (
    <ScrollView style={styles.fill} contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 30 }}>
      <View style={styles.head}>
        <Title>{t('live_title')}</Title>
        <View style={styles.lvl}><Ionicons name="star" size={13} color={C.gold} /><Text style={styles.lvlText}>{t('level', { n: level })}</Text></View>
      </View>
      <Text style={styles.sub}>{t('live_sub')}</Text>

      <Label style={styles.h}>{t('live_pick')}</Label>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
        {chars.map((c) => (
          <Pressable key={c.id} testID="live-pick" onPress={() => { setSel(c); setNote(null); }} style={[styles.pick, sel && sel.id === c.id && styles.pickOn]}>
            <Photo uri={c.image} fallback={c.fallback_image} radius={12} style={{ width: 66, height: 84 }} />
            <Text numberOfLines={1} style={styles.pickName}>{c.name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {sel && (
        <View style={{ paddingHorizontal: 16, marginTop: 18 }}>
          <Photo uri={showing ? shot.url : sel.image} fallback={sel.image} radius={R.xl} style={{ width: stageW, height: stageW * 1.25 }}>
            <Shade from={0.5} />
            {!!busy && (
              <View style={styles.busy}>
                <ActivityIndicator color="#fff" />
                <Text style={styles.busyText}>{t('live_preparing', { name: sel.name })}</Text>
              </View>
            )}
            <View style={styles.stageText}>
              <View style={styles.liveBadge}><View style={styles.liveDot} /><Text style={styles.liveText}>LIVE</Text></View>
              <Text style={styles.stageName}>{sel.name}</Text>
              {showing && !!shot.reaction && <Text style={styles.reaction}>{shot.reaction}</Text>}
            </View>
          </Photo>

          {showing && (
            <>
              <Label style={styles.h2}>{t('live_next')}</Label>
              <View style={styles.choices}>
                {CHOICES.map((c) => {
                  const key = male && ['go', 'challenge', 'kiss'].includes(c.id) ? `choice_${c.id}_m` : `choice_${c.id}`;
                  return (
                    <Pressable key={c.id} style={styles.choice}
                      onPress={() => router.push({ pathname: `/chat/${sel.id}`, params: { text: t(c.follow) } })}>
                      <Ionicons name={c.icon} size={16} color={C.accent} />
                      <Text style={styles.choiceText}>{t(key)}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}

          <Label style={styles.h2}>{male ? t('live_scenes_m') : t('live_scenes')}</Label>
          {!!note && <Text style={styles.note}>{note}</Text>}
          {scenes.map((sc) => {
            const locked = sc.level > level;
            return (
              <Pressable key={sc.id} testID="scene" onPress={() => run(sc)} disabled={!!busy}
                style={({ pressed }) => [styles.scene, pressed && { backgroundColor: C.surface2 }, busy === sc.id && { borderColor: C.accent }]}>
                <Ionicons name={locked ? 'lock-closed' : 'play'} size={16} color={locked ? C.faint : C.accent} />
                <Text style={[styles.sceneText, locked && { color: C.faint }]}>{sc.label}</Text>
                <Text style={[styles.sceneLvl, !locked && { color: C.gold }]}>{t('live_locked', { n: sc.level })}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  lvl: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, backgroundColor: 'rgba(233,196,138,0.12)' },
  lvlText: { color: C.gold, fontWeight: '700', fontSize: 12, fontFamily: F.body },
  sub: { color: C.sub, fontSize: 15, paddingHorizontal: 16, marginTop: 4, fontFamily: F.body },
  h: { paddingHorizontal: 16, marginTop: 20, marginBottom: 10 },
  h2: { marginTop: 22, marginBottom: 10 },
  pick: { borderRadius: 14, padding: 3, borderWidth: 2, borderColor: 'transparent', alignItems: 'center' },
  pickOn: { borderColor: C.accent },
  pickName: { color: C.sub, fontSize: 11, marginTop: 4, maxWidth: 66, fontFamily: F.body },
  busy: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(10,10,12,0.55)', alignItems: 'center', justifyContent: 'center', gap: 10 },
  busyText: { color: '#fff', fontSize: 15, fontFamily: F.body },
  stageText: { position: 'absolute', left: 18, right: 18, bottom: 18 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: '#EC4899', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  liveText: { color: '#fff', fontSize: 11, fontWeight: '800', letterSpacing: 1, fontFamily: F.body },
  stageName: { color: '#fff', fontSize: 30, fontFamily: F.display, fontWeight: '700', marginTop: 6 },
  reaction: { color: '#fff', fontSize: 15, lineHeight: 22, marginTop: 6, fontFamily: F.body },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: 40, borderRadius: 20, backgroundColor: C.surface, borderWidth: 1, borderColor: 'rgba(236,72,153,0.35)' },
  choiceText: { color: C.text, fontSize: 14, fontWeight: '600', fontFamily: F.body },
  note: { color: C.gold, fontSize: 13, marginBottom: 10, fontFamily: F.body },
  scene: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 15, borderRadius: R.md, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, marginBottom: 8 },
  sceneText: { flex: 1, color: C.text, fontSize: 15, fontWeight: '600', fontFamily: F.body },
  sceneLvl: { color: C.faint, fontSize: 12, fontFamily: F.body },
});
