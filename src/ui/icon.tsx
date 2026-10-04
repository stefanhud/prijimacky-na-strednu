import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import type { StyleProp, ViewStyle } from 'react-native';

/** App icons: SF Symbols on iPhone, Material Symbols on Android and web. */
const ICONS = {
  flame: { ios: 'flame.fill', md: 'local_fire_department' },
  math: { ios: 'function', md: 'function' },
  book: { ios: 'book.fill', md: 'menu_book' },
  mistakes: { ios: 'arrow.counterclockwise', md: 'replay' },
  calendar: { ios: 'calendar', md: 'calendar_month' },
  goal: { ios: 'target', md: 'target' },
  check: { ios: 'checkmark', md: 'check' },
  close: { ios: 'xmark', md: 'close' },
  timer: { ios: 'timer', md: 'timer' },
  chevron: { ios: 'chevron.right', md: 'chevron_right' },
  star: { ios: 'star.fill', md: 'star' },
  trophy: { ios: 'trophy.fill', md: 'emoji_events' },
  test: { ios: 'doc.text.fill', md: 'description' },
  formulas: { ios: 'x.squareroot', md: 'functions' },
  sparkles: { ios: 'sparkles', md: 'auto_awesome' },
  lock: { ios: 'lock.fill', md: 'lock' },
  person: { ios: 'person.crop.circle.fill', md: 'account_circle' },
  info: { ios: 'info.circle.fill', md: 'info' },
  chart: { ios: 'chart.bar.fill', md: 'bar_chart' },
  bolt: { ios: 'bolt.fill', md: 'bolt' },
  bell: { ios: 'bell.fill', md: 'notifications' },
  flag: { ios: 'flag', md: 'flag' },
} satisfies Record<string, { ios: SFSymbol; md: AndroidSymbol }>;

export type IconName = keyof typeof ICONS;

export function Icon({
  name,
  size = 22,
  color,
  style,
}: {
  name: IconName;
  size?: number;
  color: string;
  style?: StyleProp<ViewStyle>;
}) {
  const icon = ICONS[name];
  return (
    <SymbolView
      name={{ ios: icon.ios, android: icon.md, web: icon.md }}
      size={size}
      tintColor={color}
      weight="semibold"
      style={style}
    />
  );
}

export { ICONS };
