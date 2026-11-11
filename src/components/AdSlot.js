import React, { useMemo, useRef, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { C } from '../theme';
import { t } from '../i18n';
import { useSession } from '../session';

// Tells the app whether the ad network actually delivered a banner, so an
// unfilled slot can be hidden instead of leaving an empty box.
const PROBE = `
(function () {
  function report() {
    try {
      var el = document.querySelector('ins');
      var filled = (el && el.offsetHeight > 20) || document.querySelectorAll('iframe,img,video').length > 0;
      window.ReactNativeWebView.postMessage(filled ? 'filled' : 'empty');
    } catch (e) {}
  }
  setTimeout(report, 4000);
  setTimeout(report, 10000);
})();
true;`;

/**
 * Banner ad (ExoClick) inside an isolated web view. The banner code comes from the
 * server (GET /api/config), so it can be changed or switched off without a new APK.
 * Taps on the ad open in the phone's browser, never inside the app.
 */
export default function AdSlot({ style }) {
  const s = useSession();
  const ad = s.config && s.config.ads;
  const [state, setState] = useState('loading'); // loading | filled | empty
  const empties = useRef(0);
  const html = useMemo(() => (ad && ad.html
    ? `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"><style>html,body{margin:0;padding:0;background:#0A0A0C;overflow:hidden}body{display:flex;justify-content:center}</style></head><body>${ad.html}</body></html>`
    : null), [ad && ad.html]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ad || !ad.enabled || !html || state === 'empty') return null;
  const width = ad.width || 300;
  const height = ad.height || 250;
  const base = ad.base_url || 'https://velvetcakeai.vercel.app/';
  return (
    <View style={[styles.wrap, style]} testID="ad-slot">
      <Text style={styles.tag}>{t('ad')}</Text>
      <View style={[styles.frame, { width, height }]}>
        <WebView
          originWhitelist={['*']}
          source={{ html, baseUrl: base }}
          style={styles.web}
          javaScriptEnabled
          domStorageEnabled
          scrollEnabled={false}
          overScrollMode="never"
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
          setSupportMultipleWindows={false}
          injectedJavaScript={PROBE}
          onMessage={(e) => {
            const m = e.nativeEvent.data;
            if (m === 'filled') { empties.current = 0; setState('filled'); }
            // hide the slot only when both checks (4 s and 10 s) found nothing
            else if (m === 'empty') { empties.current += 1; if (empties.current >= 2) setState((cur) => (cur === 'filled' ? cur : 'empty')); }
          }}
          onError={() => setState('empty')}
          onShouldStartLoadWithRequest={(req) => {
            const url = req.url || '';
            // the banner itself and the frames inside it load normally
            if (!url || url === base || url.startsWith('about:') || url.startsWith('data:') || req.isTopFrame === false) return true;
            if (/^https?:\/\//i.test(url)) Linking.openURL(url).catch(() => {});
            return false;
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  tag: { color: C.t30, fontSize: 10, letterSpacing: 1, marginBottom: 4 },
  frame: { borderRadius: 12, overflow: 'hidden', backgroundColor: C.surface },
  web: { flex: 1, backgroundColor: 'transparent' },
});
