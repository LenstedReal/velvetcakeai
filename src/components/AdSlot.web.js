import React from 'react';
import { View } from 'react-native';
import { AD_BANNER_HTML, AD_BANNER_HEIGHT } from '../config';

/** Banner ad in an isolated frame. Renders nothing until a banner code is set in src/config.js. */
export default function AdSlot({ style }) {
  if (!AD_BANNER_HTML) return null;
  const doc = `<!doctype html><html><body style="margin:0;background:#0A0A0C;display:flex;justify-content:center">${AD_BANNER_HTML}</body></html>`;
  return (
    <View style={[{ height: AD_BANNER_HEIGHT, marginHorizontal: 16, borderRadius: 12, overflow: 'hidden' }, style]}>
      {React.createElement('iframe', {
        title: 'ad', srcDoc: doc, scrolling: 'no',
        sandbox: 'allow-scripts allow-popups allow-popups-to-escape-sandbox',
        style: { border: 0, width: '100%', height: AD_BANNER_HEIGHT },
      })}
    </View>
  );
}
