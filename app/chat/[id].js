import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/api';
import { getLang, levelInfo, SCENES, sceneFor, t } from '../../src/i18n';
import { useGuarded, useSession } from '../../src/session';
import { C, F, R } from '../../src/theme';
import Photo from '../../src/components/Photo';
import { Dot, IconButton } from '../../src/components/UI';

const clock = (iso) => {
  const d = iso ? new Date(iso) : new Date();
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString(getLang() === 'tr' ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit' });
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export default function ChatScreen() {
  const { id, text: prefill } = useLocalSearchParams();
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
  const scroller = useRef(null);
  const audio = useRef(null);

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
    return () => { alive = false; if (audio.current) audio.current.pause(); };
  }, [id]);

  const scrollDown = useCallback(() => { setTimeout(() => scroller.current && scroller.current.scrollToEnd({ animated: true }), 30); }, []);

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
      setMsgs((m) => m.map((x) => (x.id === temp.id ? res.user_message : x)));
      const bubbles = res.assistant_messages || [];
      const failed = bubbles.length === 1 && /^Chat is not configured/.test(bubbles[0].content);
      if (failed) { setError(t('not_configured')); return; }
      for (const b of bubbles) {
        await wait(Math.min(2200, Math.max(700, b.content.length * 22)));
        setMsgs((m) => [...m, b]);
        scrollDown();
      }
    } catch {
      setMsgs((m) => m.filter((x) => x.id !== temp.id));
      setText(content);
      setError(t('chat_error'));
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
      const res = await guarded(() => api('/images/chat', { method: 'POST', body: { character_id: c.id, prompt, nsfw: true } }));
      if (res && res.message) { setMsgs((m) => [...m, res.message]); scrollDown(); }
    } catch (e) {
      setError(e && e.isBlocked ? t('blocked') : t('photo_error'));
    } finally {
      setPhotoPending(false);
    }
  };

  const listen = async (m) => {
    if (Platform.OS !== 'web') return;
    if (audio.current) { audio.current.pause(); audio.current = null; }
    if (playing === m.id) { setPlaying(null); return; }
    setPlaying(m.id);
    try {
      const res = await guarded(() => api('/voice/tts', { method: 'POST', body: { text: m.content, character_id: c.id } }));
      if (!res) { setPlaying(null); return; }
      const a = new window.Audio(`data:${res.mime};base64,${res.audio_b64}`);
      audio.current = a;
      a.onended = () => setPlaying(null);
      await a.play();
    } catch {
      setPlaying(null);
      setError(t('voice_error'));
    }
  };

  const [reported, setReported] = useState({});
  const report = async (m) => {
    if (reported[m.id]) return;
    setReported((r) => ({ ...r, [m.id]: true }));
    try { await api('/reports', { method: 'POST', body: { message_id: m.id, character_id: c && c.id, content: (m.content || m.media_url || '').slice(0, 2000) } }); } catch { /* ignore */ }
  };

  const back = () => (router.canGoBack() ? router.back() : router.replace('/chats'));
  const left = s.limits && s.limits.items && s.limits.items.messages ? s.limits.items.messages.left : null;

  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <IconButton icon="chevron-back" onPress={back} testID="chat-back" style={{ backgroundColor: 'transparent' }} />
        <Pressable style={styles.who} onPress={() => c && router.push(`/character/${c.id}`)}>
          <Photo uri={c && c.image} fallback={c && c.fallback_image} radius={21} style={styles.avatar} />
          <View style={{ flex: 1 }}>
            <Text style={styles.name} numberOfLines={1}>{c ? c.name : ' '}</Text>
            <View style={styles.statusRow}>
              {typing ? <Text style={[styles.status, { color: C.accent }]}>{t('typing')}</Text>
                : <><Dot size={7} /><Text style={styles.status}>{t('online')}</Text></>}
            </View>
          </View>
        </Pressable>
      </View>

      <ScrollView ref={scroller} style={{ flex: 1 }} contentContainerStyle={styles.list}
        onContentSizeChange={() => scroller.current && scroller.current.scrollToEnd({ animated: false })}>
        {!msgs && <ActivityIndicator color={C.accent} style={{ marginTop: 40 }} />}
        {(msgs || []).map((m) => {
          const mine = m.role === 'user';
          return (
            <View key={m.id} style={[styles.row, mine ? styles.right : styles.left]}>
              <View style={[styles.bubble, mine ? styles.mine : styles.theirs, m.media_url && styles.mediaBubble]}>
                {!!m.media_url && <Photo uri={m.media_url} fallback={c && c.image} radius={R.md} style={styles.media} />}
                {!!m.content && <Text style={[styles.msg, m.media_url && { paddingHorizontal: 10, paddingTop: 8 }]}>{m.content}</Text>}
              </View>
              <View style={[styles.metaRow, mine && { justifyContent: 'flex-end' }]}>
                <Text style={styles.time}>{clock(m.created_at)}</Text>
                {!mine && (
                  <Pressable testID="report" onPress={() => report(m)} hitSlop={8}>
                    <Text style={styles.time}>{reported[m.id] ? t('reported') : t('report')}</Text>
                  </Pressable>
                )}
                {!mine && !m.media_url && Platform.OS === 'web' && (
                  <Pressable onPress={() => listen(m)} hitSlop={8} style={styles.listen}>
                    <Ionicons name={playing === m.id ? 'stop-circle' : 'play-circle'} size={16} color={C.faint} />
                    <Text style={styles.time}>{t('listen')}</Text>
                  </Pressable>
                )}
              </View>
            </View>
          );
        })}
        {typing && (
          <View style={[styles.row, styles.left]}>
            <View style={[styles.bubble, styles.theirs, styles.dots]}>
              <Text style={styles.dotsText}>• • •</Text>
            </View>
          </View>
        )}
        {photoPending && (
          <View style={[styles.row, styles.left]}>
            <View style={[styles.bubble, styles.theirs, styles.pending]}>
              <ActivityIndicator color={C.accent} size="small" />
              <Text style={styles.pendingText}>{t('photo_wait', { name: c ? c.name : '' })}</Text>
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
                <Ionicons name={locked ? 'lock-closed' : 'flame'} size={13} color={locked ? C.faint : C.accent} />
                <Text style={styles.sceneChipText}>{sc.label}{locked ? ` · ${t('live_locked', { n: sc.level })}` : ''}</Text>
              </Pressable>
            );
          })}
        </View>
      )}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quick}>
        <Pressable testID="quick-photo" onPress={() => askPhoto()} style={styles.q}><Ionicons name="camera" size={15} color={C.accent} /><Text style={styles.qText}>{t('quick_photo')}</Text></Pressable>
        <Pressable testID="quick-scene" onPress={() => setScenesOpen((v) => !v)} style={[styles.q, scenesOpen && { borderColor: C.accent }]}><Ionicons name="flame" size={15} color={C.accent} /><Text style={styles.qText}>{t('quick_scene')}</Text></Pressable>
        {Platform.OS === 'web' && (
          <Pressable testID="quick-voice" onPress={() => { const last = [...(msgs || [])].reverse().find((m) => m.role !== 'user' && m.content && !m.media_url); if (last) listen(last); }} style={styles.q}>
            <Ionicons name="mic" size={15} color={C.accent} /><Text style={styles.qText}>{t('quick_voice')}</Text>
          </Pressable>
        )}
        <Pressable testID="quick-roleplay" onPress={() => setText(t('roleplay_prefill'))} style={styles.q}><Ionicons name="sparkles" size={15} color={C.accent} /><Text style={styles.qText}>{t('quick_roleplay')}</Text></Pressable>
      </ScrollView>

      {!!error && (
        <Pressable onPress={() => setError(null)} style={styles.error}><Text style={styles.errorText}>{error}</Text></Pressable>
      )}
      {left !== null && left <= 10 && <Text style={styles.left10}>{t('left_messages', { n: left })}</Text>}

      <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <Pressable testID="ask-photo" onPress={() => askPhoto()} disabled={photoPending} style={styles.round} accessibilityLabel={t('send_photo')}>
          <Ionicons name="camera" size={21} color={C.text} />
        </Pressable>
        <TextInput
          testID="chat-input"
          value={text}
          onChangeText={setText}
          placeholder={t('type_message', { name: c ? c.name : '' })}
          placeholderTextColor={C.faint}
          style={styles.input}
          multiline
          maxLength={2000}
          onKeyPress={(e) => {
            if (Platform.OS === 'web' && e.nativeEvent.key === 'Enter' && !e.nativeEvent.shiftKey) { e.preventDefault(); send(); }
          }}
        />
        <Pressable testID="chat-send" onPress={send} disabled={!text.trim() || typing}
          style={[styles.round, styles.sendBtn, (!text.trim() || typing) && { opacity: 0.4 }]}>
          <Ionicons name="arrow-up" size={22} color="#fff" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: C.line, backgroundColor: 'rgba(10,10,12,0.98)' },
  who: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 42, height: 42 },
  name: { color: C.text, fontSize: 17, fontWeight: '700', fontFamily: F.body },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 1 },
  status: { color: C.faint, fontSize: 12, fontFamily: F.body },
  list: { padding: 14, paddingBottom: 8, gap: 4 },
  row: { maxWidth: '82%', marginBottom: 6 },
  left: { alignSelf: 'flex-start' },
  right: { alignSelf: 'flex-end' },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20 },
  mine: { backgroundColor: C.accent, borderBottomRightRadius: 6 },
  theirs: { backgroundColor: C.surface2, borderBottomLeftRadius: 6 },
  mediaBubble: { padding: 4, paddingBottom: 8 },
  media: { width: 230, height: 300 },
  msg: { color: C.text, fontSize: 15.5, lineHeight: 22, fontFamily: F.body },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 3, paddingHorizontal: 6 },
  time: { color: C.faint, fontSize: 11, fontFamily: F.body },
  listen: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  dots: { paddingVertical: 8 },
  dotsText: { color: C.sub, fontSize: 18, letterSpacing: 2 },
  pending: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pendingText: { color: C.sub, fontSize: 14, fontFamily: F.body },
  quick: { paddingHorizontal: 12, gap: 8, paddingBottom: 8 },
  q: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, height: 32, borderRadius: 16, backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
  qText: { color: C.text, fontSize: 13, fontWeight: '600', fontFamily: F.body },
  scenes: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 12, paddingBottom: 8 },
  sceneChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 14, backgroundColor: C.surface2 },
  sceneChipText: { color: C.text, fontSize: 12.5, fontFamily: F.body },
  error: { marginHorizontal: 14, marginBottom: 6, padding: 10, borderRadius: 12, backgroundColor: 'rgba(255,107,107,0.12)' },
  errorText: { color: '#FFB4B4', fontSize: 13, textAlign: 'center', fontFamily: F.body },
  left10: { color: C.faint, fontSize: 12, textAlign: 'center', marginBottom: 6, fontFamily: F.body },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: 'rgba(10,10,12,0.98)' },
  round: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface2 },
  sendBtn: { backgroundColor: C.accent },
  input: { flex: 1, minHeight: 42, maxHeight: 120, borderRadius: 21, backgroundColor: C.surface2, color: C.text, paddingHorizontal: 16, paddingTop: 11, paddingBottom: 11, fontSize: 15.5, fontFamily: F.body, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : null) },
});
