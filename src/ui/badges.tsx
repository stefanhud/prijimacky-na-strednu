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

/** A sticker's slight tilt, fixed per badge so it doesn't jump between renders. */
const TILTS = [-6, 4, -2, 5, -4, 3];

/**
 * All badges as a sticker sheet: earned ones are stuck on (coloured, white rim, a little askew) with
 * the day, locked ones are a dashed outline with what earns them.
 */
export function BadgeGrid({ progress }: { progress: Progress }) {
  const c = useColors();
  return (
    <View style={[styles.sheet, { backgroundColor: c.surface, borderColor: c.border }]}>
      {BADGES.map((b, i) => {
        const day = progress.badges[b.id];
        return (
          <View
            key={b.id}
            accessible
            accessibilityLabel={`${b.title}: ${b.detail}. ${day ? `Získaný ${formatDay(day)}.` : 'Zatiaľ nezískaný.'}`}
            style={styles.badge}>
            <View
              style={[
                styles.sticker,
                day
                  ? { backgroundColor: c.amber, borderColor: c.surface, transform: [{ rotate: `${TILTS[i % TILTS.length]}deg` }], ...styles.stuck }
                  : { borderColor: c.borderStrong, borderStyle: 'dashed', borderWidth: 1.5 },
              ]}>
              <Icon name={BADGE_ICONS[b.id] ?? 'medal'} color={day ? c.onColor : c.textFaint} size={24} />
            </View>
            <Txt variant="small" color={day ? c.text : c.textMuted} style={styles.title}>
              {b.title}
            </Txt>
            <Txt variant="caption" color={day ? c.amberText : c.textFaint} style={styles.center}>
              {day ? formatDay(day) : b.detail}
            </Txt>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space.lg, borderWidth: 1.5, borderRadius: radius.lg, paddingVertical: space.lg, paddingHorizontal: space.xs },
  badge: { width: '33.33%', alignItems: 'center', gap: 4, paddingHorizontal: space.xs },
  sticker: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  stuck: {
    borderWidth: 3,
    boxShadow: '0 1.5px 2px rgba(0, 0, 0, 0.18)',
  },
  title: { fontWeight: '700', textAlign: 'center' },
  center: { textAlign: 'center' },
});
