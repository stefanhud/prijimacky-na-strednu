import type { ReactNode, Ref } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewProps,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tap } from './haptics';
import { EDGE, radius, roundedFont, space, useColors } from './theme';

type TextVariant = 'display' | 'title' | 'heading' | 'body' | 'bodyStrong' | 'small' | 'caption';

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

/**
 * Scrollable screen body. Keeps content clear of the home indicator and the keyboard (iOS).
 * `statusBarShade`: for screens without a header (the tabs) – a strip in the background colour
 * behind the status bar, so scrolled content doesn't run under the clock.
 */
export function Screen({
  children,
  contentContainerStyle,
  ref,
  statusBarShade,
  ...rest
}: ScrollViewProps & { children: ReactNode; ref?: Ref<ScrollView>; statusBarShade?: boolean }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const body = (
    <ScrollView
      ref={ref}
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={[
        { padding: space.lg, paddingBottom: space.xl + insets.bottom, gap: space.md },
        contentContainerStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      {...rest}>
      {children}
    </ScrollView>
  );
  if (!statusBarShade) return body;
  return (
    <View style={{ flex: 1 }}>
      {body}
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top, backgroundColor: c.background }} />
    </View>
  );
}

/**
 * The app's signature element: a block with a darker bottom edge that sinks when pressed.
 * Used for buttons, subject tiles, answer options and list rows.
 */
export function Chunky({
  children,
  onPress,
  fill,
  edge,
  border,
  disabled,
  style,
  accessibilityLabel,
  accessibilityRole = 'button',
  accessibilityState,
  haptic = true,
}: {
  children: ReactNode;
  onPress?: () => void;
  fill: string;
  edge: string;
  /** Optional outline in the same weight as the edge (white cards). */
  border?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityRole?: 'button' | 'radio';
  accessibilityState?: { checked?: boolean; disabled?: boolean; selected?: boolean };
  haptic?: boolean;
}) {
  const base: ViewStyle = {
    backgroundColor: fill,
    borderRadius: radius.lg,
    borderBottomColor: edge,
    ...(border ? { borderColor: border, borderWidth: 2, borderBottomColor: edge } : null),
  };
  if (!onPress) {
    return <View style={[base, { borderBottomWidth: EDGE }, style]}>{children}</View>;
  }
  return (
    <Pressable
      onPress={() => {
        if (haptic) tap();
        onPress();
      }}
      disabled={disabled}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled, ...accessibilityState }}
      style={({ pressed }) => [
        base,
        { borderBottomWidth: pressed ? (border ? 2 : 0) : EDGE, marginTop: pressed ? EDGE - (border ? 2 : 0) : 0 },
        disabled && { opacity: 0.45 },
        style,
      ]}>
      {children}
    </Pressable>
  );
}

export function Button({
  title,
  onPress,
  kind = 'primary',
  fill,
  edge,
  disabled,
  icon,
  style,
}: {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'ghost';
  /** Primary colours (usually the subject palette). */
  fill?: string;
  edge?: string;
  disabled?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useColors();
  if (kind === 'ghost') {
    return (
      <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.ghost, pressed && { opacity: 0.6 }, style]}>
        <Text style={[styles.buttonText, { color: fill ?? c.textMuted }]}>{title}</Text>
      </Pressable>
    );
  }
  const primary = kind === 'primary';
  return (
    <Chunky
      onPress={onPress}
      disabled={disabled}
      fill={primary ? (fill ?? c.text) : c.surface}
      edge={primary ? (edge ?? c.textMuted) : c.borderStrong}
      border={primary ? undefined : c.border}
      accessibilityLabel={title}
      style={[{ borderRadius: radius.md }, style]}>
      <View style={styles.buttonInner}>
        {icon}
        <Text style={[styles.buttonText, { color: primary ? c.onColor : c.text }]}>{title}</Text>
      </View>
    </Chunky>
  );
}

/** White card. With onPress it becomes a chunky, pressable row. */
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
  if (onPress) {
    return (
      <Chunky onPress={onPress} fill={c.surface} edge={c.border} border={c.border} accessibilityLabel={accessibilityLabel} style={[styles.card, style]}>
        {children}
      </Chunky>
    );
  }
  return <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderWidth: 2 }, style]}>{children}</View>;
}

export function ProgressBar({ value, color, track, height = 12 }: { value: number; color: string; track?: string; height?: number }) {
  const c = useColors();
  return (
    <View style={{ height, borderRadius: height, backgroundColor: track ?? c.surfaceMuted, overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, height: '100%', borderRadius: height, backgroundColor: color }} />
    </View>
  );
}

export function Pill({ label, color, background, icon }: { label: string; color: string; background: string; icon?: ReactNode }) {
  return (
    <View style={[styles.pill, { backgroundColor: background }]}>
      {icon}
      <Text style={[styles.pillText, { color }]}>{label}</Text>
    </View>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <Txt variant="heading" style={{ marginTop: space.md }}>
      {children}
    </Txt>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  display: { fontSize: 44, lineHeight: 50, fontWeight: '800', fontFamily: roundedFont },
  title: { fontSize: 30, lineHeight: 36, fontWeight: '800', fontFamily: roundedFont },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '700', fontFamily: roundedFont },
  body: { fontSize: 17, lineHeight: 25 },
  bodyStrong: { fontSize: 17, lineHeight: 25, fontWeight: '600' },
  small: { fontSize: 15, lineHeight: 21 },
  caption: { fontSize: 12, lineHeight: 16 },
  card: { borderRadius: radius.lg, padding: space.lg, gap: space.sm },
  buttonInner: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, paddingHorizontal: space.lg },
  buttonText: { fontSize: 17, fontWeight: '700', fontFamily: roundedFont },
  ghost: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: space.md, paddingVertical: 5, borderRadius: radius.pill, alignSelf: 'flex-start' },
  pillText: { fontSize: 14, fontWeight: '700', fontFamily: roundedFont },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
