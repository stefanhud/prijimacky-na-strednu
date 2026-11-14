import { router, Stack, useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { MATH_SETS, mockTestAvailable, READING_TEXTS, SJL_MOCK_TEXTS_NEEDED, topicsWithContent } from '@/content';
import { NOUNS, withCount } from '@/content/forms';
import { areasOf, SUBJECT_TITLES } from '@/content/topics';
import type { Subject } from '@/content/types';
import { daysUntilExam, readiness, topicsPerWeek } from '@/engine/readiness';
import { recommendTopics, topicStars as stars } from '@/engine/recommend';
import { DRILL_LENGTH, MOCK_FORMAT } from '@/engine/session';
import { successRate, topicKey, type Progress } from '@/storage/progress-model';
import { useProgress } from '@/storage/progress';
import { Button, Card, Row, Screen, SectionTitle, Txt } from '@/ui/components';
import { tap } from '@/ui/haptics';
import { Icon } from '@/ui/icon';
import { Chapter, LeaderRow, Ruler, Stamp } from '@/ui/notebook';
import { EDGE, space, useColors, useSubjectPalette } from '@/ui/theme';

export default function SubjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const subject: Subject = id === 'sjl' ? 'sjl' : 'math';
  const c = useColors();
  const p = useSubjectPalette(subject);
  const [progress] = useProgress();
  const topics = topicsWithContent(subject);
  const format = MOCK_FORMAT[subject];
  const ready = readiness(progress, subject);
  // "Ďalej" marks the topic the app would recommend next in this subject.
  const next = recommendTopics(progress, 100).find((r) => r.subject === subject)?.topic.id;

  return (
    <Screen>
      <Stack.Screen options={{ title: SUBJECT_TITLES[subject] }} />

      <ReadinessCard subject={subject} percent={ready.percent} topicsToGo={ready.topicsToGo} />

      {mockTestAvailable(subject) ? (
        <Card style={{ borderColor: p.main, borderBottomColor: p.edge, borderBottomWidth: EDGE, gap: space.md }}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt variant="heading">Cvičný test</Txt>
              <Txt variant="small" muted>
                Ako v skutočnom teste: {format.summary}.
              </Txt>
            </View>
            <Stamp label={`${format.minutes} min`} color={c.danger} icon={<Icon name="timer" size={14} color={c.danger} />} rotate={6} />
          </Row>
          <Button
            title="Začať cvičný test"
            fill={p.main}
            edge={p.edge}
            onPress={() => router.push({ pathname: '/mock', params: { subject } })}
          />
        </Card>
      ) : (
        <Card style={{ backgroundColor: c.surfaceMuted }}>
          <Row>
            <Icon name="lock" color={c.textMuted} size={20} />
            <Txt variant="heading">Cvičný test pripravujeme</Txt>
          </Row>
          <Txt variant="small" muted>
            Test zo slovenčiny má 3 ukážky so 7 úlohami a 9 samostatných úloh. Spustíme ho, keď budú pripravené všetky ukážky
            (zatiaľ {READING_TEXTS.length} z {SJL_MOCK_TEXTS_NEEDED}). Dovtedy si môžeš precvičovať úlohy nižšie.
          </Txt>
        </Card>
      )}

      <Button
        title={subject === 'math' ? 'Prehľad vzorcov' : 'Teória literatúry a jazyka'}
        kind="secondary"
        icon={<Icon name={subject === 'math' ? 'formulas' : 'books'} color={p.main} size={18} />}
        onPress={() => router.push({ pathname: '/prehlad/[subject]', params: { subject } })}
      />

      <SectionTitle>Obsah</SectionTitle>
      <Txt variant="small" muted style={{ marginTop: -space.xs }}>
        Každá téma je jedna kapitola. Zbieraj hviezdy – od dvoch hviezd je téma na dobrej ceste.
      </Txt>
      {areasOf(subject)
        .filter((area) => topics.some((t) => t.topic.area === area.id))
        .map((area, a) => {
          const inArea = topics.filter((t) => t.topic.area === area.id);
          const areaPercent = ready.areas.find((x) => x.area === area.id)?.percent ?? 0;
          return (
            <Card key={area.id} style={{ gap: 0, paddingTop: space.md }}>
              <Chapter number={`${a + 1}`} title={area.title} color={p.main} right={`${areaPercent}\u00a0%`} />
              {inArea.map(({ topic, staticCount, generated }, i) => (
                <TopicRow
                  key={topic.id}
                  subject={subject}
                  progress={progress}
                  number={`${a + 1}.${i + 1}`}
                  topicId={topic.id}
                  title={topic.title}
                  count={generated ? DRILL_LENGTH : Math.min(staticCount, DRILL_LENGTH)}
                  generated={generated}
                  next={topic.id === next}
                  last={i === inArea.length - 1}
                />
              ))}
            </Card>
          );
        })}

      {subject === 'math' && MATH_SETS.length > 0 && (
        <View style={{ gap: space.md }}>
          <SectionTitle>Zadania s viacerými úlohami</SectionTitle>
          <Txt variant="small" muted style={{ marginTop: -space.xs }}>
            Jedno zadanie s tabuľkou alebo obrázkom a k nemu tri úlohy – ako v skutočnom teste. Zakaždým s novými číslami.
          </Txt>
          <Card style={{ gap: 0, paddingVertical: space.xs }}>
            {MATH_SETS.map((set, i) => (
              <PressRow
                key={set.id}
                last={i === MATH_SETS.length - 1}
                onPress={() => router.push({ pathname: '/drill', params: { subject, set: set.id } })}
                accessibilityLabel={`Zadanie ${set.title}`}>
                <LeaderRow
                  title={<Txt variant="bodyStrong">{set.title}</Txt>}
                  right={
                    <Txt variant="small" muted>
                      {withCount(set.tasks.length, NOUNS.uloha)}
                    </Txt>
                  }
                />
                <Txt variant="caption" muted>
                  {set.about}
                </Txt>
              </PressRow>
            ))}
          </Card>
        </View>
      )}

      {subject === 'sjl' &&
        // The classics (public-domain excerpts) first, then our own texts.
        [
          { title: 'Ukážky zo slovenskej klasiky', texts: READING_TEXTS.filter((t) => t.source.kind !== 'own') },
          { title: 'Ďalšie ukážky s úlohami', texts: READING_TEXTS.filter((t) => t.source.kind === 'own') },
        ].map((group) => (
          <View key={group.title} style={{ gap: space.md }}>
            <SectionTitle>{group.title}</SectionTitle>
            <Card style={{ gap: 0, paddingVertical: space.xs }}>
              {group.texts.map((text, i) => (
                <PressRow
                  key={text.id}
                  last={i === group.texts.length - 1}
                  onPress={() => router.push({ pathname: '/drill', params: { subject, text: text.id } })}
                  accessibilityLabel={`Ukážka ${text.title}`}>
                  <LeaderRow
                    title={<Txt variant="bodyStrong">{text.title}</Txt>}
                    right={
                      <Txt variant="small" muted>
                        {withCount(text.taskIds.length, NOUNS.uloha)}
                      </Txt>
                    }
                  />
                  <Txt variant="caption" muted>
                    {text.source.kind === 'own' ? 'pôvodný text' : text.source.author}
                  </Txt>
                </PressRow>
              ))}
            </Card>
          </View>
        ))}
    </Screen>
  );
}

