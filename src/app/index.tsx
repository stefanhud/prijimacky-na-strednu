import { router } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { mockTestAvailable, READING_TEXTS, topicsWithContent } from '@/content';
import { NOUNS, withCount } from '@/content/forms';
import { SUBJECT_TITLES } from '@/content/topics';
import type { Subject } from '@/content/types';
import { Card, Pill, Row, Screen, Txt } from '@/ui/components';
import { space, subjectColors, useColors } from '@/ui/theme';

const EXAM_DATE = new Date(2027, 2, 17); // 17. 3. 2027

function daysUntilExam(): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((EXAM_DATE.getTime() - today.getTime()) / 86_400_000);
}

export default function Home() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const days = daysUntilExam();

  return (
    <Screen contentContainerStyle={{ paddingTop: insets.top + space.xl, gap: space.lg }}>
      <View style={{ gap: space.xs }}>
        <Txt variant="title">Prijímačky na strednú</Txt>
        <Txt muted>Príprava na Testovanie 9 z matematiky a slovenčiny</Txt>
      </View>

      {days > 0 && (
        <Card style={{ backgroundColor: c.surfaceMuted }}>
          <Txt variant="small" muted>
            Testovanie 9 · 17. marca 2027
          </Txt>
          <Txt variant="heading">o {withCount(days, NOUNS.den)}</Txt>
        </Card>
      )}

      <SubjectCard subject="math" />
      <SubjectCard subject="sjl" />

      <Row style={{ gap: space.md }}>
        <Card style={{ flex: 1 }} onPress={() => router.push('/progress')} accessibilityLabel="Môj pokrok">
          <Txt variant="bodyStrong">Môj pokrok</Txt>
          <Txt variant="small" muted>
            Úspešnosť podľa tém
          </Txt>
        </Card>
        <Card style={{ flex: 1 }} onPress={() => router.push('/about')} accessibilityLabel="O aplikácii">
          <Txt variant="bodyStrong">O aplikácii</Txt>
          <Txt variant="small" muted>
            Testy z minulých rokov
          </Txt>
        </Card>
      </Row>

      <Txt variant="caption" muted style={{ textAlign: 'center' }}>
        Neoficiálna cvičná aplikácia. Nie je spojená s NIVaM.
      </Txt>
    </Screen>
  );
}

function SubjectCard({ subject }: { subject: Subject }) {
  const c = useColors();
  const { accent, soft } = subjectColors(c, subject);
  const topics = topicsWithContent(subject).length;
  const details =
    subject === 'math'
      ? `${withCount(topics, NOUNS.tema)} na precvičovanie`
      : `${withCount(READING_TEXTS.length, NOUNS.ukazka)} s úlohami`;
  return (
    <Card onPress={() => router.push({ pathname: '/subject/[id]', params: { id: subject } })} accessibilityLabel={SUBJECT_TITLES[subject]} style={{ borderLeftWidth: 5, borderLeftColor: accent }}>
      <Txt variant="heading">{SUBJECT_TITLES[subject]}</Txt>
      <Txt variant="small" muted>
        {details}
      </Txt>
      <Row>
        {mockTestAvailable(subject) ? (
          <Pill label={subject === 'math' ? 'Cvičný test 30 úloh · 90 min' : 'Cvičný test 30 úloh · 70 min'} color={accent} background={soft} />
        ) : (
          <Pill label="Cvičný test pripravujeme" color={c.textMuted} background={c.surfaceMuted} />
        )}
      </Row>
    </Card>
  );
}
