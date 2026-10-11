/**
 * The „Zošit“ look: ruled paper, a sticky note, a red stamp, a highlighter stroke, pen ticks and
 * strike-throughs, and table-of-contents rows. Plain views and React Native's Animated API – no
 * native modules, so it ships as an over-the-air update. Motion is skipped with Reduce Motion.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';

import { roundedFont, RULE, serifFont, space, useColors } from './theme';

// Created once: useAppear restarts its animation when the easing function changes.
const EASE_OUT = Easing.out(Easing.cubic);
const EASE_PEN = Easing.out(Easing.quad);
const EASE_STAMP = Easing.out(Easing.back(2.2));

function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce, () => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

/** An animated value that runs from 0 to 1 once (or starts at 1 with Reduce Motion). */
function useAppear(delay = 0, duration = 380, easing = EASE_OUT) {
  const reduce = useReduceMotion();
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce) {
      v.setValue(1);
      return;
    }
    const anim = Animated.timing(v, { toValue: 1, duration, delay, easing, useNativeDriver: true });
    anim.start();
    return () => anim.stop();
  }, [reduce, v, delay, duration, easing]);
  return v;
}

/**
 * Ruled lines and the red margin line behind a page. `height`: the page's content height. Clipped to
 * the page, so the lines never make the page taller (on the web they would grow it line by line).
 */
export function PaperLines({ height }: { height: number }) {
  const c = useColors();
  const { height: window } = useWindowDimensions();
  const count = Math.ceil(Math.max(height, window) / RULE);
  return (
    <View style={[StyleSheet.absoluteFill, { overflow: 'hidden', pointerEvents: 'none' }]}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ position: 'absolute', left: 0, right: 0, top: (i + 1) * RULE, height: StyleSheet.hairlineWidth * 2, backgroundColor: c.rule }} />
      ))}
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 8, width: 1.5, backgroundColor: c.margin }} />
    </View>
  );
}

/** A yellow sticky note, slightly turned. */
export function StickyNote({ children, rotate = -3, style }: { children: ReactNode; rotate?: number; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  const appear = useAppear(60, 420);
  return (
    <Animated.View
      style={[
        styles.note,
        {
          backgroundColor: c.note,
          borderBottomColor: c.noteEdge,
          opacity: appear,
          transform: [{ rotate: `${rotate}deg` }, { translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] }) }],
        },
        style,
      ]}>
      {children}
    </Animated.View>
  );
}

/** A rubber stamp that thumps onto the page. */
export function Stamp({
  label,
  color,
  icon,
  rotate = -7,
  delay = 150,
  size = 'md',
}: {
  label: string;
  color: string;
  icon?: ReactNode;
  rotate?: number;
  delay?: number;
  size?: 'md' | 'lg';
}) {
  const appear = useAppear(delay, 420, EASE_STAMP);
  const lg = size === 'lg';
  return (
    <Animated.View
      accessibilityRole="text"
      accessibilityLabel={label}
      style={[
        styles.stamp,
        lg && styles.stampLg,
        {
          borderColor: color,
          opacity: appear,
          transform: [{ rotate: `${rotate}deg` }, { scale: appear.interpolate({ inputRange: [0, 1], outputRange: [1.8, 1] }) }],
        },
      ]}>
      {icon}
      <Text style={[styles.stampText, lg && styles.stampTextLg, { color }]}>{label}</Text>
    </Animated.View>
  );
}

/**
 * One line of text with an animated highlighter stroke behind it; `value` 0–1 says how much of it is
 * highlighted. For text that can wrap, give the Text `backgroundColor: c.highlight` instead.
 */
export function Highlight({ children, value = 1, color }: { children: ReactNode; value?: number; color?: string }) {
  const c = useColors();
  const [width, setWidth] = useState(0);
  const appear = useAppear(120, 600);
  const v = Math.max(0, Math.min(1, value));
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ alignSelf: 'flex-start' }}>
      {width > 0 && v > 0 && (
        <Animated.View
          style={[
            styles.highlight,
            {
              width: width * v + 6,
              backgroundColor: color ?? c.highlight,
              transform: [{ translateX: appear.interpolate({ inputRange: [0, 1], outputRange: [-(width * v) / 2, 0] }) }, { scaleX: appear }],
            },
          ]}
        />
      )}
      {children}
    </View>
  );
}

/** A tick drawn with a pen: the short stroke, then the long one. */
export function PenCheck({ color, size = 22 }: { color: string; size?: number }) {
  const first = useAppear(0, 140, EASE_PEN);
  const second = useAppear(130, 220, EASE_PEN);
  const w = Math.max(3, size / 7);
  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no">
      <Animated.View
        style={{
          position: 'absolute',
          left: size * 0.06,
          top: size * 0.58,
          width: size * 0.36,
          height: w,
          borderRadius: w,
          backgroundColor: color,
          transform: [{ rotate: '45deg' }, { scaleX: first }],
        }}
      />
      <Animated.View
        style={{
          position: 'absolute',
          left: size * 0.26,
          top: size * 0.42,
          width: size * 0.74,
          height: w,
          borderRadius: w,
          backgroundColor: color,
          transform: [{ rotate: '-50deg' }, { scaleX: second }],
        }}
      />
    </View>
  );
}

