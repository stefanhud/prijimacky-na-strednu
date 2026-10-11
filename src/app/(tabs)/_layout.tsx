import { NativeTabs } from 'expo-router/unstable-native-tabs';

import { useColors } from '@/ui/theme';

/** Native bottom tab bar (the system iOS tab bar on iPhone). */
export default function TabsLayout() {
  const c = useColors();
  // Ink (chalk in dark mode) for the selected tab.
  return (
    <NativeTabs tintColor={c.text} backgroundColor={c.background}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Domov</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="progress">
        <NativeTabs.Trigger.Label>Pokrok</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'chart.bar', selected: 'chart.bar.fill' }} md="bar_chart" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="about">
        <NativeTabs.Trigger.Label>O aplikácii</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'info.circle', selected: 'info.circle.fill' }} md="info" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
