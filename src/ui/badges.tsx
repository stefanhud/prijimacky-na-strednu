import { StyleSheet, View } from 'react-native';

import { BADGES } from '@/engine/badges';
import type { Progress } from '@/storage/progress-model';
import { Txt } from '@/ui/components';
import { Icon, type IconName } from '@/ui/icon';
import { radius, space, useColors } from '@/ui/theme';

export const BADGE_ICONS: Record<string, IconName> = {
  'prvy-test': 'test',
  'test-80': 'trophy',
  'oba-predmety': 'medal',
  'seria-7': 'flame',
  'seria-30': 'calendar',
  stovka: 'seal',
  'tri-hviezdy': 'star',
  'vsetky-temy': 'map',
  oblast: 'finish',
  chyby: 'mistakes',
  polovica: 'chart',
  'v-cieli': 'goal',
};

/** "5. 10. 2026" from "2026-10-05". */
function formatDay(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return `${d}. ${m}. ${y}`;
}

/** All badges in a grid: earned ones in colour with the day, locked ones grey with what earns them. */
export function BadgeGrid({ progress }: { progress: Progress }) {
  const c = useColors();
  return (
    <View style={styles.grid}>
      {BADGES.map((b) => {
        const day = progress.badges[b.id];
        return (
          <View
            key={b.id}
            accessible
            accessibilityLabel={`${b.title}: ${b.detail}. ${day ? `Získaný ${formatDay(day)}.` : 'Zatiaľ nezískaný.'}`}
            style={[
              styles.badge,
              day
                ? { backgroundColor: c.amberSoft, borderColor: c.amberSoft, borderBottomColor: c.amber }
                : { backgroundColor: c.surface, borderColor: c.border, borderBottomColor: c.border },
            ]}>
            <View style={[styles.circle, { backgroundColor: day ? c.amber : c.surfaceMuted }]}>
              <Icon name={BADGE_ICONS[b.id] ?? 'medal'} color={day ? c.onColor : c.textFaint} size={24} />
            </View>
            <Txt variant="small" color={day ? c.amberText : c.text} style={styles.title}>
              {b.title}
            </Txt>
            <Txt variant="caption" color={day ? c.amberText : c.textMuted} style={styles.center}>
              {day ? formatDay(day) : b.detail}
            </Txt>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  badge: {
    width: '31.5%',
    flexGrow: 1,
    alignItems: 'center',
    gap: 4,
    padding: space.sm,
    paddingTop: space.md,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderBottomWidth: 4,
  },
  circle: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  title: { fontWeight: '800', textAlign: 'center' },
  center: { textAlign: 'center' },
});
