import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { mockTestAvailable, READING_TEXTS, SJL_MOCK_TEXTS_NEEDED, topicsWithContent } from '@/content';
import { NOUNS, withCount } from '@/content/forms';
import { areasOf, SUBJECT_TITLES } from '@/content/topics';
import type { Subject } from '@/content/types';
import { DRILL_LENGTH, MOCK_FORMAT } from '@/engine/session';
import { successRate, topicKey, type TopicStats } from '@/storage/progress-model';
import { useProgress } from '@/storage/progress';
import { Button, Card, ProgressBar, Row, Screen, SectionTitle, Txt } from '@/ui/components';
import { Icon } from '@/ui/icon';
import { radius, space, useColors, useSubjectPalette } from '@/ui/theme';

/** 0–3 stars: 30 %, 60 %, and 85 % over at least 10 answers. */
function stars(stats: TopicStats | undefined): number {
  const rate = successRate(stats);
  if (rate === null || !stats) return 0;
  if (rate >= 85 && stats.attempts >= 10) return 3;
  if (rate >= 60) return 2;
  return rate >= 30 ? 1 : 0;
}

export default function SubjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const subject: Subject = id === 'sjl' ? 'sjl' : 'math';
  const c = useColors();
  const p = useSubjectPalette(subject);
  const [progress] = useProgress();
  const topics = topicsWithContent(subject);
  const format = MOCK_FORMAT[subject];

  return (
    <Screen>
      <Stack.Screen options={{ title: SUBJECT_TITLES[subject] }} />

      {mockTestAvailable(subject) ? (
        <View style={[styles.hero, { backgroundColor: p.soft }]}>
          <Row>
            <Icon name="test" color={p.main} size={22} />
            <Txt variant="heading" color={p.softText}>
              Cvičný test
            </Txt>
          </Row>
          <Txt variant="small" color={p.softText}>
            Ako v skutočnom teste: {format.summary}. Na všetko máš {withCount(format.minutes, NOUNS.minuta)}.
          </Txt>
          <Button
            title="Začať cvičný test"
            fill={p.main}
            edge={p.edge}
            onPress={() => router.push({ pathname: '/mock', params: { subject } })}
          />
        </View>
      ) : (
        <View style={[styles.hero, { backgroundColor: c.surfaceMuted }]}>
          <Row>
            <Icon name="lock" color={c.textMuted} size={20} />
            <Txt variant="heading">Cvičný test pripravujeme</Txt>
          </Row>
          <Txt variant="small" muted>
            Test zo slovenčiny má 3 ukážky so 7 úlohami a 9 samostatných úloh. Spustíme ho, keď budú pripravené všetky ukážky
            (zatiaľ {READING_TEXTS.length} z {SJL_MOCK_TEXTS_NEEDED}). Dovtedy si môžeš precvičovať úlohy nižšie.
          </Txt>
        </View>
      )}

      <Button
        title={subject === 'math' ? 'Prehľad vzorcov' : 'Teória literatúry a jazyka'}
        kind="secondary"
        icon={<Icon name={subject === 'math' ? 'formulas' : 'books'} color={p.main} size={18} />}
        onPress={() => router.push({ pathname: '/prehlad/[subject]', params: { subject } })}
      />

      {subject === 'sjl' && (
        <>
          <SectionTitle>Ukážky s úlohami</SectionTitle>
          {READING_TEXTS.map((text) => (
            <Card
              key={text.id}
              onPress={() => router.push({ pathname: '/drill', params: { subject, text: text.id } })}
              accessibilityLabel={`Ukážka ${text.title}`}>
              <Row style={{ gap: space.md }}>
                <View style={[styles.icon, { backgroundColor: p.soft }]}>
                  <Icon name="book" color={p.main} size={20} />
                </View>
                <View style={{ flex: 1 }}>
                  <Txt variant="bodyStrong">{text.title}</Txt>
                  <Txt variant="small" muted>
                    {withCount(text.taskIds.length, NOUNS.uloha)} · {text.source.kind === 'own' ? 'pôvodný text' : text.source.author}
                  </Txt>
                </View>
                <Icon name="chevron" color={c.textFaint} size={16} />
              </Row>
            </Card>
          ))}
        </>
      )}

      {areasOf(subject).map((area) => {
        const inArea = topics.filter((t) => t.topic.area === area.id);
        if (!inArea.length) return null;
        return (
          <View key={area.id} style={{ gap: space.sm + 2 }}>
            <SectionTitle>{area.title}</SectionTitle>
            {inArea.map(({ topic, staticCount, generated }) => {
              const stats = progress.topics[topicKey(subject, topic.id)];
              const rate = successRate(stats);
              const count = generated ? DRILL_LENGTH : Math.min(staticCount, DRILL_LENGTH);
              const earned = stars(stats);
              return (
                <Card
                  key={topic.id}
                  onPress={() => router.push({ pathname: '/drill', params: { subject, topic: topic.id } })}
                  accessibilityLabel={topic.title}>
                  <Row style={{ alignItems: 'flex-start' }}>
                    <Txt variant="bodyStrong" style={{ flex: 1 }}>
                      {topic.title}
                    </Txt>
                    <Row style={{ gap: 2 }}>
                      {[0, 1, 2].map((i) => (
                        <Icon key={i} name="star" size={16} color={i < earned ? c.amber : c.border} />
                      ))}
                    </Row>
                  </Row>
                  {rate !== null && <ProgressBar value={rate / 100} color={p.main} height={8} />}
                  <Txt variant="caption" muted>
                    {withCount(count, NOUNS.uloha)}
                    {generated ? ' · zakaždým nové' : ''}
                    {rate !== null ? ` · úspešnosť ${rate} %` : ''}
                  </Txt>
                </Card>
              );
            })}
          </View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.xl, padding: space.lg, gap: space.md },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
