import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F } from '../theme';
import { t } from '../i18n';

const TABS = [
  { href: '/', icon: 'compass', key: 'tab_discover' },
  { href: '/live', icon: 'flame', key: 'tab_live' },
  { href: '/chats', icon: 'chatbubbles', key: 'tab_chats' },
  { href: '/create', icon: 'add-circle', key: 'tab_create' },
  { href: '/me', icon: 'person-circle', key: 'tab_me' },
];

export default function TabBar() {
  const path = usePathname();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {TABS.map((tab) => {
        const on = path === tab.href;
        return (
          <Pressable key={tab.href} testID={`tab-${tab.key}`} style={styles.item} onPress={() => router.replace(tab.href)}>
            <Ionicons name={on ? tab.icon : `${tab.icon}-outline`} size={24} color={on ? C.accent : C.faint} />
            <Text style={[styles.label, on && { color: C.text }]}>{t(tab.key)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: 'rgba(14,12,17,0.97)', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 },
  item: { flex: 1, alignItems: 'center', gap: 3 },
  label: { color: C.faint, fontSize: 11, fontWeight: '600', fontFamily: F.body },
});
