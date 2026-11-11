import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, R } from '../theme';
import { getLang } from '../i18n';
import { AccentFill, Tint } from './Gradient';

/** Pink → purple button, the main call to action of the old site. */
export function Button({ title, onPress, icon, variant = 'primary', disabled, loading, style, testID, small, round }) {
  const h = small ? 40 : 54;
  const radius = round ? h / 2 : R.md;
  const content = (
    <View style={[styles.btnInner, small && { paddingHorizontal: 14 }]}>
      {loading ? <ActivityIndicator color="#fff" size="small" /> : icon ? <Ionicons name={icon} size={small ? 15 : 19} color="#fff" /> : null}
      <Text style={[styles.btnText, small && { fontSize: 13.5 }]} numberOfLines={1}>{title}</Text>
    </View>
  );
  return (
    <Pressable testID={testID} onPress={onPress} disabled={disabled || loading}
      style={({ pressed }) => [
        { height: h, borderRadius: radius, overflow: 'hidden', opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        variant === 'outline' && styles.outline,
        variant === 'soft' && styles.soft,
        style,
      ]}>
      {variant === 'primary' ? <AccentFill style={{ flex: 1 }}>{content}</AccentFill> : content}
    </Pressable>
  );
}

/** Emerald "100% FREE" pill. */
export function FreeBadge({ label, extra, style, small }) {
  return (
    <View style={[styles.free, small && { paddingHorizontal: 8, paddingVertical: 2 }, style]}>
      {!small && <Ionicons name="sparkles" size={13} color={C.emerald} />}
      <Text style={[styles.freeText, small && { fontSize: 10.5 }]}>{label}</Text>
      {!!extra && <Text style={styles.freeExtra}>• {extra}</Text>}
    </View>
  );
}

/** Pink/purple pill used above the hero title. */
export function PinkBadge({ label, extra, style }) {
  return (
    <Tint strong style={[styles.pinkBadge, style]}>
      <Ionicons name="sparkles" size={13} color={C.pink4} />
      <Text style={styles.pinkBadgeText}>{label}</Text>
      {!!extra && <Text style={styles.freeExtra}>• {extra}</Text>}
    </Tint>
  );
}

/** Filter pill. */
export function Chip({ label, active, onPress, dot, small, testID }) {
  return (
    <Pressable testID={testID} onPress={onPress} style={[styles.chip, small && styles.chipSmall, active && styles.chipOn]}>
      {!!dot && <View style={[styles.chipDot, { backgroundColor: dot }]} />}
      <Text style={[styles.chipText, small && { fontSize: 12.5 }, active && { color: C.pink4 }]}>{label}</Text>
    </Pressable>
  );
}

export function Tag({ label, tone = 'pink', small }) {
  const pink = tone === 'pink';
  return (
    <View style={[styles.tag, small && styles.tagSmall, {
      backgroundColor: pink ? 'rgba(236,72,153,0.2)' : 'rgba(168,85,247,0.2)',
      borderColor: small ? 'transparent' : pink ? 'rgba(236,72,153,0.3)' : 'rgba(168,85,247,0.3)',
    }]}>
      <Text numberOfLines={1} style={[styles.tagText, small && { fontSize: 11.5 }, { color: pink ? C.pink3 : C.purple3 }]}>{label}</Text>
    </View>
  );
}

/** Green "online" dot. */
export function Dot({ size = 9, border = true }) {
  return <View style={{ width: size, height: size, borderRadius: size, backgroundColor: C.green, borderWidth: border ? 2 : 0, borderColor: C.bg }} />;
}

/** Red LIVE badge. */
export function LiveBadge({ label = 'LIVE', round }) {
  return (
    <View style={[styles.live, round && { borderRadius: 12, paddingHorizontal: 10 }]}>
      <View style={styles.liveDot} />
      <Text style={styles.liveText}>{label}</Text>
    </View>
  );
}

/** Progress bar with the pink → purple fill. */
export function Bar({ pct = 0, height = 6, style }) {
  const p = Math.max(0, Math.min(1, pct || 0));
  return (
    <View style={[{ height, borderRadius: height, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' }, style]}>
      <AccentFill style={{ width: `${p * 100}%`, height }} />
    </View>
  );
}

/** Big page title: white first part, pink second part (the old gradient headline). */
export function Headline({ a, b, size = 32, center, style }) {
  return (
    <Text style={[styles.headline, { fontSize: size, lineHeight: Math.round(size * 1.2) }, center && { textAlign: 'center' }, style]}>
      {a}{b ? ' ' : ''}{!!b && <Text style={{ color: C.pink4 }}>{b}</Text>}
    </Text>
  );
}

/** Small upper-case label. Upper-cased in JS so Turkish gets İ/I right. */
export function Label({ children, style }) {
  const txt = typeof children === 'string' ? children.toLocaleUpperCase(getLang() === 'tr' ? 'tr-TR' : 'en-US') : children;
  return <Text style={[styles.label, style]}>{txt}</Text>;
}

export function IconButton({ icon, onPress, style, size = 22, color = '#fff', testID, label }) {
  return (
    <Pressable testID={testID} onPress={onPress} hitSlop={10} accessibilityLabel={label}
      style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.7 : 1 }, style]}>
      <Ionicons name={icon} size={size} color={color} />
    </Pressable>
  );
}

/** Top bar of the inner pages: back arrow on the left, optional content on the right. */
export function BackBar({ onBack, right, fallback = '/' }) {
  const insets = useSafeAreaInsets();
  const back = onBack || (() => (router.canGoBack() ? router.back() : router.replace(fallback)));
  return (
    <View style={[styles.backBar, { paddingTop: insets.top + 6 }]}>
      <IconButton icon="chevron-back" onPress={back} testID="back" style={{ backgroundColor: 'rgba(255,255,255,0.06)' }} />
      <View style={{ flex: 1 }} />
      {right}
    </View>
  );
}

/** Centered page intro used by Roleplay / Roulette / Studio, as on the old site. */
export function PageIntro({ badge, a, b, sub }) {
  return (
    <View style={{ alignItems: 'center', marginBottom: 22 }}>
      {!!badge && <FreeBadge label={badge} style={{ marginBottom: 12 }} />}
      <Headline a={a} b={b} size={34} center />
      {!!sub && <Text style={styles.introSub}>{sub}</Text>}
    </View>
  );
}

/** Panel with the translucent white background of the old site. */
export function Panel({ children, style }) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  btnInner: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 20 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  outline: { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  soft: { backgroundColor: 'rgba(236,72,153,0.14)', borderWidth: 1, borderColor: 'rgba(236,72,153,0.3)' },
  free: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 5, borderRadius: R.full, backgroundColor: 'rgba(16,185,129,0.2)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.3)' },
  freeText: { color: C.emerald, fontSize: 12.5, fontWeight: '800' },
  freeExtra: { color: C.t50, fontSize: 12.5 },
  pinkBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: R.full, borderWidth: 1, borderColor: 'rgba(236,72,153,0.3)', overflow: 'hidden' },
  pinkBadgeText: { color: C.pink4, fontSize: 12.5, fontWeight: '700' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 16, height: 38, borderRadius: 19, backgroundColor: C.surface, borderWidth: 1, borderColor: 'transparent' },
  chipSmall: { height: 32, paddingHorizontal: 12 },
  chipOn: { backgroundColor: 'rgba(236,72,153,0.2)', borderColor: 'rgba(236,72,153,0.3)' },
  chipDot: { width: 8, height: 8, borderRadius: 4 },
  chipText: { color: C.t60, fontSize: 14, fontWeight: '600' },
  tag: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: R.full, borderWidth: 1 },
  tagSmall: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5, flexShrink: 1 },
  tagText: { fontSize: 13.5, fontWeight: '500' },
  live: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.red, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 5 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#fff' },
  liveText: { color: '#fff', fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  headline: { color: '#fff', fontWeight: '800' },
  label: { color: C.t50, fontSize: 11.5, fontWeight: '700', letterSpacing: 1.2 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  backBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 6, backgroundColor: C.bg },
  introSub: { color: C.t60, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 10, paddingHorizontal: 8 },
  panel: { backgroundColor: C.surface, borderRadius: R.lg, borderWidth: 1, borderColor: C.line, padding: 16 },
});
