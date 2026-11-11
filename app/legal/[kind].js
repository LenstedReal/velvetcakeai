import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LEGAL, UPDATED } from '../../src/legal';
import { getLang, t } from '../../src/i18n';
import { C, F } from '../../src/theme';
import { IconButton, Title } from '../../src/components/UI';
import LangSwitch from '../../src/components/LangSwitch';

export default function LegalScreen() {
  const { kind } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const lang = getLang();
  const docs = LEGAL[lang] || LEGAL.en;
  const page = docs[kind] || docs.privacy;
  return (
    <View style={styles.fill}>
      <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
        <IconButton icon="chevron-back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={{ backgroundColor: 'transparent' }} />
        <LangSwitch />
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 50 }}>
        <Title>{page.title}</Title>
        <Text style={styles.updated}>{t('updated', { date: UPDATED[lang] || UPDATED.en })}</Text>
        {page.sections.map((s) => (
          <View key={s.h} style={{ marginTop: 22 }}>
            <Text style={styles.h}>{s.h}</Text>
            <Text style={styles.body}>{s.body}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: C.line },
  updated: { color: C.faint, fontSize: 13, marginTop: 6, fontFamily: F.body },
  h: { color: C.text, fontSize: 17, fontWeight: '700', fontFamily: F.body, marginBottom: 6 },
  body: { color: C.sub, fontSize: 15, lineHeight: 23, fontFamily: F.body },
});
