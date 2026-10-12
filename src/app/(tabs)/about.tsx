import { openBrowserAsync } from 'expo-web-browser';
import { useEffect, useRef, useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NOUNS, withCount } from '@/content/forms';
import { DAILY_GOAL_OPTIONS } from '@/storage/progress-model';
import { saveProfile, useProgress } from '@/storage/progress';
import { Button, Card, Row, Screen, SectionTitle, Txt } from '@/ui/components';
import { versionLabel } from '@/updates';
import { tap } from '@/ui/haptics';
import { ReminderSettings } from '@/ui/reminder-settings';
import { openStoreRating, STORE_LISTED } from '@/ui/store-review';
import { SupportSection } from '@/ui/tips';
import { Icon } from '@/ui/icon';
import { radius, roundedFont, space, useColors, useSubjectPalette, TAB_BAR_TOP } from '@/ui/theme';

/** NIVaM's Testovanie 9 page; past tests are listed under each school year. */
const NUCEM_T9_URL = 'https://www2.nucem.sk/sk/merania/narodne-merania/testovanie-9';
const PRIVACY_URL = 'https://test9.stevoserver.work/ochrana-sukromia/';

function openLink(url: string) {
  // In-app Safari view on the phone, a new tab on web.
  if (Platform.OS === 'web') Linking.openURL(url);
  else openBrowserAsync(url).catch(() => Linking.openURL(url));
}

