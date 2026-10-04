import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SUBJECT_TITLES, topicsOf } from '@/content/topics';
import type { Subject } from '@/content/types';
import { answeredToday, streak, successRate, topicKey, totalAnswered } from '@/storage/progress-model';
import { resetProgress, useProgress } from '@/storage/progress';
import { Button, Card, ProgressBar, Row, Screen, SectionTitle, Txt } from '@/ui/components';
import { confirm } from '@/ui/confirm';
import { Icon, type IconName } from '@/ui/icon';
import { radius, space, useColors, useSubjectPalette, TAB_BAR_TOP } from '@/ui/theme';

const SUBJECTS: Subject[] = ['math', 'sjl'];

export default function ProgressScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [progress, reload] = useProgress();
  const practised = SUBJECTS.flatMap((s) => topicsOf(s).filter((t) => progress.topics[topicKey(s, t.id)]));
  const empty = practised.length === 0 && progress.mocks.length === 0;

  return (
    <Screen contentContainerStyle={{ paddingTop: insets.top + space.lg + TAB_BAR_TOP, gap: space.lg }}>
      <Txt variant="title">Môj pokrok</Txt>

      <View style={{ flexDirection: 'row', gap: space.sm }}>
        <Stat icon="flame" color={c.amber} value={String(streak(progress))} label="séria" />
        <Stat icon="goal" color={c.amber} value={`${answeredToday(progress)}`} label="dnes vyriešené" />
        <Stat icon="check" color={c.success} value={String(totalAnswered(progress))} label="vyriešené spolu" />
      </View>

      {empty && (
        <Card>
          <Txt variant="bodyStrong">Tu uvidíš, ako ti to ide</Txt>
          <Txt muted>Vyrieš prvé úlohy na úvodnej obrazovke a objaví sa tu úspešnosť v každej téme.</Txt>
        </Card>
      )}

      {SUBJECTS.map((subject) => (
        <SubjectProgress key={subject} subject={subject} topics={progress.topics} />
      ))}

      {progress.mocks.length > 0 && (
        <View style={{ gap: space.sm }}>
          <SectionTitle>Cvičné testy</SectionTitle>
          {progress.mocks.map((m) => (
            <Card key={m.finishedAt}>
              <Row style={{ justifyContent: 'space-between' }}>
                <View>
                  <Txt variant="bodyStrong">{SUBJECT_TITLES[m.subject]}</Txt>
                  <Txt variant="caption" muted>
                    {new Date(m.finishedAt).toLocaleDateString('sk-SK')} · {Math.max(1, Math.round(m.durationSec / 60))} min
                  </Txt>
                </View>
                <Txt variant="heading">
                  {m.score} / {m.total}
                </Txt>
              </Row>
            </Card>
          ))}
        </View>
      )}

      {!empty && (
        <Button
          title="Vymazať pokrok"
          kind="ghost"
          fill={c.danger}
          onPress={() =>
            confirm('Vymazať pokrok?', 'Zmaže sa úspešnosť v témach, séria, chyby aj výsledky testov.', 'Vymazať', true).then((ok) => {
              if (ok) resetProgress().then(reload);
            })
          }
        />
      )}
    </Screen>
  );
}

/** Labels never follow the number as a noun, so no word form has to agree with it. */
function Stat({ icon, color, value, label }: { icon: IconName; color: string; value: string; label: string }) {
  const c = useColors();
  return (
    <View style={[styles.stat, { backgroundColor: c.surface, borderColor: c.border }]}>
      <Icon name={icon} color={color} size={22} />
      <Txt variant="title">{value}</Txt>
      <Txt variant="caption" muted style={{ textAlign: 'center' }}>
        {label}
      </Txt>
    </View>
  );
}

function SubjectProgress({ subject, topics }: { subject: Subject; topics: Record<string, { attempts: number; correct: number }> }) {
  const p = useSubjectPalette(subject);
  const rows = topicsOf(subject)
    .map((topic) => ({ topic, stats: topics[topicKey(subject, topic.id)] }))
    .filter((r) => r.stats);
  if (!rows.length) return null;
  return (
    <View style={{ gap: space.sm }}>
      <SectionTitle>{SUBJECT_TITLES[subject]}</SectionTitle>
      <Card>
        {rows.map(({ topic, stats }) => {
          const rate = successRate(stats) ?? 0;
          return (
            <View key={topic.id} style={{ gap: 4, paddingVertical: 2 }}>
              <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Txt variant="small" style={{ flex: 1, fontWeight: '600' }}>
                  {topic.title}
                </Txt>
                <Txt variant="small" style={{ fontWeight: '800' }}>
                  {rate} %
                </Txt>
              </Row>
              <ProgressBar value={rate / 100} color={p.main} height={8} />
              <Txt variant="caption" muted>
                Správne: {stats.correct} z {stats.attempts}
              </Txt>
            </View>
          );
        })}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  stat: { flex: 1, borderWidth: 2, borderBottomWidth: 4, borderRadius: radius.lg, paddingVertical: space.md, alignItems: 'center', gap: 2 },
});
