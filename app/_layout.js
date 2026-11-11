import React, { useEffect } from 'react';
import { ActivityIndicator, Image, Platform, StyleSheet, Text, View } from 'react-native';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from '../src/session';
import Frame from '../src/components/Frame';
import AgeGate from '../src/components/AgeGate';
import LimitSheet from '../src/components/LimitSheet';
import { Button } from '../src/components/UI';
import { C, F } from '../src/theme';
import { t } from '../src/i18n';

function Overlays() {
  const s = useSession();
  const path = usePathname() || '/';
  if (!s.ageOk && !path.startsWith('/legal')) return <View style={StyleSheet.absoluteFill}><AgeGate /></View>;
  if (!s.ready) {
    return (
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Image source={require('../assets/mark.jpg')} style={styles.logo} />
        <ActivityIndicator color={C.accent} style={{ marginTop: 24 }} />
      </View>
    );
  }
  if (s.error && !path.startsWith('/legal')) {
    return (
      <View style={[StyleSheet.absoluteFill, styles.center, { padding: 30 }]}>
        <Text style={styles.err}>{t('offline')}</Text>
        <Button title={t('retry')} onPress={s.retry} style={{ marginTop: 20, alignSelf: 'stretch' }} />
      </View>
    );
  }
  return <LimitSheet />;
}

function useWebShell() {
  useEffect(() => {
    if (Platform.OS !== 'web' || document.getElementById('velvet-fonts')) return;
    const l = document.createElement('link');
    l.id = 'velvet-fonts';
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,500&display=swap';
    document.head.appendChild(l);
    document.title = 'Velvet Cake AI';
    document.documentElement.style.background = '#050406';
    document.body.style.background = '#050406';
    let m = document.querySelector('meta[name="theme-color"]');
    if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); }
    m.content = '#0B090D';
  }, []);
}

export default function RootLayout() {
  useWebShell();
  return (
    <SafeAreaProvider>
      <SessionProvider>
        <StatusBar style="light" />
        <Frame>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'slide_from_right' }} />
          <Overlays />
        </Frame>
      </SessionProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: { backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 120, height: 120, borderRadius: 28 },
  err: { color: C.text, fontSize: 17, textAlign: 'center', fontFamily: F.body, lineHeight: 24 },
});