export default function About() {
  const c = useColors();
  const p = useSubjectPalette('math');
  const insets = useSafeAreaInsets();
  const [progress, reload] = useProgress();
  const [name, setName] = useState('');
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const nameInput = useRef<TextInput>(null);
  const version = versionLabel();

  useEffect(() => setName(progress.profile.nickname), [progress.profile.nickname]);

  const saveName = () => {
    setEditing(false);
    const trimmed = name.trim().slice(0, 20);
    if (trimmed !== progress.profile.nickname) {
      saveProfile({ nickname: trimmed }).then(reload);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  /** The visible button: not everyone knows that tapping elsewhere closes the keyboard. */
  const confirmName = () => {
    tap();
    nameInput.current?.blur(); // closes the keyboard; onBlur saves
  };

  return (
    <Screen
      statusBarShade
      keyboardDismissMode="on-drag"
      contentContainerStyle={{ paddingTop: insets.top + space.lg + TAB_BAR_TOP, gap: space.lg }}>
      <Txt variant="title">O aplikácii</Txt>

      <SectionTitle>Nastavenia</SectionTitle>
      <Card>
        <Txt variant="bodyStrong">Ako ťa máme oslovovať?</Txt>
        <Row style={{ gap: space.sm }}>
          <TextInput
            ref={nameInput}
            value={name}
            onChangeText={setName}
            onFocus={() => setEditing(true)}
            onBlur={saveName}
            onSubmitEditing={saveName}
            placeholder="Meno alebo prezývka"
            placeholderTextColor={c.textFaint}
            maxLength={20}
            returnKeyType="done"
            autoCorrect={false}
            style={[styles.input, { flex: 1, color: c.text, borderColor: editing ? p.main : c.border, backgroundColor: c.background }]}
          />
          {editing && <Button title="Uložiť" fill={p.main} edge={p.edge} onPress={confirmName} />}
        </Row>
        <Txt variant="caption" color={saved ? c.successText : undefined} muted={!saved}>
          {saved ? 'Uložené.' : 'Nepovinné. Meno sa ukáže len v pozdrave a zostáva iba v tomto telefóne.'}
        </Txt>

        <Txt variant="bodyStrong" style={{ marginTop: space.md }}>
          Denný cieľ
        </Txt>
        <Row style={{ gap: space.sm }}>
          {DAILY_GOAL_OPTIONS.map((goal) => {
            const selected = progress.profile.dailyGoal === goal;
            return (
              <Pressable
                key={goal}
                onPress={() => {
                  tap();
                  saveProfile({ dailyGoal: goal }).then(reload);
                }}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={`${withCount(goal, NOUNS.uloha)} denne`}
                style={[
                  styles.goal,
                  { backgroundColor: selected ? p.soft : c.surface, borderColor: selected ? p.main : c.border, borderBottomColor: selected ? p.edge : c.borderStrong },
                ]}>
                <Text style={[styles.goalNumber, { color: selected ? p.softText : c.text }]}>{withCount(goal, NOUNS.uloha)}</Text>
                <Txt variant="caption" color={selected ? p.softText : c.textMuted}>
                  denne
                </Txt>
              </Pressable>
            );
          })}
        </Row>
      </Card>

      <ReminderSettings progress={progress} onChange={reload} />

      <SectionTitle>Testy z minulých rokov</SectionTitle>
      <Card>
        <Txt>
          Testy z minulých rokov aj so správnymi odpoveďami zverejňuje NIVaM na svojej stránke o Testovaní 9 – nájdeš ich pri
          jednotlivých školských rokoch.
        </Txt>
        <Button title="Otvoriť stránku nucem.sk" kind="secondary" onPress={() => openLink(NUCEM_T9_URL)} />
      </Card>

      <SectionTitle>Testovanie 9 v roku 2027</SectionTitle>
      <Card>
        <Row>
          <Icon name="calendar" color={p.main} size={18} />
          <Txt style={{ flex: 1 }}>17. marca 2027 (náhradný termín 31. marca 2027)</Txt>
        </Row>
        <Txt>Matematika: 30 úloh, 90 minút. Slovenský jazyk a literatúra: 30 úloh, 70 minút.</Txt>
      </Card>

      {STORE_LISTED && (
        <>
          <SectionTitle>Hodnotenie</SectionTitle>
          <Card>
            <Txt>Hodnotenie v obchode pomôže ďalším deviatakom aplikáciu nájsť.</Txt>
            <Button
              title={Platform.OS === 'ios' ? 'Ohodnotiť v App Store' : 'Ohodnotiť v Google Play'}
              kind="secondary"
              icon={<Icon name="star" color={c.amber} size={18} />}
              onPress={openStoreRating}
            />
          </Card>
        </>
      )}

      <SupportSection />

      <SectionTitle>Súkromie</SectionTitle>
      <Card>
        <Txt>
          Aplikácia nemá účty. Tvoj pokrok sa ukladá iba v tomto telefóne a nikam sa neposiela. Z internetu si aplikácia
          sťahuje len nové úlohy a opravy. Pokrok môžeš zmazať v časti Pokrok.
        </Txt>
        <Button title="Zásady ochrany súkromia" kind="secondary" onPress={() => openLink(PRIVACY_URL)} />
      </Card>

      <SectionTitle>Chyba v úlohe?</SectionTitle>
      <View style={[styles.note, { backgroundColor: c.surfaceMuted }]}>
        <Txt variant="small" muted>
          Pod každou úlohou je odkaz Nahlásiť chybu – otvorí e-mail s kódom úlohy (napríklad rovnica:mc:404), podľa ktorého
          sa dá presne tá istá úloha znova zobraziť a opraviť. Každé nahlásenie pomáha.
        </Txt>
        <Txt variant="caption" muted style={{ marginTop: space.sm }}>
          Verzia {version}
        </Txt>
      </View>

      <SectionTitle>Neoficiálna aplikácia</SectionTitle>
      <Card>
        <Txt>
          Deviatak – Test9 je neoficiálna cvičná aplikácia na prípravu na Testovanie 9 a prijímacie skúšky na strednú
          školu. Nie je spojená s Národným inštitútom vzdelávania a mládeže (NIVaM) ani s ním nespolupracuje.
        </Txt>
        <Txt>
          Všetky úlohy a vlastné texty v aplikácii sú pôvodné. Nie sú to úlohy z testov NIVaM ani ich upravené verzie – iba
          napodobňujú formát testu a témy, ktoré sa v ňom objavujú. Ukážky z diel klasikov (napríklad Dobšinského či
          Kukučína) pochádzajú zo starých vydaní, ktoré sú voľným dielom.
        </Txt>
        <Txt>Úlohy a vlastné texty pripravujeme s pomocou umelej inteligencie a postupne ich kontrolujú učiteľky.</Txt>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.md, fontSize: 17, fontFamily: roundedFont },
  goal: { flex: 1, alignItems: 'center', borderWidth: 1.5, borderBottomWidth: 3, borderRadius: radius.md, paddingVertical: space.sm },
  goalNumber: { fontSize: 18, fontWeight: '800', fontFamily: roundedFont },
  note: { borderRadius: radius.lg, padding: space.lg },
});
