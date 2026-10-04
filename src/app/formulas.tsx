import { router } from 'expo-router';
import { View } from 'react-native';

import { Button, Card, Screen, SectionTitle, Txt } from '@/ui/components';
import { space } from '@/ui/theme';

/**
 * Our own formula overview for the math mock test (the real test comes with NIVaM's sheet,
 * which we don't copy). Only topics that are tested: no cylinder, cone, sphere or pyramid.
 */
const SECTIONS: { title: string; rows: [string, string][] }[] = [
  {
    title: 'Percentá a pomer',
    rows: [
      ['p % z čísla a', 'a · p : 100'],
      ['zľava o p %', 'nová cena = cena · (1 − p : 100)'],
      ['zdraženie o p %', 'nová cena = cena · (1 + p : 100)'],
      ['rozdelenie v pomere a : b', 'jeden diel = celok : (a + b)'],
    ],
  },
  {
    title: 'Rovinné útvary',
    rows: [
      ['štvorec', 'o = 4 · a,  S = a²'],
      ['obdĺžnik', 'o = 2 · (a + b),  S = a · b'],
      ['trojuholník', 'o = a + b + c,  S = a · vₐ : 2'],
      ['rovnobežník', 'S = a · vₐ'],
      ['lichobežník', 'S = (a + c) · v : 2'],
      ['kruh, kružnica', 'o = 2 · π · r = π · d,  S = π · r²'],
      ['Pytagorova veta', 'c² = a² + b²  (c je prepona)'],
    ],
  },
  {
    title: 'Telesá',
    rows: [
      ['kocka', 'V = a³,  S = 6 · a²'],
      ['kváder', 'V = a · b · c,  S = 2 · (ab + bc + ac)'],
      ['hranol', 'V = S podstavy · v,  S = 2 · S podstavy + S plášťa'],
    ],
  },
  {
    title: 'Jednotky',
    rows: [
      ['objem', '1 l = 1 dm³ = 1 000 cm³,  1 m³ = 1 000 l'],
      ['obsah', '1 m² = 100 dm² = 10 000 cm²,  1 ha = 10 000 m²'],
      ['čas', '1 h = 60 min = 3 600 s'],
    ],
  },
  {
    title: 'Štatistika a pravdepodobnosť',
    rows: [
      ['aritmetický priemer', '(x₁ + x₂ + … + xₙ) : n'],
      ['pravdepodobnosť', 'počet priaznivých možností : počet všetkých možností'],
    ],
  },
];

export default function Formulas() {
  return (
    <Screen>
      <Txt variant="small" muted>
        Vlastný prehľad vzorcov tejto aplikácie. V skutočnom teste dostaneš prehľad vzorcov od NIVaM.
      </Txt>
      {SECTIONS.map((section) => (
        <View key={section.title} style={{ gap: space.sm }}>
          <SectionTitle>{section.title}</SectionTitle>
          <Card>
            {section.rows.map(([name, formula]) => (
              <View key={name} style={{ gap: 2 }}>
                <Txt variant="caption" muted>
                  {name}
                </Txt>
                <Txt variant="bodyStrong">{formula}</Txt>
              </View>
            ))}
          </Card>
        </View>
      ))}
      <Button title="Zavrieť" kind="secondary" onPress={() => router.back()} />
    </Screen>
  );
}
