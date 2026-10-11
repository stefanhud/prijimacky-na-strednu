import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { NOUNS, withCount } from '@/content/forms';
import { findTopic } from '@/content/topics';
import { findBadge } from '@/engine/badges';
import { streakMilestoneText, type Celebration, type StarGain } from '@/engine/celebrate';
import { BADGE_ICONS } from '@/ui/badges';
import { Row, Txt } from '@/ui/components';
import { celebrateFeedback } from '@/ui/haptics';
import { Icon, type IconName } from '@/ui/icon';
import { EDGE, space, useColors, useSubjectPalette } from '@/ui/theme';

const nativeDriver = Platform.OS !== 'web';

function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce, () => undefined);
  }, []);
  return reduce;
}

/** A burst of confetti falling over the screen, once. Skipped when the phone asks for reduced motion. */
export function Confetti({ active }: { active: boolean }) {
  const c = useColors();
  const math = useSubjectPalette('math');
  const sjl = useSubjectPalette('sjl');
  // Pen and highlighter colours: ink, red, green, yellow and the two subject colours.
  const colors = [c.text, c.danger, c.success, c.amber, math.main, sjl.main];
  const reduce = useReduceMotion();
  const { width, height } = useWindowDimensions();
  const pieces = useMemo(
    () =>
      Array.from({ length: 44 }, (_, i) => ({
        x: Math.random() * width,
        drift: (Math.random() - 0.5) * 140,
        fall: height * (0.55 + Math.random() * 0.45),
        spin: (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 540),
        delay: Math.random() * 450,
        duration: 1900 + Math.random() * 1100,
        color: i,
        round: i % 4 === 0,
        progress: new Animated.Value(0),
      })),
    [width, height],
  );
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!active || reduce) return;
    const anim = Animated.parallel(
      pieces.map((p) =>
        Animated.timing(p.progress, {
          toValue: 1,
          delay: p.delay,
          duration: p.duration,
          easing: Easing.out(Easing.quad),
          useNativeDriver: nativeDriver,
        }),
      ),
    );
    anim.start(() => setDone(true));
    return () => anim.stop();
  }, [active, reduce, pieces]);

  if (!active || reduce || done) return null;
  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
      {pieces.map((p, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: p.x,
            top: -24,
            width: p.round ? 9 : 8,
            height: p.round ? 9 : 14,
            borderRadius: p.round ? 5 : 2,
            backgroundColor: colors[p.color % colors.length],
            opacity: p.progress.interpolate({ inputRange: [0, 0.05, 0.75, 1], outputRange: [0, 1, 1, 0] }),
            transform: [
              { translateY: p.progress.interpolate({ inputRange: [0, 1], outputRange: [0, p.fall] }) },
              { translateX: p.progress.interpolate({ inputRange: [0, 1], outputRange: [0, p.drift] }) },
              { rotate: p.progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.spin}deg`] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}

/** Pops in after `delay` ms with a small bounce. */
function PopIn({ delay, children }: { delay: number; children: ReactNode }) {
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.spring(value, { toValue: 1, friction: 5, tension: 120, useNativeDriver: nativeDriver }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [delay, value]);
  return (
    <Animated.View
      style={{
        opacity: value.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }),
        transform: [{ scale: value.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
      }}>
      {children}
    </Animated.View>
  );
}

/** An achievement on a yellow sticky note, stuck on slightly askew (`tilt` in degrees). */
function AchievementCard({ icon, title, detail, tilt = 0, children }: { icon: IconName; title: string; detail?: string; tilt?: number; children?: ReactNode }) {
  const c = useColors();
  return (
    <View style={[styles.card, { backgroundColor: c.note, borderBottomColor: c.noteEdge, transform: [{ rotate: `${tilt}deg` }] }]}>
      <Icon name={icon} color={c.noteText} size={26} />
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="heading" color={c.noteText} style={{ fontSize: 18, lineHeight: 23 }}>
          {title}
        </Txt>
        {detail ? (
          <Txt variant="small" color={c.noteText}>
            {detail}
          </Txt>
        ) : null}
        {children}
      </View>
    </View>
  );
}

/** Three stars; the newly earned ones pop in one after the other. */
function StarRow({ gain, delay }: { gain: StarGain; delay: number }) {
  const c = useColors();
  return (
    <Row style={{ gap: 2 }}>
      {[0, 1, 2].map((i) =>
        i >= gain.from && i < gain.to ? (
          <PopIn key={i} delay={delay + (i - gain.from) * 220}>
            <Icon name="star" size={18} color={c.danger} />
          </PopIn>
        ) : (
          <Icon key={i} name="star" size={18} color={i < gain.from ? c.amber : c.noteEdge} />
        ),
      )}
    </Row>
  );
}

const STAR_TOPICS_SHOWN = 3;

function StarsCard({ gains, delay, tilt }: { gains: StarGain[]; delay: number; tilt: number }) {
  const c = useColors();
  const added = gains.reduce((sum, g) => sum + g.to - g.from, 0);
  const title = (g: StarGain) => findTopic(g.subject, g.topic)?.title ?? g.topic;
  return (
    <AchievementCard icon="star" tilt={tilt} title={added > 1 ? `Nové hviezdy: +${added}` : 'Nová hviezda!'}>
      {gains.slice(0, STAR_TOPICS_SHOWN).map((g, i) => (
        <Row key={`${g.subject}/${g.topic}`} style={{ justifyContent: 'space-between', gap: space.sm }}>
          <Txt variant="small" color={c.noteText} style={{ flex: 1 }} numberOfLines={2}>
            {title(g)}
          </Txt>
          <StarRow gain={g} delay={delay + 300 + i * 250} />
        </Row>
      ))}
      {gains.length > STAR_TOPICS_SHOWN && (
        <Txt variant="caption" color={c.noteText}>
          a ďalšie: {withCount(gains.length - STAR_TOPICS_SHOWN, NOUNS.tema)}
        </Txt>
      )}
    </AchievementCard>
  );
}

/**
 * The achievements of a finished drill or mock test, popping in one by one, with a success
 * vibration. Renders nothing when there is nothing to celebrate.
 */
export function CelebrationCards({ items }: { items: Celebration[] }) {
  const celebrated = useRef(false);
  useEffect(() => {
    if (items.length && !celebrated.current) {
      celebrated.current = true;
      celebrateFeedback();
    }
  }, [items.length]);

  if (!items.length) return null;
  return (
    <View style={{ gap: space.sm }}>
      {items.map((item, i) => {
        const delay = 250 + i * 350;
        return (
          <PopIn key={item.kind} delay={delay}>
            <CelebrationCard item={item} delay={delay} tilt={i % 2 ? 1.2 : -1.2} />
          </PopIn>
        );
      })}
    </View>
  );
}

function CelebrationCard({ item, delay, tilt }: { item: Celebration; delay: number; tilt: number }) {
  switch (item.kind) {
    case 'goal':
      return <AchievementCard icon="goal" tilt={tilt} title="Dnešný cieľ splnený!" detail={`${withCount(item.goal, NOUNS.uloha)} za dnes. Zajtra pokračuj!`} />;
    case 'streak':
      return <AchievementCard icon="flame" tilt={tilt} title={`Séria ${withCount(item.days, NOUNS.den)}!`} detail={streakMilestoneText(item.days)} />;
    case 'stars':
      return <StarsCard gains={item.gains} delay={delay} tilt={tilt} />;
    case 'badges': {
      const badges = item.ids.map(findBadge).filter((b) => b !== undefined);
      const [first] = badges;
      if (!first) return null;
      return badges.length === 1 ? (
        <AchievementCard icon={BADGE_ICONS[first.id] ?? 'medal'} tilt={tilt} title={`Nový odznak: ${first.title}`} detail={first.detail} />
      ) : (
        <AchievementCard icon="medal" tilt={tilt} title="Nové odznaky!" detail={badges.map((b) => b.title).join(', ')} />
      );
    }
  }
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    paddingVertical: space.md + 2,
    borderRadius: 3,
    borderBottomWidth: EDGE,
  },
});
