import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { LEGAL, UPDATED } from '../../src/legal';
import { getLang, t } from '../../src/i18n';
import { C, PAD } from '../../src/theme';
import Signature from '../../src/components/Signature';
import LangSwitch from '../../src/components/LangSwitch';
import { BackBar } from '../../src/components/UI';

export default function LegalScreen() {
  const { kind } = useLocalSearchParams();
  const lang = getLang();
  const docs = LEGAL[lang] || LEGAL.en;
  const page = docs[kind] || docs.privacy;
  return (
    <View style={styles.fill}>
      <BackBar right={<LangSwitch />} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: PAD + 4, paddingTop: 8, paddingBottom: 50 }}>
        <Text style={styles.title}>{page.title}</Text>
        <Text style={styles.updated}>{t('updated', { date: UPDATED[lang] || UPDATED.en })}</Text>
        {page.sections.map((s) => (
          <View key={s.h} style={{ marginTop: 22 }}>
            <Text style={styles.h}>{s.h}</Text>
            <Text style={styles.body}>{s.body}</Text>
          </View>
        ))}
        <Signature made style={{ marginTop: 34 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  title: { color: '#fff', fontSize: 28, fontWeight: '800', lineHeight: 34 },
  updated: { color: C.t40, fontSize: 13, marginTop: 6 },
  h: { color: '#fff', fontSize: 17, fontWeight: '700', lineHeight: 23 },
  body: { color: C.t70, fontSize: 15, lineHeight: 23, marginTop: 6 },
});
