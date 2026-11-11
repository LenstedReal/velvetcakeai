import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, F, R } from '../theme';
import { getLang } from '../i18n';
import { AccentFill } from './Gradient';

export function Button({ title, onPress, icon, variant = 'primary', disabled, loading, style, testID }) {
  const content = (
    <View style={styles.btnInner}>
      {loading ? <ActivityIndicator color="#fff" /> : icon ? <Ionicons name={icon} size={18} color="#fff" /> : null}
      <Text style={styles.btnText}>{title}</Text>
    </View>
  );
  return (
    <Pressable testID={testID} onPress={onPress} disabled={disabled || loading}
      style={({ pressed }) => [styles.btn, variant !== 'primary' && styles.ghost, { opacity: disabled ? 0.45 : pressed ? 0.85 : 1 }, style]}>
      {variant === 'primary' ? <AccentFill style={styles.fill}>{content}</AccentFill> : content}
    </Pressable>
  );
}

export function Chip({ label, active, onPress, small }) {
  return (
    <Pressable onPress={onPress}
      style={[styles.chip, small && styles.chipSmall, active && styles.chipOn]}>
      <Text style={[styles.chipText, small && { fontSize: 12 }, active && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

export function Tag({ label }) {
  return <View style={styles.tag}><Text style={styles.tagText}>{label}</Text></View>;
}

export function Dot({ size = 9 }) {
  return <View style={{ width: size, height: size, borderRadius: size, backgroundColor: C.online, borderWidth: 2, borderColor: C.bg }} />;
}

export function Title({ children, style }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function Label({ children, style }) {
  // upper-case in JS so Turkish gets İ/I right
  const txt = typeof children === 'string' ? children.toLocaleUpperCase(getLang() === 'tr' ? 'tr-TR' : 'en-US') : children;
  return <Text style={[styles.label, style]}>{txt}</Text>;
}

export function IconButton({ icon, onPress, style, size = 22, testID }) {
  return (
    <Pressable testID={testID} onPress={onPress} hitSlop={10}
      style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.7 : 1 }, style]}>
      <Ionicons name={icon} size={size} color={C.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { height: 52, borderRadius: R.lg, overflow: 'hidden' },
  fill: { flex: 1, borderRadius: R.lg },
  ghost: { backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: C.line },
  btnInner: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 20 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700', fontFamily: F.body, letterSpacing: 0.2 },
  chip: { paddingHorizontal: 16, height: 36, borderRadius: 18, justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: C.line },
  chipSmall: { height: 30, paddingHorizontal: 12 },
  chipOn: { backgroundColor: C.accent, borderColor: C.accent },
  chipText: { color: C.sub, fontSize: 14, fontWeight: '600', fontFamily: F.body },
  tag: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, backgroundColor: 'rgba(236,72,153,0.14)', borderWidth: 1, borderColor: 'rgba(236,72,153,0.3)' },
  tagText: { color: '#F9A8D4', fontSize: 13, fontWeight: '600', fontFamily: F.body },
  title: { color: C.text, fontSize: 28, fontFamily: F.display, fontWeight: '700' },
  label: { color: C.faint, fontSize: 12, fontWeight: '700', letterSpacing: 1.4, fontFamily: F.body },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(10,10,12,0.55)' },
});
