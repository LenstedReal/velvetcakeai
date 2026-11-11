import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C } from '../theme';
import { MARK } from '../cast';
import { t } from '../i18n';

// Same order as the old site's bottom bar: Home · Live · (logo = Create) · Chats · My AI
const TABS = [
  { href: '/', icon: 'home', key: 'tab_home' },
  { href: '/live', icon: 'sparkles', key: 'tab_live', hot: true },
  { href: '/create', key: 'tab_create', create: true },
  { href: '/chats', icon: 'chatbubble-ellipses', key: 'tab_chats' },
  { href: '/me', icon: 'person', key: 'tab_me' },
];

export default function TabBar() {
  const path = usePathname();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 6) }]}>
      {TABS.map((tab) => {
        const on = path === tab.href;
        if (tab.create) {
          return (
            <Pressable key={tab.href} testID="tab-create" style={styles.item} onPress={() => router.replace(tab.href)} accessibilityLabel={t(tab.key)}>
              <View style={[styles.logoWrap, on && { borderColor: C.pink }]}>
                <Image source={MARK} style={styles.logo} resizeMode="cover" />
              </View>
              <Text style={[styles.label, { marginTop: 2 }, on && { color: C.pink4 }]} numberOfLines={1}>{t(tab.key)}</Text>
            </Pressable>
          );
        }
        return (
          <Pressable key={tab.href} testID={`tab-${tab.key}`} style={styles.item} onPress={() => router.replace(tab.href)}>
            <View>
              <Ionicons name={on ? tab.icon : `${tab.icon}-outline`} size={22} color={on ? C.pink4 : C.t50} />
              {tab.hot && <View style={styles.hot} />}
            </View>
            <Text style={[styles.label, on && { color: C.pink4 }]} numberOfLines={1}>{t(tab.key)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'flex-end', backgroundColor: 'rgba(10,10,12,0.97)', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 },
  item: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 3 },
  label: { color: C.t50, fontSize: 11.5, fontWeight: '500' },
  hot: { position: 'absolute', top: -2, right: -6, width: 8, height: 8, borderRadius: 4, backgroundColor: C.red },
  logoWrap: { width: 50, height: 50, borderRadius: 25, marginTop: -22, backgroundColor: '#000', borderWidth: 1.5, borderColor: 'rgba(236,72,153,0.5)', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  logo: { width: 50, height: 50 },
});
