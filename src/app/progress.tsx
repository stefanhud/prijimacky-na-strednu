import { View } from 'react-native';

import { SUBJECT_TITLES, topicsOf } from '@/content/topics';
import type { Subject } from '@/content/types';
import { successRate, topicKey } from '@/storage/progress-model';
import { resetProgress, useProgress } from '@/storage/progress';
import { Button, Card, ProgressBar, Row, Screen, SectionTitle, Txt } from '@/ui/components';
import { confirm } from '@/ui/confirm';
import { space, subjectColors, useColors } from '@/ui/theme';

const SUBJECTS: Subject[] = ['math', 'sjl'];

export default function ProgressScreen() {
  const c = useColors();
  const [progress, reload] = useProgress();
  const practised = SUBJECTS.flatMap((s) => topicsOf(s).filter((t) => progress.topics[topicKey(s, t.id)]));

  return (
    <Screen>
      <Txt variant="small" muted>
        Pokrok sa ukladá len v tomto telefóne.
      </Txt>

      {practised.length === 0 && progress.mocks.length === 0 && (
        <Card>
          <Txt>Zatiaľ tu nič nie je. Vyber si predmet a tému na úvodnej obrazovke.</Txt>
        </Card>
      )}

      {SUBJECTS.map((subject) => {
        const { accent } = subjectColors(c, subject);
        const rows = topicsOf(subject)
          .map((topic) => ({ topic, stats: progress.topics[topicKey(subject, topic.id)] }))
          .filter((r) => r.stats);
        if (!rows.length) return null;
        return (
          <View key={subject} style={{ gap: space.sm }}>
            <SectionTitle>{SUBJECT_TITLES[subject]}</SectionTitle>
            {rows.map(({ topic, stats }) => {
              const rate = successRate(stats) ?? 0;
              return (
                <Card key={topic.id}>
                  <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Txt variant="small" style={{ flex: 1, fontWeight: '600' }}>
                      {topic.title}
                    </Txt>
                    <Txt variant="bodyStrong" style={{ fontVariant: ['tabular-nums'] }}>
                      {rate} %
                    </Txt>
                  </Row>
                  <ProgressBar value={rate / 100} color={accent} />
                  <Txt variant="caption" muted>
                    Správne: {stats.correct} z {stats.attempts}
                  </Txt>
                </Card>
              );
            })}
          </View>
        );
      })}

      {progress.mocks.length > 0 && (
        <View style={{ gap: space.sm }}>
          <SectionTitle>Cvičné testy</SectionTitle>
          {progress.mocks.map((m) => (
            <Card key={m.finishedAt}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Txt variant="small" style={{ fontWeight: '600' }}>
                  {SUBJECT_TITLES[m.subject]}
                </Txt>
                <Txt variant="bodyStrong">
                  {m.score} / {m.total}
                </Txt>
              </Row>
              <Txt variant="caption" muted>
                {new Date(m.finishedAt).toLocaleDateString('sk-SK')} · {Math.max(1, Math.round(m.durationSec / 60))} min
              </Txt>
            </Card>
          ))}
        </View>
      )}

      {(practised.length > 0 || progress.mocks.length > 0) && (
        <Button
          title="Vymazať pokrok"
          kind="ghost"
          color={c.danger}
          onPress={() =>
            confirm('Vymazať pokrok?', 'Zmaže sa úspešnosť vo všetkých témach aj výsledky testov.', 'Vymazať', true).then((ok) => {
              if (ok) resetProgress().then(reload);
            })
          }
        />
      )}
    </Screen>
  );
}
