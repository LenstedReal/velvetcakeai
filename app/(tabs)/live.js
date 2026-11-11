import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { getLang, levelInfo, SCENES, sceneFor, t } from '../../src/i18n';
import { useGuarded, useSession } from '../../src/session';
import { C, PAD, R } from '../../src/theme';
import Photo from '../../src/components/Photo';
import Grid from '../../src/components/Grid';
import Signature from '../../src/components/Signature';
import { AccentFill, CardFill, Tint } from '../../src/components/Gradient';
import { Bar, Panel } from '../../src/components/UI';

const CHOICES = [
  { id: 'go', emoji: '😘', follow: 'follow_go' },
  { id: 'challenge', emoji: '🔥', follow: 'follow_challenge' },
  { id: 'tease', emoji: '😋', follow: 'follow_tease' },
  { id: 'kiss', emoji: '💋', follow: 'follow_kiss' },
];

export default function Live() {
  const insets = useSafeAreaInsets();
  const { who } = useLocalSearchParams();
  const s = useSession();
  const guarded = useGuarded();
  const [chars, setChars] = useState([]);
  const [sel, setSel] = useState(null);
  const [shot, setShot] = useState(null); // { url, reaction, who, media_id }
  const [busy, setBusy] = useState(null);
  const [note, setNote] = useState(null);
  const [reported, setReported] = useState(false);
  const xp = (s.user && s.user.xp) || 0;
  const info = levelInfo(xp);
  const level = (s.user && s.user.level) || info.level;

  useEffect(() => {
    api('/characters', { params: { owner: 'official' } }).then((l) => {
      setChars(l);
      setSel((x) => x || l.find((c) => c.id === who) || l[0] || null);
    }).catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (who && chars.length) { const c = chars.find((x) => x.id === who); if (c) setSel(c); }
  }, [who, chars]);

  const run = async (scene) => {
    if (!sel || busy) return;
    if (scene.level > level) { setNote(t('live_need', { n: scene.level })); return; }
    setNote(null); setBusy(scene.id); setReported(false);
    try {
      const res = await guarded(() => api('/live-action/perform', {
        method: 'POST', params: { action: scene.prompt, character_id: sel.id, lang: getLang() },
      }));
      if (res) setShot({ url: res.image_url, reaction: res.reaction, who: sel.id, media_id: res.media_id });
    } catch (e) {
      setNote(e && e.isBlocked ? t('blocked') : t('live_error'));
    } finally {
      setBusy(null);
    }
  };

  const report = async () => {
    if (!shot || reported) return;
    setReported(true);
    try { await api('/reports', { method: 'POST', body: { character_id: shot.who, content: shot.url, reason: 'live-action image' } }); } catch { /* ignore */ }
  };

  const male = sel && sel.gender === 'male';
  const scenes = SCENES.map((x) => sceneFor(x, sel && sel.gender));
  const showing = shot && sel && shot.who === sel.id;

  return (
    <ScrollView style={styles.fill} contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 36 }}>
      <View style={styles.head}>
        <AccentFill style={styles.headIcon}><Ionicons name="sparkles" size={20} color="#fff" /></AccentFill>
        <View style={{ flex: 1 }}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{t('live_title')}</Text>
            <View style={styles.beta}><Text style={styles.betaText}>{t('live_beta')}</Text></View>
          </View>
          <Text style={styles.sub}>{t('live_sub')}</Text>
        </View>
      </View>

      {/* character picker */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.picker}>
        {chars.map((c) => {
          const on = sel && sel.id === c.id;
          return (
            <Pressable key={c.id} testID="live-pick" onPress={() => { setSel(c); setNote(null); }}
              style={[styles.pick, on && styles.pickOn]}>
              <Photo uri={c.image} fallback={c.fallback_image} variant="s" style={styles.pickImg} />
              <View style={styles.pickNameWrap}><Text numberOfLines={1} style={styles.pickName}>{c.name}</Text></View>
            </Pressable>
          );
        })}
      </ScrollView>

      {sel && (
        <View style={{ paddingHorizontal: PAD }}>
          {/* scene preview */}
          <CardFill style={styles.stageBox}>
            <Photo uri={showing ? shot.url : sel.image} fallback={sel.image} variant="p" style={styles.stage}>
              {!!busy && (
                <View style={styles.busy}>
                  <ActivityIndicator color={C.pink4} size="large" />
                  <Text style={styles.busyText}>{t('live_preparing', { name: sel.name })}</Text>
                </View>
              )}
              <View style={styles.nameChip}>
                <Photo uri={sel.image} variant="s" radius={12} style={{ width: 24, height: 24 }} />
                <Text style={styles.nameChipText}>{sel.name}</Text>
              </View>
              {showing && !busy && (
                <View style={styles.choiceBox}>
                  <Text style={styles.choiceAsk}>{t('live_next')}</Text>
                  <Grid items={CHOICES} cols={2} gap={8} keyOf={(c) => c.id} renderItem={(c) => {
                    const key = male && ['go', 'challenge', 'kiss'].includes(c.id) ? `choice_${c.id}_m` : `choice_${c.id}`;
                    return (
                      <Pressable testID="live-choice" style={({ pressed }) => [styles.choice, pressed && { backgroundColor: 'rgba(168,85,247,0.3)' }]}
                        onPress={() => router.push({ pathname: `/chat/${sel.id}`, params: { text: t(c.follow) } })}>
                        <Text style={styles.choiceText} numberOfLines={1}>{c.emoji} {t(key)}</Text>
                      </Pressable>
                    );
                  }} />
                </View>
              )}
            </Photo>
          </CardFill>

          {showing && !!shot.reaction && (
            <Tint style={styles.reaction}><Text style={styles.reactionText}>{shot.reaction}</Text></Tint>
          )}
          {showing && (
            <Pressable testID="live-report" onPress={report} hitSlop={8} style={{ alignSelf: 'flex-end', marginTop: 8 }}>
              <Text style={styles.reportText}>{reported ? t('reported') : t('report')}</Text>
            </Pressable>
          )}

          {/* level */}
          <Panel style={{ marginTop: 16 }}>
            <View style={styles.levelRow}>
              <View style={styles.levelLeft}>
                <Ionicons name="trophy" size={16} color={C.yellow} />
                <Text style={styles.levelText}>{t('level_n', { n: level })}</Text>
              </View>
              <Text style={styles.levelXp}>{info.next === null ? t('xp', { n: xp }) : `${xp} / ${info.next} XP`}</Text>
            </View>
            <Bar pct={info.pct} height={8} style={{ marginTop: 10 }} />
          </Panel>

          {!!note && <View style={styles.note}><Text style={styles.noteText}>{note}</Text></View>}

          {/* actions */}
          <View style={{ marginTop: 12, gap: 8 }}>
            {scenes.map((sc) => {
              const locked = sc.level > level;
              return (
                <Pressable key={sc.id} testID="scene" onPress={() => run(sc)} disabled={!!busy}
                  style={({ pressed }) => [styles.scene, locked && styles.sceneLocked, pressed && !locked && styles.scenePressed, busy === sc.id && { borderColor: C.pink }]}>
                  <Text style={[styles.sceneText, locked && { color: C.t30 }]}>{sc.label}</Text>
                  {locked ? (
                    <View style={styles.lock}>
                      <Ionicons name="lock-closed" size={15} color={C.purple4} />
                      <Text style={styles.lockText}>{t('live_locked', { n: sc.level })}</Text>
                    </View>
                  ) : (
                    <Ionicons name="play" size={18} color={C.pink4} />
                  )}
                </Pressable>
              );
            })}
          </View>

          <View style={styles.allFree}>
            <Ionicons name="sparkles" size={12} color={C.emerald} />
            <Text style={styles.allFreeText}>{t('live_all_free')}</Text>
          </View>
          <Signature made style={{ marginTop: 26 }} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: PAD },
  headIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { color: '#fff', fontSize: 25, fontWeight: '800' },
  beta: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, backgroundColor: 'rgba(168,85,247,0.3)' },
  betaText: { color: C.purple3, fontSize: 11, fontWeight: '600' },
  sub: { color: C.t50, fontSize: 13, marginTop: 2 },
  picker: { paddingHorizontal: PAD, gap: 10, paddingTop: 20, paddingBottom: 18 },
  pick: { width: 84, borderRadius: 12, overflow: 'hidden', borderWidth: 2, borderColor: 'transparent' },
  pickOn: { borderColor: C.pink },
  pickImg: { width: 80, height: 80 },
  pickNameWrap: { backgroundColor: 'rgba(0,0,0,0.6)', paddingVertical: 4, paddingHorizontal: 4 },
  pickName: { color: '#fff', fontSize: 11.5, textAlign: 'center' },
  stageBox: { borderRadius: R.lg, overflow: 'hidden', borderWidth: 1, borderColor: C.line },
  stage: { width: '100%', aspectRatio: 0.75 },
  busy: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(10,10,12,0.6)', alignItems: 'center', justifyContent: 'center', gap: 12 },
  busyText: { color: C.t70, fontSize: 14 },
  nameChip: { position: 'absolute', top: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 18, paddingLeft: 6, paddingRight: 12, paddingVertical: 6 },
  nameChipText: { color: '#fff', fontSize: 13.5, fontWeight: '600' },
  choiceBox: { position: 'absolute', left: 12, right: 12, bottom: 12 },
  choiceAsk: { color: '#fff', fontSize: 15, fontWeight: '700', textAlign: 'center', marginBottom: 8, textShadowColor: 'rgba(0,0,0,0.9)', textShadowRadius: 6, textShadowOffset: { width: 0, height: 1 } },
  choice: { height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, backgroundColor: 'rgba(0,0,0,0.65)', borderWidth: 1, borderColor: 'rgba(168,85,247,0.5)' },
  choiceText: { color: '#fff', fontSize: 13.5 },
  reaction: { marginTop: 12, padding: 14, borderRadius: R.lg, borderWidth: 1, borderColor: 'rgba(236,72,153,0.2)', overflow: 'hidden' },
  reactionText: { color: C.t80, fontSize: 14, lineHeight: 21, fontStyle: 'italic' },
  reportText: { color: C.t40, fontSize: 12 },
  levelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  levelLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  levelText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  levelXp: { color: C.t50, fontSize: 13 },
  note: { marginTop: 12, padding: 12, borderRadius: R.md, backgroundColor: 'rgba(239,68,68,0.1)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.3)' },
  noteText: { color: C.red3, fontSize: 13.5, lineHeight: 19 },
  scene: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 16, borderRadius: R.md, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  sceneLocked: { borderColor: C.lineSoft },
  scenePressed: { backgroundColor: 'rgba(236,72,153,0.08)', borderColor: 'rgba(236,72,153,0.5)' },
  sceneText: { flex: 1, color: '#fff', fontSize: 15, fontWeight: '500' },
  lock: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  lockText: { color: C.purple4, fontSize: 12 },
  allFree: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 16 },
  allFreeText: { color: C.emerald, fontSize: 11.5, fontWeight: '600', letterSpacing: 0.3 },
});