/** A row in a notebook list: pressable, with a thin rule under it. */
function PressRow({
  children,
  onPress,
  accessibilityLabel,
  last,
}: {
  children: ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
  last?: boolean;
}) {
  const c = useColors();
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.pressRow,
        !last && { borderBottomWidth: StyleSheet.hairlineWidth * 2, borderBottomColor: c.rule },
        pressed && { backgroundColor: c.surfaceMuted },
      ]}>
      {children}
    </Pressable>
  );
}

/** Readiness for the test, the countdown and a weekly plan – the percentage on a ruler. */
function ReadinessCard({ subject, percent, topicsToGo }: { subject: Subject; percent: number; topicsToGo: number }) {
  const c = useColors();
  const p = useSubjectPalette(subject);
  const days = daysUntilExam();
  const perWeek = topicsPerWeek(topicsToGo);
  return (
    <Card style={{ gap: space.sm }}>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <View style={{ gap: 2, flex: 1 }}>
          <Txt variant="heading">Pripravenosť na test</Txt>
          {days > 0 && (
            <Txt variant="small" muted>
              Test je o {withCount(days, NOUNS.den)}
            </Txt>
          )}
        </View>
        <Txt variant="title" color={p.main} style={{ fontSize: 38, lineHeight: 44 }}>
          {`${percent}\u00a0%`}
        </Txt>
      </Row>
      <Ruler value={percent / 100} color={p.main} />
      <Txt variant="small">
        <Txt variant="small" style={{ fontWeight: '600', backgroundColor: c.highlight }}>
          {topicsToGo === 0
            ? 'Všetky témy máš aspoň na dve hviezdy. Teraz cvičné testy a tretie hviezdy!'
            : days > 0
              ? `Plán: ${withCount(perWeek, NOUNS.tema)} za týždeň a do testu budú všetky témy aspoň na dve hviezdy.`
              : `Na dve hviezdy ešte chýba: ${withCount(topicsToGo, NOUNS.tema)}.`}
        </Txt>
      </Txt>
      <Txt variant="caption" muted>
        Počítame z hviezd v témach. Témy, ktorých je v teste viac, majú väčšiu váhu.
      </Txt>
    </Card>
  );
}

