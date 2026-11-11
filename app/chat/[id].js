import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { getLang, levelInfo, SCENES, sceneFor, t } from '../../src/i18n';
import { useGuarded, useSession } from '../../src/session';
import { playVoice, stopVoice } from '../../src/voice';
import { C, R } from '../../src/theme';
import Photo from '../../src/components/Photo';
import Signature from '../../src/components/Signature';
import { AccentFill, CardFill } from '../../src/components/Gradient';

const clock = (iso) => {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  try { return d.toLocaleTimeString(getLang() === 'tr' ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit' }); } catch { return ''; }
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const QUICK = [
  { id: 'photo', icon: 'camera', key: 'quick_photo', tint: '236,72,153' },
  { id: 'scene', icon: 'flame', key: 'quick_scene', tint: '168,85,247' },
  { id: 'voice', icon: 'mic', key: 'quick_voice', tint: '59,130,246' },
  { id: 'roleplay', icon: 'heart', key: 'quick_roleplay', tint: '239,68,68' },
];

export default function ChatScreen() {
  const { id, text: prefill, ask } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const s = useSession();
  const guarded = useGuarded();
  const [c, setC] = useState(null);
  const [conv, setConv] = useState(null);
  const [msgs, setMsgs] = useState(null);
  const [text, setText] = useState(typeof prefill === 'string' ? prefill : '');
  const [scenesOpen, setScenesOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [photoPending, setPhotoPending] = useState(false);
  const [error, setError] = useState(null);
  const [playing, setPlaying] = useState(null);
  const [reported, setReported] = useState({});
  const scroller = useRef(null);
  const asked = useRef(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const ch = await api(`/characters/${id}`);
        if (!alive) return;
        setC(ch);
        const cv = await api('/conversations', { method: 'POST', body: { character_id: id, lang: getLang() } });
        if (!alive) return;
        setConv(cv.id);
        setMsgs(await api(`/conversations/${cv.id}/messages`));
      } catch {
        if (alive) { setError(t('chat_error')); setMsgs((m) => m || []); }
      }
    })();
    return () => { alive = false; stopVoice(); };
  }, [id]);

  const scrollDown = useCallback(() => { setTimeout(() => scroller.current && scroller.current.scrollToEnd({ animated: true }), 40); }, []);

  const send = async () => {
    const content = text.trim();
    if (!content || typing || !c) return;
    setText('');
    setError(null);
    const temp = { id: `tmp-${Date.now()}`, role: 'user', content, created_at: new Date().toISOString() };
    setMsgs((m) => [...(m || []), temp]);
    setTyping(true);
    scrollDown();
    try {
      const res = await guarded(() => api('/chat/send', { method: 'POST', body: { character_id: c.id, content, conversation_id: conv, lang: getLang() } }));
      if (!res) { // limit reached — nothing was sent
        setMsgs((m) => m.filter((x) => x.id !== temp.id));
        setText(content);
        return;
      }
      setConv(res.conversation_id);
      setMsgs((m) => m.map((x) => (x.id === temp.id ? { ...res.user_message, read: true } : x)));
      const bubbles = res.assistant_messages || [];
      const failed = bubbles.length === 1 && /^Chat is not configured/.test(bubbles[0].content);
      if (failed) { setError(t('not_configured')); return; }
      for (const b of bubbles) {
        await wait(Math.min(2200, Math.max(700, b.content.length * 22)));
        setMsgs((m) => [...m, b]);
        scrollDown();
      }
    } catch (e) {
      setMsgs((m) => m.filter((x) => x.id !== temp.id));
      setText(content);
      setError(e && e.isBlocked ? t('blocked') : t('chat_error'));
    } finally {
      setTyping(false);
    }
  };

  const level = (s.user && s.user.level) || levelInfo(s.user && s.user.xp).level;

  const askPhoto = async (prompt = 'a selfie just for you, flirty look, natural light') => {
    if (photoPending || !c) return;
    setScenesOpen(false);
    setError(null);
    setPhotoPending(true);
    scrollDown();
    try {
      const res = await guarded(() => api('/images/chat', { method: 'POST', body: { character_id: c.id, prompt, nsfw: true, lang: getLang() } }));
      if (res && res.message) { setMsgs((m) => [...(m || []), res.message]); scrollDown(); }
    } catch (e) {
      setError(e && e.isBlocked ? t('blocked') : t('photo_error'));
    } finally {
      setPhotoPending(false);
    }
  };

  // opened from the profile's camera button: ask for a photo once the chat has loaded
  useEffect(() => {
    if (ask === 'photo' && c && msgs && !asked.current) { asked.current = true; askPhoto(); }
  }, [ask, c, msgs]); // eslint-disable-line react-hooks/exhaustive-deps

  const listen = async (m) => {
    if (!c || !m || !m.content) return;
    if (playing === m.id) { stopVoice(); setPlaying(null); return; }
    stopVoice();
    setPlaying(m.id);
    setError(null);
    try {
      const res = await guarded(() => api('/voice/tts', { method: 'POST', body: { text: m.content, character_id: c.id } }));
      if (!res || !res.audio_id) { setPlaying(null); if (res) setError(t('voice_error')); return; }
      playVoice(res.audio_id, () => setPlaying((p) => (p === m.id ? null : p)));
    } catch {
      setPlaying(null);
      setError(t('voice_error'));
    }
  };

  const report = async (m) => {
    if (reported[m.id]) return;
    setReported((r) => ({ ...r, [m.id]: true }));
    try { await api('/reports', { method: 'POST', body: { message_id: m.id, character_id: c && c.id, content: (m.content || m.media_url || '').slice(0, 2000) } }); } catch { /* ignore */ }
  };

  const quick = (q) => {
    if (q.id === 'photo') askPhoto();
    else if (q.id === 'scene') setScenesOpen((v) => !v);
    else if (q.id === 'voice') {
      const last = [...(msgs || [])].reverse().find((m) => m.role !== 'user' && m.content && !m.media_url);
      if (last) listen(last);
    } else setText(t('roleplay_prefill'));
  };

  const back = () => (router.canGoBack() ? router.back() : router.replace('/chats'));
  const left = s.limits && s.limits.items && s.limits.items.messages ? s.limits.items.messages.left : null;

  return (
    <KeyboardAvoidingView style={styles.fill} behavior="padding">
      {/* header */}
      <CardFill style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable testID="chat-back" onPress={back} hitSlop={10} style={styles.headBtn}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </Pressable>
        <Pressable style={styles.who} onPress={() => c && router.push(`/character/${c.id}`)}>
          <View>
            <View style={styles.avatarRing}>
              <Photo uri={c && c.image} fallback={c && c.fallback_image} variant="s" radius={21} style={styles.avatar} />
            </View>
            <View style={styles.avatarDot} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={1}>{c ? c.name : ' '}</Text>
              <View style={styles.lv}><Text style={styles.lvText}>{t('lv', { n: level })}</Text></View>
            </View>
            <View style={styles.statusRow}>
              <View style={styles.statusDot} />
              <Text style={styles.status}>{typing ? t('typing') : t('online')}</Text>
            </View>
          </View>
        </Pressable>
        <Pressable testID="head-scenes" onPress={() => setScenesOpen((v) => !v)} hitSlop={8} style={styles.headBtn}>
          <Ionicons name="flame" size={21} color={scenesOpen ? C.pink4 : C.t60} />
        </Pressable>
        <Pressable testID="head-photo" onPress={() => askPhoto()} hitSlop={8} style={styles.headBtn} accessibilityLabel={t('send_photo')}>
          <Ionicons name="camera" size={21} color={C.t60} />
        </Pressable>
      </CardFill>

      {!!error && (
        <Pressable onPress={() => setError(null)} style={styles.error} testID="chat-error">
          <Ionicons name="alert-circle" size={16} color={C.red3} />
          <Text style={styles.errorText}>{error}</Text>
          <Ionicons name="close" size={14} color={C.t40} />
        </Pressable>
      )}

      {/* messages */}
      <ScrollView ref={scroller} style={{ flex: 1 }} contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scroller.current && scroller.current.scrollToEnd({ animated: false })}>
        {!msgs && <ActivityIndicator color={C.pink} style={{ marginTop: 40 }} />}
        {(msgs || []).map((m) => {
          const mine = m.role === 'user';
          const body = (
            <>
              {!!m.media_url && <Photo uri={m.media_url} fallback={c && c.image} radius={10} style={styles.media} />}
              {!!m.content && <Text style={[styles.msg, !!m.media_url && { marginTop: 8 }]}>{m.content}</Text>}
            </>
          );
          return (
            <View key={m.id} style={[styles.row, mine ? styles.right : styles.left]}>
              {mine
                ? <AccentFill style={styles.bubble}>{body}</AccentFill>
                : <View style={[styles.bubble, styles.theirs]}>{body}</View>}
              <View style={[styles.metaRow, mine && { justifyContent: 'flex-end' }]}>
                <Text style={styles.time}>{clock(m.created_at)}</Text>
                {mine && <Text style={[styles.ticks, String(m.id).startsWith('tmp-') && { color: C.t40 }]}>{String(m.id).startsWith('tmp-') ? '✓' : '✓✓'}</Text>}
                {!mine && !!m.content && !m.media_url && (
                  <Pressable testID="listen" onPress={() => listen(m)} hitSlop={8} style={styles.metaBtn}>
                    <Ionicons name={playing === m.id ? 'stop-circle' : 'play-circle'} size={15} color={playing === m.id ? C.pink4 : C.t40} />
                    <Text style={[styles.time, playing === m.id && { color: C.pink4 }]}>{playing === m.id ? t('stop') : t('listen')}</Text>
                  </Pressable>
                )}
                {!mine && (
                  <Pressable testID="report" onPress={() => report(m)} hitSlop={8}>
                    <Text style={styles.time}>{reported[m.id] ? t('reported') : t('report')}</Text>
                  </Pressable>
                )}
              </View>
            </View>
          );
        })}
        {typing && (
          <View style={[styles.row, styles.left]}>
            <View style={[styles.bubble, styles.theirs, styles.dots]}>
              <View style={styles.dotP} /><View style={[styles.dotP, { opacity: 0.7 }]} /><View style={[styles.dotP, { opacity: 0.4 }]} />
            </View>
          </View>
        )}
        {photoPending && (
          <View style={[styles.row, styles.left]}>
            <View style={[styles.bubble, styles.theirs, styles.pending]}>
              <ActivityIndicator color={C.pink4} size="small" />
              <Text style={styles.pendingText}>{t('photo_wait')}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {scenesOpen && (
        <View style={styles.scenes}>
          {SCENES.map((x) => sceneFor(x, c && c.gender)).map((sc) => {
            const locked = sc.level > level;
            return (
              <Pressable key={sc.id} testID="chat-scene" disabled={locked}
                onPress={() => askPhoto(sc.prompt)} style={[styles.sceneChip, locked && { opacity: 0.45 }]}>
                <Ionicons name={locked ? 'lock-closed' : 'play'} size={12} color={locked ? C.purple4 : C.pink4} />
                <Text style={styles.sceneChipText}>{sc.label}{locked ? ` · ${t('live_locked', { n: sc.level })}` : ''}</Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* quick actions */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.quick} keyboardShouldPersistTaps="handled">
        {QUICK.map((q) => (
          <Pressable key={q.id} testID={`quick-${q.id}`} onPress={() => quick(q)}
            disabled={q.id === 'photo' && photoPending}
            style={[styles.q, { backgroundColor: `rgba(${q.tint},0.1)`, borderColor: `rgba(${q.tint},0.3)` }]}>
            <Ionicons name={q.icon} size={15} color="#fff" />
            <Text style={styles.qText}>{t(q.key)}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {left !== null && left <= 10 && <Text style={styles.left10}>{t('left_messages', { n: left })}</Text>}

      {/* input */}
      <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <View style={styles.inputRow}>
          <TextInput
            testID="chat-input"
            value={text}
            onChangeText={setText}
            placeholder={t('type_message', { name: c ? c.name : '' })}
            placeholderTextColor={C.t30}
            style={styles.input}
            multiline
            maxLength={2000}
          />
          <Pressable testID="chat-send" onPress={send} disabled={!text.trim() || typing}
            style={[styles.sendWrap, (!text.trim() || typing) && { opacity: 0.45 }]}>
            <AccentFill style={styles.send}><Ionicons name="send" size={19} color="#fff" /></AccentFill>
          </Pressable>
        </View>
        <Signature made size={17} style={{ marginTop: 4 }} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: C.line },
  headBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  who: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatarRing: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: 'rgba(236,72,153,0.5)', alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 42, height: 42 },
  avatarDot: { position: 'absolute', right: 0, bottom: 0, width: 14, height: 14, borderRadius: 7, backgroundColor: C.green, borderWidth: 2, borderColor: C.bg },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { color: '#fff', fontSize: 16.5, fontWeight: '700', flexShrink: 1 },
  lv: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: 5, backgroundColor: 'rgba(168,85,247,0.2)' },
  lvText: { color: C.purple3, fontSize: 11, fontWeight: '600' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.green4 },
  status: { color: C.green4, fontSize: 13 },
  error: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 9, backgroundColor: 'rgba(239,68,68,0.1)', borderBottomWidth: 1, borderBottomColor: 'rgba(239,68,68,0.3)' },
  errorText: { flex: 1, color: C.red3, fontSize: 12.5 },
  list: { padding: 14, paddingBottom: 10 },
  row: { maxWidth: '82%', marginBottom: 12 },
  left: { alignSelf: 'flex-start' },
  right: { alignSelf: 'flex-end' },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18, overflow: 'hidden' },
  theirs: { backgroundColor: C.surface2 },
  media: { width: 220, height: 293 },
  msg: { color: '#fff', fontSize: 15, lineHeight: 21 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4, paddingHorizontal: 4 },
  metaBtn: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  time: { color: C.t40, fontSize: 10.5 },
  ticks: { color: C.blue, fontSize: 11 },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 14 },
  dotP: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.purple4 },
  pending: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pendingText: { color: C.t70, fontSize: 13.5, flexShrink: 1 },
  scenes: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 12, paddingBottom: 8 },
  sceneChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 14, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  sceneChipText: { color: '#fff', fontSize: 12.5 },
  quick: { paddingHorizontal: 12, gap: 8, paddingBottom: 8 },
  q: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, height: 34, borderRadius: 8, borderWidth: 1 },
  qText: { color: '#fff', fontSize: 12.5, fontWeight: '500' },
  left10: { color: C.t40, fontSize: 12, textAlign: 'center', marginBottom: 6 },
  inputBar: { paddingHorizontal: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.bg },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  input: { flex: 1, minHeight: 48, maxHeight: 120, borderRadius: R.md, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, color: '#fff', paddingHorizontal: 14, paddingTop: 12, paddingBottom: 12, fontSize: 15.5 },
  sendWrap: { width: 52, height: 48, borderRadius: R.md, overflow: 'hidden' },
  send: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