/** A cross drawn with a pen: two strokes. */
export function PenCross({ color, size = 22 }: { color: string; size?: number }) {
  const first = useAppear(0, 160, EASE_PEN);
  const second = useAppear(150, 160, EASE_PEN);
  const w = Math.max(3, size / 7);
  const stroke = (v: Animated.Value, deg: string) => ({
    position: 'absolute' as const,
    left: size * 0.05,
    top: size / 2 - w / 2,
    width: size * 0.9,
    height: w,
    borderRadius: w,
    backgroundColor: color,
    transform: [{ rotate: deg }, { scaleX: v }],
  });
  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no">
      <Animated.View style={stroke(first, '45deg')} />
      <Animated.View style={stroke(second, '-45deg')} />
    </View>
  );
}

/** A pen stroke crossing out a wrong answer. */
export function PenStrike({ color }: { color: string }) {
  const appear = useAppear(0, 320, EASE_PEN);
  const [width, setWidth] = useState(0);
  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && (
        <Animated.View
          style={{
            position: 'absolute',
            left: 0,
            top: '48%',
            width,
            height: 2.5,
            borderRadius: 2,
            backgroundColor: color,
            transform: [{ translateX: appear.interpolate({ inputRange: [0, 1], outputRange: [-width / 2, 0] }) }, { scaleX: appear }, { rotate: '-1.5deg' }],
          }}
        />
      )}
    </View>
  );
}

/** A ruler as a progress bar: tick marks every tenth, a longer one in the middle; the fill slides in. */
export function Ruler({ value, color, height = 18 }: { value: number; color: string; height?: number }) {
  const c = useColors();
  const [width, setWidth] = useState(0);
  const appear = useAppear(150, 700);
  const v = Math.max(0, Math.min(1, value));
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[styles.ruler, { height, borderColor: c.borderStrong, backgroundColor: c.surfaceMuted }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {width > 0 && v > 0 && (
        <Animated.View
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: width * v,
            backgroundColor: color,
            transform: [{ translateX: appear.interpolate({ inputRange: [0, 1], outputRange: [-(width * v) / 2, 0] }) }, { scaleX: appear }],
          }}
        />
      )}
      {Array.from({ length: 9 }, (_, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            top: 0,
            left: `${(i + 1) * 10}%`,
            width: 1.5,
            height: i === 4 ? height * 0.7 : height * 0.4,
            backgroundColor: c.text,
            opacity: 0.35,
          }}
        />
      ))}
    </View>
  );
}

/** A chapter heading of the notebook: serif text underlined in the subject colour. */
export function Chapter({ title, color, right, number }: { title: string; color: string; right?: string; number?: string }) {
  return (
    <View style={[styles.chapter, { borderBottomColor: color }]}>
      <Text style={[styles.chapterText, { color, flexShrink: 1 }]} accessibilityRole="header">
        {number && <Text style={styles.chapterNumber}>{number}  </Text>}
        {title}
      </Text>
      {right && <Text style={[styles.chapterRight, { color, flexShrink: 0 }]}>{right}</Text>}
    </View>
  );
}

/** A table-of-contents line: title … dotted leader … right side. */
export function LeaderRow({ title, right, muted }: { title: ReactNode; right: ReactNode; muted?: boolean }) {
  const c = useColors();
  return (
    <View style={styles.leader}>
      <View style={{ flexShrink: 1 }}>{title}</View>
      {/* A row of dots, clipped to the free space (iOS can't draw a dotted border on one side only). */}
      <View style={styles.dots}>
        {Array.from({ length: 50 }, (_, i) => (
          <View key={i} style={[styles.dot, { backgroundColor: muted ? c.border : c.textFaint }]} />
        ))}
      </View>
      <View style={{ flexShrink: 0 }}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  note: { paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: 3, borderBottomWidth: 3, alignSelf: 'flex-start' },
  stamp: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 2, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
  stampLg: { borderWidth: 3, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 6 },
  stampText: { fontSize: 14, fontWeight: '800', fontFamily: roundedFont, letterSpacing: 0.3 },
  stampTextLg: { fontSize: 20 },
  highlight: { pointerEvents: 'none', position: 'absolute', left: -3, bottom: 1, height: '62%', borderRadius: 3 },
  ruler: { borderWidth: 1.5, borderRadius: 3, overflow: 'hidden' },
  chapter: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space.sm, borderBottomWidth: 1.5, paddingBottom: 3 },
  chapterText: { fontFamily: serifFont, fontSize: 19, lineHeight: 24, fontWeight: '600', fontVariant: ['lining-nums'], paddingRight: 2 },
  chapterNumber: { fontFamily: serifFont, fontWeight: '700' },
  chapterRight: { fontFamily: roundedFont, fontSize: 14, fontWeight: '700' },
  leader: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, minHeight: 34 },
  dots: { flex: 1, minWidth: 18, height: 2, marginBottom: 8, flexDirection: 'row', gap: 4, overflow: 'hidden' },
  dot: { width: 2, height: 2, borderRadius: 1 },
});
