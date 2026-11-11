import React from 'react';
import { Linking, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { AD_BANNER_HTML, AD_BANNER_HEIGHT } from '../config';

/** Banner ad in an isolated web view. Renders nothing until a banner code is set in src/config.js. */
export default function AdSlot({ style }) {
  if (!AD_BANNER_HTML) return null;
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#0A0A0C;display:flex;justify-content:center">${AD_BANNER_HTML}</body></html>`;
  return (
    <View style={[{ height: AD_BANNER_HEIGHT, marginHorizontal: 16, borderRadius: 12, overflow: 'hidden' }, style]}>
      <WebView
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://velvetcakeai.vercel.app' }}
        style={{ backgroundColor: '#0A0A0C' }}
        scrollEnabled={false}
        javaScriptEnabled
        setSupportMultipleWindows={false}
        onShouldStartLoadWithRequest={(req) => {
          // taps on the ad open in the phone's browser, never inside the app
          if (req.navigationType === 'click' || (req.url && !req.url.startsWith('about:') && req.isTopFrame && req.url !== 'https://velvetcakeai.vercel.app/')) {
            Linking.openURL(req.url).catch(() => {});
            return false;
          }
          return true;
        }}
      />
    </View>
  );
}