/** One topic as a line of the table of contents: number, title … stars; the recommended one highlighted. */
function TopicRow({
  subject,
  progress,
  number,
  topicId,
  title,
  count,
  generated,
  next,
  last,
}: {
  subject: Subject;
  progress: Progress;
  number: string;
  topicId: string;
  title: string;
  count: number;
  generated: boolean;
  next: boolean;
  last: boolean;
}) {
  const c = useColors();
  const p = useSubjectPalette(subject);
  const stats = progress.topics[topicKey(subject, topicId)];
  const rate = successRate(stats);
  const earned = stars(stats);
  const label = (
    <Txt variant="bodyStrong">
      <Txt variant="small" color={p.main} style={{ fontWeight: '700' }}>
        {number}
        {'  '}
      </Txt>
      {/* The recommended topic is marked with a highlighter. */}
      <Txt variant="bodyStrong" style={next ? { backgroundColor: c.highlight } : undefined}>
        {title}
      </Txt>
    </Txt>
  );
  return (
    <PressRow
      last={last}
      onPress={() => router.push({ pathname: '/drill', params: { subject, topic: topicId } })}
      accessibilityLabel={`${title}, ${earned} z 3 hviezd${next ? ', odporúčaná ďalšia téma' : ''}`}>
      <LeaderRow
        title={label}
        right={
          <Row style={{ gap: 1 }}>
            {[0, 1, 2].map((i) => (
              <Icon key={i} name="star" size={15} color={i < earned ? c.amber : c.border} />
            ))}
          </Row>
        }
      />
      <Txt variant="caption" muted>
        {next && <Txt variant="caption" color={c.amberText} style={{ fontWeight: '800' }}>{'Ďalej na rade · '}</Txt>}
        {withCount(count, NOUNS.uloha)}
        {generated ? ' · zakaždým nové' : ''}
        {rate !== null ? ` · úspešnosť ${rate}\u00a0%` : ''}
      </Txt>
    </PressRow>
  );
}

const styles = StyleSheet.create({
  pressRow: { paddingVertical: space.sm, marginHorizontal: -space.sm, paddingHorizontal: space.sm, borderRadius: 6 },
});
