import type { ReactNode, Ref } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type ScrollViewProps,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, space, useColors } from './theme';

type TextVariant = 'title' | 'heading' | 'body' | 'bodyStrong' | 'small' | 'caption';

export function Txt({
  variant = 'body',
  muted,
  color,
  style,
  ...rest
}: TextProps & { variant?: TextVariant; muted?: boolean; color?: string }) {
  const c = useColors();
  return <Text style={[styles[variant], { color: color ?? (muted ? c.textMuted : c.text) }, style]} {...rest} />;
}

/** Scrollable screen body. Keeps content clear of the home indicator and the keyboard (iOS). */
export function Screen({
  children,
  contentContainerStyle,
  ref,
  ...rest
}: ScrollViewProps & { children: ReactNode; ref?: Ref<ScrollView> }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      ref={ref}
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={[
        { padding: space.lg, paddingBottom: space.lg + insets.bottom, gap: space.md },
        contentContainerStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      {...rest}>
      {children}
    </ScrollView>
  );
}

export function Card({
  children,
  onPress,
  style,
  accessibilityLabel,
}: {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}) {
  const c = useColors();
  const base = [styles.card, { backgroundColor: c.surface, borderColor: c.border }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [base, pressed && { opacity: 0.7 }]}>
      {children}
    </Pressable>
  );
}

export function Button({
  title,
  onPress,
  kind = 'primary',
  color,
  disabled,
  style,
  ...rest
}: Omit<PressableProps, 'style' | 'children'> & {
  title: string;
  kind?: 'primary' | 'secondary' | 'ghost';
  /** Accent colour for the primary button (e.g. the subject colour). */
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useColors();
  const accent = color ?? c.primary;
  const look =
    kind === 'primary'
      ? { backgroundColor: accent, borderColor: accent }
      : kind === 'secondary'
        ? { backgroundColor: c.surface, borderColor: c.border }
        : { backgroundColor: 'transparent', borderColor: 'transparent' };
  const textColor = kind === 'primary' ? c.onPrimary : kind === 'secondary' ? c.text : accent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, look, (pressed || disabled) && { opacity: disabled ? 0.4 : 0.75 }, style]}
      {...rest}>
      <Text style={[styles.buttonText, { color: textColor }]}>{title}</Text>
    </Pressable>
  );
}

export function ProgressBar({ value, color }: { value: number; color?: string }) {
  const c = useColors();
  return (
    <View style={[styles.track, { backgroundColor: c.surfaceMuted }]}>
      <View style={[styles.fill, { width: `${Math.max(0, Math.min(1, value)) * 100}%`, backgroundColor: color ?? c.primary }]} />
    </View>
  );
}

export function Pill({ label, color, background }: { label: string; color: string; background: string }) {
  return (
    <View style={[styles.pill, { backgroundColor: background }]}>
      <Text style={[styles.pillText, { color }]}>{label}</Text>
    </View>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <Txt variant="small" muted style={styles.sectionTitle}>
      {children}
    </Txt>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  heading: { fontSize: 19, lineHeight: 25, fontWeight: '700' },
  body: { fontSize: 17, lineHeight: 25 },
  bodyStrong: { fontSize: 17, lineHeight: 25, fontWeight: '600' },
  small: { fontSize: 15, lineHeight: 21 },
  caption: { fontSize: 12, lineHeight: 16 },
  card: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: space.lg,
    gap: space.sm,
  },
  button: {
    minHeight: 50,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: space.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 17, fontWeight: '600' },
  track: { height: 8, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
  pill: { paddingHorizontal: space.sm, paddingVertical: 2, borderRadius: radius.pill, alignSelf: 'flex-start' },
  pillText: { fontSize: 13, fontWeight: '600' },
  sectionTitle: { textTransform: 'uppercase', letterSpacing: 0.6, marginTop: space.md, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
