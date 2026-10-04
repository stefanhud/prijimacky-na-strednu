import Constants from 'expo-constants';
import { openBrowserAsync } from 'expo-web-browser';
import { Linking, Platform } from 'react-native';

import { Button, Card, Screen, SectionTitle, Txt } from '@/ui/components';

/** NIVaM's Testovanie 9 page; past tests are listed under each school year. */
const NUCEM_T9_URL = 'https://www2.nucem.sk/sk/merania/narodne-merania/testovanie-9';

function openLink(url: string) {
  // In-app Safari view on the phone, a new tab on web.
  if (Platform.OS === 'web') Linking.openURL(url);
  else openBrowserAsync(url).catch(() => Linking.openURL(url));
}

export default function About() {
  const version = Constants.expoConfig?.version ?? '';
  return (
    <Screen>
      <Card>
        <Txt variant="heading">Neoficiálna aplikácia</Txt>
        <Txt>
          Prijímačky na strednú je neoficiálna cvičná aplikácia na prípravu na Testovanie 9 a prijímacie skúšky na strednú
          školu. Nie je spojená s Národným inštitútom vzdelávania a mládeže (NIVaM) ani s ním nespolupracuje.
        </Txt>
        <Txt>
          Všetky úlohy a texty v aplikácii sú pôvodné. Nie sú to úlohy z testov NIVaM ani ich upravené verzie – iba
          napodobňujú formát testu a témy, ktoré sa v ňom objavujú.
        </Txt>
      </Card>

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
        <Txt>Termín: 17. marca 2027 (náhradný termín 31. marca 2027).</Txt>
        <Txt>Matematika: 30 úloh, 90 minút. Slovenský jazyk a literatúra: 30 úloh, 70 minút.</Txt>
      </Card>

      <SectionTitle>Súkromie</SectionTitle>
      <Card>
        <Txt>
          Aplikácia nemá účty ani server. Tvoj pokrok sa ukladá iba v tomto telefóne a nikam sa neposiela. Zmazať ho môžeš v
          časti Môj pokrok.
        </Txt>
      </Card>

      <SectionTitle>Testovacia verzia</SectionTitle>
      <Card>
        <Txt variant="small">
          Verzia {version} pre recenzentky. Pod každou úlohou je jej kód (napríklad m-ukazka-3 alebo rovnica:mc:404). Ak v
          úlohe nájdeš chybu, pošli autorovi kód úlohy spolu s pripomienkou – podľa kódu sa dá presne tá istá úloha znova
          zobraziť.
        </Txt>
      </Card>
    </Screen>
  );
}
