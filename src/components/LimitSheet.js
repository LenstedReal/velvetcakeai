import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, F, R } from '../theme';
import { t } from '../i18n';
import { useSession } from '../session';
import { Button } from './UI';

export function refillText(resetAt) {
  const secs = Math.max(0, Math.floor(resetAt - Date.now() / 1000));
  return t('refills_in', { h: Math.floor(secs / 3600), m: Math.floor((secs % 3600) / 60) });
}

export default function LimitSheet() {
  const s = useSession();
  const hit = s.limitHit;
  const [, tick] = useState(0);
  useEffect(() => {
    if (!hit) return undefined;
    const id = setInterval(() => tick((x) => x + 1), 30000);
    return () => clearInterval(id);
  }, [hit]);
  if (!hit) return null;
  return (
    <Modal transparent animationType="fade" visible onRequestClose={s.hideLimit}>
      <Pressable style={styles.backdrop} onPress={s.hideLimit}>
        <Pressable style={styles.sheet} onPress={() => {}} testID="limit-sheet">
          <View style={styles.icon}><Ionicons name="hourglass-outline" size={26} color={C.gold} /></View>
          <Text style={styles.title}>{t('limit_title')}</Text>
          <Text style={styles.strong}>{t(`limit_${hit.kind}`, { limit: hit.limit })}</Text>
          <Text style={styles.body}>{t('limit_body', { when: refillText(hit.reset_at) })}</Text>
          <Button title={t('ok')} onPress={s.hideLimit} style={{ marginTop: 20, alignSelf: 'stretch' }} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end', alignItems: 'center' },
  sheet: { width: '100%', maxWidth: 480, backgroundColor: C.surface, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, padding: 26, paddingBottom: 34, alignItems: 'center', borderWidth: 1, borderColor: C.line },
  icon: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(233,196,138,0.12)', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  title: { color: C.text, fontSize: 24, fontFamily: F.display, fontWeight: '700', textAlign: 'center' },
  strong: { color: C.text, fontSize: 15, marginTop: 10, textAlign: 'center', fontFamily: F.body, fontWeight: '600' },
  body: { color: C.sub, fontSize: 14, lineHeight: 21, marginTop: 8, textAlign: 'center', fontFamily: F.body },
});
