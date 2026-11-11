import React, { useEffect } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from '../src/session';
import { FontProvider } from '../src/fonts';
import AgeGate from '../src/components/AgeGate';
import LimitSheet from '../src/components/LimitSheet';
import Signature from '../src/components/Signature';
import { Button } from '../src/components/UI';
import { MARK } from '../src/cast';
import { C } from '../src/theme';
import { t } from '../src/i18n';

// Shown only when start-up is slow (the server sleeps when nobody uses it).
function Waking() {
  const [slow, setSlow] = React.useState(false);
  useEffect(() => { const id = setTimeout(() => setSlow(true), 5000); return () => clearTimeout(id); }, []);
  return slow ? <Text style={styles.waking}>{t('waking')}</Text> : null;
}

function Overlays() {
  const s = useSession();
  const path = usePathname() || '/';
  const legal = path.startsWith('/legal');
  if (!s.ageOk && !legal) return <View style={styles.cover}><AgeGate /></View>;
  if (!s.ready) {
    return (
      <View style={[styles.cover, styles.center]}>
        <Image source={MARK} style={styles.logo} resizeMode="cover" />
        <Text style={styles.brand}>VELVET CAKE AI</Text>
        <Signature size={26} />
        <ActivityIndicator color={C.pink} style={{ marginTop: 26 }} />
        <Waking />
      </View>
    );
  }
  if (s.error && !legal) {
    return (
      <View style={[styles.cover, styles.center, { padding: 30 }]}>
        <Text style={styles.err}>{t('offline')}</Text>
        <Button title={t('retry')} onPress={s.retry} style={{ marginTop: 20, alignSelf: 'stretch' }} />
      </View>
    );
  }
  return <LimitSheet />;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <FontProvider>
        <SessionProvider>
          <StatusBar style="light" />
          <View style={styles.root}>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'slide_from_right' }} />
            <Overlays />
          </View>
        </SessionProvider>
      </FontProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  cover: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: C.bg },
  center: { alignItems: 'center', justifyContent: 'center' },
  logo: { width: 116, height: 116, borderRadius: 27 },
  brand: { color: C.pink3, fontSize: 21, fontWeight: '800', letterSpacing: 2.5, marginTop: 16 },
  waking: { color: C.t60, fontSize: 14, textAlign: 'center', marginTop: 18, paddingHorizontal: 40, lineHeight: 20 },
  err: { color: '#fff', fontSize: 17, textAlign: 'center', lineHeight: 24 },
});
