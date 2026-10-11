import { useState, type ReactNode, type Ref } from 'react';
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
import { PaperLines } from './notebook';
import { EDGE, radius, roundedFont, serifFont, space, useColors } from './theme';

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
 * Scrollable screen body on a ruled notebook page (the lines scroll with the content). Keeps content
 * clear of the home indicator and the keyboard (iOS).
 * `statusBarShade`: for screens without a header (the tabs) – a strip in the background colour
 * behind the status bar, so scrolled content doesn't run under the clock.
 */
export function Screen({
  children,
  contentContainerStyle,
  ref,
  statusBarShade,
  onContentSizeChange,
  ...rest
}: ScrollViewProps & { children: ReactNode; ref?: Ref<ScrollView>; statusBarShade?: boolean }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [height, setHeight] = useState(0);
  const body = (
    <ScrollView
      ref={ref}
      style={{ flex: 1, backgroundColor: c.background }}
      contentContainerStyle={[
        // flexGrow: the ruled page reaches the bottom of the screen even when the content is short.
        { flexGrow: 1, padding: space.lg, paddingLeft: space.lg + space.sm, paddingBottom: space.xl + insets.bottom, gap: space.md },
        contentContainerStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      onContentSizeChange={(w, h) => {
        setHeight(h);
        onContentSizeChange?.(w, h);
      }}
      {...rest}>
      <PaperLines height={height} />
      {children}
    </ScrollView>
  );
  if (!statusBarShade) return body;
  return (
    <View style={{ flex: 1 }}>
      {body}
      <View style={{ pointerEvents: 'none', position: 'absolute', top: 0, left: 0, right: 0, height: insets.top, backgroundColor: c.background }} />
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
    ...(border ? { borderColor: border, borderWidth: 1.5, borderBottomColor: edge } : null),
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
        { borderBottomWidth: pressed ? (border ? 1.5 : 0) : EDGE, marginTop: pressed ? EDGE - (border ? 1.5 : 0) : 0 },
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
  return <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border, borderWidth: 1.5 }, style]}>{children}</View>;
}

export function ProgressBar({ value, color, track, height = 12 }: { value: number; color: string; track?: string; height?: number }) {
  const c = useColors();
  return (
    <View style={{ height, borderRadius: 3, backgroundColor: track ?? c.surfaceMuted, overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, height: '100%', borderRadius: 3, backgroundColor: color }} />
    </View>
  );
}

/** A small label – drawn like a stamp or a pen-circled word: outlined in its colour. */
export function Pill({ label, color, background, icon }: { label: string; color: string; background: string; icon?: ReactNode }) {
  return (
    <View style={[styles.pill, { backgroundColor: background, borderColor: color }]}>
      {icon}
      <Text style={[styles.pillText, { color }]}>{label}</Text>
    </View>
  );
}

/** A heading on the page, underlined like a chapter title in a notebook. */
export function SectionTitle({ children }: { children: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ marginTop: space.md, borderBottomWidth: 1.5, borderBottomColor: c.text, alignSelf: 'stretch', paddingBottom: 2 }}>
      <Txt variant="heading" accessibilityRole="header">
        {children}
      </Txt>
    </View>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  // Serif headings; lining figures, so numbers line up like in print (Georgia on the web defaults to old-style).
  // paddingRight: the serif ľ/ť carons reach past the last letter and would be clipped at the end of a line.
  display: { fontSize: 44, lineHeight: 50, fontWeight: '700', fontFamily: serifFont, fontVariant: ['lining-nums'], paddingRight: 3 },
  title: { fontSize: 32, lineHeight: 38, fontWeight: '600', fontFamily: serifFont, fontVariant: ['lining-nums'], paddingRight: 3 },
  heading: { fontSize: 21, lineHeight: 27, fontWeight: '600', fontFamily: serifFont, fontVariant: ['lining-nums'], paddingRight: 2 },
  body: { fontSize: 17, lineHeight: 25 },
  bodyStrong: { fontSize: 17, lineHeight: 25, fontWeight: '600' },
  small: { fontSize: 15, lineHeight: 21 },
  caption: { fontSize: 12, lineHeight: 16 },
  card: { borderRadius: radius.lg, padding: space.lg, gap: space.sm },
  buttonInner: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, paddingHorizontal: space.lg },
  buttonText: { fontSize: 17, fontWeight: '700', fontFamily: roundedFont },
  ghost: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: space.md, paddingVertical: 4, borderRadius: radius.sm, borderWidth: 1.5, alignSelf: 'flex-start' },
  pillText: { fontSize: 14, fontWeight: '700', fontFamily: roundedFont },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
