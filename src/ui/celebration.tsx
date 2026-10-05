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
import { EDGE, radius, space, useColors } from '@/ui/theme';

const nativeDriver = Platform.OS !== 'web';
const CONFETTI_COLORS = ['#7F77DD', '#D85A30', '#EF9F27', '#639922', '#AFA9EC', '#F0997B'];

function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce, () => undefined);
  }, []);
  return reduce;
}

/** A burst of confetti falling over the screen, once. Skipped when the phone asks for reduced motion. */
export function Confetti({ active }: { active: boolean }) {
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
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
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
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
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
            backgroundColor: p.color,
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

function AchievementCard({ icon, title, detail, children }: { icon: IconName; title: string; detail?: string; children?: ReactNode }) {
  const c = useColors();
  return (
    <View style={[styles.card, { backgroundColor: c.amberSoft, borderBottomColor: c.amber }]}>
      <View style={[styles.iconCircle, { backgroundColor: c.amber }]}>
        <Icon name={icon} color={c.onColor} size={24} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="bodyStrong" color={c.amberText}>
          {title}
        </Txt>
        {detail ? (
          <Txt variant="small" color={c.amberText}>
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
            <Icon name="star" size={18} color={c.amber} />
          </PopIn>
        ) : (
          <Icon key={i} name="star" size={18} color={i < gain.from ? c.amber : c.borderStrong} />
        ),
      )}
    </Row>
  );
}

const STAR_TOPICS_SHOWN = 3;

function StarsCard({ gains, delay }: { gains: StarGain[]; delay: number }) {
  const c = useColors();
  const added = gains.reduce((sum, g) => sum + g.to - g.from, 0);
  const title = (g: StarGain) => findTopic(g.subject, g.topic)?.title ?? g.topic;
  return (
    <AchievementCard icon="star" title={added > 1 ? `Nové hviezdy: +${added}` : 'Nová hviezda!'}>
      {gains.slice(0, STAR_TOPICS_SHOWN).map((g, i) => (
        <Row key={`${g.subject}/${g.topic}`} style={{ justifyContent: 'space-between', gap: space.sm }}>
          <Txt variant="small" color={c.amberText} style={{ flex: 1 }} numberOfLines={2}>
            {title(g)}
          </Txt>
          <StarRow gain={g} delay={delay + 300 + i * 250} />
        </Row>
      ))}
      {gains.length > STAR_TOPICS_SHOWN && (
        <Txt variant="caption" color={c.amberText}>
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
            <CelebrationCard item={item} delay={delay} />
          </PopIn>
        );
      })}
    </View>
  );
}

function CelebrationCard({ item, delay }: { item: Celebration; delay: number }) {
  switch (item.kind) {
    case 'goal':
      return <AchievementCard icon="goal" title="Dnešný cieľ splnený!" detail={`${withCount(item.goal, NOUNS.uloha)} za dnes. Zajtra pokračuj!`} />;
    case 'streak':
      return <AchievementCard icon="flame" title={`Séria ${withCount(item.days, NOUNS.den)}!`} detail={streakMilestoneText(item.days)} />;
    case 'stars':
      return <StarsCard gains={item.gains} delay={delay} />;
    case 'badges': {
      const badges = item.ids.map(findBadge).filter((b) => b !== undefined);
      const [first] = badges;
      if (!first) return null;
      return badges.length === 1 ? (
        <AchievementCard icon={BADGE_ICONS[first.id] ?? 'medal'} title={`Nový odznak: ${first.title}`} detail={first.detail} />
      ) : (
        <AchievementCard icon="medal" title="Nové odznaky!" detail={badges.map((b) => b.title).join(', ')} />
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
    borderRadius: radius.lg,
    borderBottomWidth: EDGE,
  },
  iconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
