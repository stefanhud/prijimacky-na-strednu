import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { formatHour, REMINDER_HOURS } from '@/notifications/plan';
import {
  reminderPermission,
  remindersSupported,
  requestReminderPermission,
  sendTestReminder,
  type PermissionState,
} from '@/notifications/reminders';
import type { Progress } from '@/storage/progress-model';
import { saveProfile } from '@/storage/progress';

import { Button, Card, Row, Txt } from './components';
import { tap } from './haptics';
import { Icon } from './icon';
import { radius, roundedFont, space, useColors, useSubjectPalette } from './theme';

/** Turns reminders on (asking iOS for permission first). Returns false if the user said no in the system dialog. */
export async function enableReminders(hour: number): Promise<boolean> {
  const granted = await requestReminderPermission();
  if (granted) await saveProfile({ reminders: { enabled: true, hour }, reminderPromptDismissed: true });
  return granted;
}

/** The "Pripomienky" block in O aplikácii. */
export function ReminderSettings({ progress, onChange }: { progress: Progress; onChange: () => void }) {
  const c = useColors();
  const p = useSubjectPalette('math');
  const { enabled, hour } = progress.profile.reminders;
  const [permission, setPermission] = useState<PermissionState>('undetermined');

  useEffect(() => {
    reminderPermission().then(setPermission, () => undefined);
  }, [enabled]);

  if (!remindersSupported) {
    return (
      <Card>
        <Txt variant="bodyStrong">Pripomienky</Txt>
        <Txt variant="small" muted>
          Pripomienky fungujú v aplikácii v telefóne.
        </Txt>
      </Card>
    );
  }

  const toggle = async (on: boolean) => {
    if (on) {
      const ok = await enableReminders(hour);
      setPermission(ok ? 'granted' : await reminderPermission());
    } else {
      await saveProfile({ reminders: { enabled: false, hour } });
    }
    onChange();
  };

  const blocked = enabled && permission === 'denied';

  return (
    <Card>
      <Row style={{ justifyContent: 'space-between' }}>
        <Row style={{ flex: 1 }}>
          <Icon name="bell" color={c.amber} size={20} />
          <Txt variant="bodyStrong" style={{ flex: 1 }}>
            Pripomínať mi učenie
          </Txt>
        </Row>
        <Switch
          value={enabled}
          onValueChange={toggle}
          trackColor={{ true: p.main, false: c.borderStrong }}
          accessibilityLabel="Pripomínať mi učenie"
        />
      </Row>
      <Txt variant="small" muted>
        Najviac raz denne a len vtedy, keď v ten deň ešte nič nevyriešiš. Keď aplikáciu týždeň neotvoríš, pripomienky samy
        prestanú.
      </Txt>
      {enabled && (
        <>
          <Txt variant="small" style={{ fontWeight: '700', marginTop: space.sm }}>
            Kedy?
          </Txt>
          <Row style={{ gap: space.sm }}>
            {REMINDER_HOURS.map((h) => {
              const selected = h === hour;
              return (
                <Pressable
                  key={h}
                  onPress={() => {
                    tap();
                    saveProfile({ reminders: { enabled: true, hour: h } }).then(onChange);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  style={[
                    styles.hour,
                    {
                      backgroundColor: selected ? p.soft : c.surface,
                      borderColor: selected ? p.main : c.border,
                      borderBottomColor: selected ? p.edge : c.borderStrong,
                    },
                  ]}>
                  <Text style={[styles.hourText, { color: selected ? p.softText : c.text }]}>{formatHour(h)}</Text>
                </Pressable>
              );
            })}
          </Row>
        </>
      )}
      {__DEV__ && enabled && !blocked && (
        <Button
          title="Skúšobná pripomienka o 10 sekúnd"
          kind="ghost"
          fill={p.main}
          onPress={() => sendTestReminder(progress).catch(() => undefined)}
        />
      )}
      {blocked && (
        <View style={[styles.warning, { backgroundColor: c.amberSoft }]}>
          <Txt variant="small" color={c.amberText}>
            Notifikácie sú v nastaveniach telefónu vypnuté, preto pripomienky neprídu.
          </Txt>
          <Button title="Otvoriť nastavenia" kind="secondary" onPress={() => Linking.openSettings()} />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  hour: { flex: 1, alignItems: 'center', borderWidth: 1.5, borderBottomWidth: 3, borderRadius: radius.md, paddingVertical: space.sm },
  hourText: { fontSize: 18, fontWeight: '800', fontFamily: roundedFont },
  warning: { borderRadius: radius.md, padding: space.md, gap: space.sm },
});
