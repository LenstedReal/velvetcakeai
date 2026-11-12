import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { C } from '../theme';
import { t } from '../i18n';
import { useSession } from '../session';

const LOADED = new Set();

/**
 * Web version of the banner: the ad tag from GET /api/config is placed straight
 * into the page (the site itself is the approved ad site). Hidden when the
 * network sends nothing.
 */
export default function AdSlot({ style }) {
  const s = useSession();
  const ad = s.config && s.config.ads;
  const box = useRef(null);
  const [empty, setEmpty] = useState(false);
  const html = ad && ad.enabled ? ad.html : '';

  useEffect(() => {
    const el = box.current;
    if (!el || !html || typeof document === 'undefined') return undefined;
    el.innerHTML = '';
    const tpl = document.createElement('div');
    tpl.innerHTML = html;
    Array.from(tpl.childNodes).forEach((node) => {
      if (node.nodeName !== 'SCRIPT') { el.appendChild(node.cloneNode(true)); return; }
      const src = node.getAttribute('src');
      if (src && LOADED.has(src)) return; // the network script only needs to load once
      const sc = document.createElement('script');
      Array.from(node.attributes).forEach((a) => sc.setAttribute(a.name, a.value));
      if (src) LOADED.add(src); else sc.text = node.textContent;
      el.appendChild(sc);
    });
    const check = setTimeout(() => {
      const filled = el.querySelector('iframe,img,video') || (el.querySelector('ins') && el.querySelector('ins').offsetHeight > 20);
      if (!filled) setEmpty(true);
    }, 10000);
    return () => { clearTimeout(check); el.innerHTML = ''; };
  }, [html]);

  if (!html || empty) return null;
  const width = ad.width || 300;
  const height = ad.height || 250;
  return (
    <View style={[styles.wrap, style]} testID="ad-slot">
      <Text style={styles.tag}>{t('ad')}</Text>
      <View style={[styles.frame, { width, height }]}>
        {React.createElement('div', { ref: box, style: { width, height, display: 'flex', justifyContent: 'center', overflow: 'hidden' } })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  tag: { color: C.t30, fontSize: 10, letterSpacing: 1, marginBottom: 4 },
  frame: { borderRadius: 12, overflow: 'hidden', backgroundColor: C.surface, maxWidth: '100%' },
});
