import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { mockTestAvailable, READING_TEXTS, SJL_MOCK_TEXTS_NEEDED, topicsWithContent } from '@/content';
import { NOUNS, withCount } from '@/content/forms';
import { areasOf, SUBJECT_TITLES } from '@/content/topics';
import type { Subject } from '@/content/types';
import { DRILL_LENGTH, MOCK_FORMAT } from '@/engine/session';
import { successRate, topicKey } from '@/storage/progress-model';
import { useProgress } from '@/storage/progress';
import { Button, Card, Pill, ProgressBar, Row, Screen, SectionTitle, Txt } from '@/ui/components';
import { space, subjectColors, useColors } from '@/ui/theme';

export default function SubjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const subject: Subject = id === 'sjl' ? 'sjl' : 'math';
  const c = useColors();
  const { accent, soft } = subjectColors(c, subject);
  const [progress] = useProgress();
  const topics = topicsWithContent(subject);
  const format = MOCK_FORMAT[subject];

  return (
    <Screen>
      <Stack.Screen options={{ title: SUBJECT_TITLES[subject] }} />

      {mockTestAvailable(subject) ? (
        <Card style={{ backgroundColor: soft, borderColor: soft }}>
          <Txt variant="heading">Cvičný test</Txt>
          <Txt variant="small">
            Ako v skutočnom teste: {format.summary}. Na všetko máš {withCount(format.minutes, NOUNS.minuta)}.
          </Txt>
          <Button title="Začať cvičný test" color={accent} onPress={() => router.push({ pathname: '/mock', params: { subject } })} />
        </Card>
      ) : (
        <Card style={{ backgroundColor: c.surfaceMuted }}>
          <Txt variant="heading">Cvičný test pripravujeme</Txt>
          <Txt variant="small" muted>
            Test zo slovenčiny má 3 ukážky so 7 úlohami a 9 samostatných úloh. Spustíme ho, keď budú pripravené všetky ukážky
            (zatiaľ {READING_TEXTS.length} z {SJL_MOCK_TEXTS_NEEDED}). Dovtedy si môžeš precvičovať úlohy nižšie.
          </Txt>
        </Card>
      )}

      {subject === 'math' && (
        <Button title="Prehľad vzorcov" kind="secondary" onPress={() => router.push('/formulas')} />
      )}

      {subject === 'sjl' && (
        <>
          <SectionTitle>Ukážky s úlohami</SectionTitle>
          {READING_TEXTS.map((text) => (
            <Card
              key={text.id}
              onPress={() => router.push({ pathname: '/drill', params: { subject, text: text.id } })}
              accessibilityLabel={`Ukážka ${text.title}`}>
              <Txt variant="bodyStrong">{text.title}</Txt>
              <Txt variant="small" muted>
                {withCount(text.taskIds.length, NOUNS.uloha)} · {text.source.kind === 'own' ? 'pôvodný text' : text.source.author}
              </Txt>
            </Card>
          ))}
        </>
      )}

      {areasOf(subject).map((area) => {
        const inArea = topics.filter((t) => t.topic.area === area.id);
        if (!inArea.length) return null;
        return (
          <View key={area.id} style={{ gap: space.sm }}>
            <SectionTitle>{area.title}</SectionTitle>
            {inArea.map(({ topic, staticCount, generated }) => {
              const stats = progress.topics[topicKey(subject, topic.id)];
              const rate = successRate(stats);
              const count = generated ? DRILL_LENGTH : Math.min(staticCount, DRILL_LENGTH);
              return (
                <Card
                  key={topic.id}
                  onPress={() => router.push({ pathname: '/drill', params: { subject, topic: topic.id } })}
                  accessibilityLabel={topic.title}>
                  <Txt variant="bodyStrong">{topic.title}</Txt>
                  <Row style={{ justifyContent: 'space-between' }}>
                    <Txt variant="small" muted>
                      {withCount(count, NOUNS.uloha)}
                      {generated ? ' · stále nové' : ''}
                    </Txt>
                    {rate !== null && (
                      <Pill label={`${rate} %`} color={rate >= 70 ? c.success : rate >= 40 ? c.warning : c.danger} background={rate >= 70 ? c.successSoft : rate >= 40 ? c.warningSoft : c.dangerSoft} />
                    )}
                  </Row>
                  {rate !== null && <ProgressBar value={rate / 100} color={accent} />}
                </Card>
              );
            })}
          </View>
        );
      })}
    </Screen>
  );
}
