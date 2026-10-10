import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { mockTestAvailable, READING_TEXTS, SJL_MOCK_TEXTS_NEEDED, topicsWithContent } from '@/content';
import { NOUNS, withCount } from '@/content/forms';
import { areasOf, SUBJECT_TITLES } from '@/content/topics';
import type { Subject } from '@/content/types';
import { daysUntilExam, GOOD_STARS, readiness, topicsPerWeek } from '@/engine/readiness';
import { recommendTopics, topicStars as stars } from '@/engine/recommend';
import { DRILL_LENGTH, MOCK_FORMAT } from '@/engine/session';
import { successRate, topicKey, type Progress } from '@/storage/progress-model';
import { useProgress } from '@/storage/progress';
import { Button, Card, ProgressBar, Row, Screen, SectionTitle, Txt } from '@/ui/components';
import { Icon } from '@/ui/icon';
import { EDGE, radius, space, useColors, useSubjectPalette } from '@/ui/theme';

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


      <SectionTitle>Cesta k testu</SectionTitle>
      <Txt variant="small" muted style={{ marginTop: -space.sm }}>
        Každá zastávka je jedna téma. Zbieraj hviezdy – od dvoch hviezd je téma na dobrej ceste.
      </Txt>
      {areasOf(subject).map((area) => {
        const inArea = topics.filter((t) => t.topic.area === area.id);
        if (!inArea.length) return null;
        const areaPercent = ready.areas.find((a) => a.area === area.id)?.percent ?? 0;
        return (
          <View key={area.id}>
            <View style={[styles.sign, { backgroundColor: p.soft }]}>
              <Txt variant="bodyStrong" color={p.softText} style={{ flex: 1 }}>
                {area.title}
              </Txt>
              <Txt variant="small" color={p.softText} style={{ fontWeight: '800' }}>
                {areaPercent} %
              </Txt>
            </View>
            {inArea.map(({ topic, staticCount, generated }, i) => (
              <Stop
                key={topic.id}
                subject={subject}
                progress={progress}
                topicId={topic.id}
                title={topic.title}
                count={generated ? DRILL_LENGTH : Math.min(staticCount, DRILL_LENGTH)}
                generated={generated}
                next={topic.id === next}
                last={i === inArea.length - 1}
              />
            ))}
          </View>
        );
      })}

      {subject === 'sjl' && (
        <>
          {/* The classics (public-domain excerpts) first, then our own texts. */}
          {[
            { title: 'Ukážky zo slovenskej klasiky', texts: READING_TEXTS.filter((t) => t.source.kind !== 'own') },
            { title: 'Ďalšie ukážky s úlohami', texts: READING_TEXTS.filter((t) => t.source.kind === 'own') },
          ].map((group) => (
            <View key={group.title} style={{ gap: space.md }}>
              <SectionTitle>{group.title}</SectionTitle>
              {group.texts.map((text) => (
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
            </View>
          ))}
        </>
      )}
    </Screen>
  );
}

/** Readiness for the test, the countdown and a weekly plan. */
function ReadinessCard({ subject, percent, topicsToGo }: { subject: Subject; percent: number; topicsToGo: number }) {
  const p = useSubjectPalette(subject);
  const c = useColors();
  const days = daysUntilExam();
  const perWeek = topicsPerWeek(topicsToGo);
  return (
    <View style={[styles.ready, { backgroundColor: p.main, borderBottomColor: p.edge }]}>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <View style={{ gap: 2 }}>
          <Row style={{ gap: 6 }}>
            <Icon name="map" color={c.onColor} size={18} />
            <Txt variant="bodyStrong" color={c.onColor}>
              Pripravenosť na test
            </Txt>
          </Row>
          {days > 0 && (
            <Txt variant="small" color={p.onMainMuted}>
              Test je o {withCount(days, NOUNS.den)}
            </Txt>
          )}
        </View>
        <Txt variant="display" color={c.onColor}>
          {percent} %
        </Txt>
      </Row>
      <ProgressBar value={percent / 100} color={c.amber} track="rgba(255,255,255,0.25)" height={12} />
      <Txt variant="small" color={p.onMainMuted}>
        {topicsToGo === 0
          ? 'Všetky témy máš aspoň na dve hviezdy. Teraz cvičné testy a tretie hviezdy!'
          : days > 0
            ? `Plán: ${withCount(perWeek, NOUNS.tema)} za týždeň a do testu budú všetky témy aspoň na dve hviezdy.`
            : `Na dve hviezdy ešte chýba: ${withCount(topicsToGo, NOUNS.tema)}.`}
      </Txt>
      <Txt variant="caption" color={p.onMainMuted}>
        Počítame z hviezd v témach. Témy, ktorých je v teste viac, majú väčšiu váhu.
      </Txt>
    </View>
  );
}

/** One topic on the road: a stop that fills up with the stars, and the topic card next to it. */
function Stop({
  subject,
  progress,
  topicId,
  title,
  count,
  generated,
  next,
  last,
}: {
  subject: Subject;
  progress: Progress;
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
  const node =
    earned === 3
      ? { fill: c.amber, border: c.amber, icon: 'check' as const, color: c.onColor }
      : earned >= GOOD_STARS
        ? { fill: p.main, border: p.main, icon: 'star' as const, color: c.onColor }
        : stats
          ? { fill: p.soft, border: p.main, icon: 'star' as const, color: p.main }
          : { fill: c.background, border: c.borderStrong, icon: null, color: c.textFaint };
  return (
    <View style={styles.stop}>
      <View style={styles.rail}>
        <View style={[styles.line, { backgroundColor: c.border, flexGrow: 0, height: space.md }]} />
        <View style={[styles.node, { backgroundColor: node.fill, borderColor: node.border }]}>
          {node.icon && <Icon name={node.icon} color={node.color} size={14} />}
        </View>
        {!last && <View style={[styles.line, { backgroundColor: earned >= GOOD_STARS ? p.main : c.border }]} />}
      </View>
      <Card
        onPress={() => router.push({ pathname: '/drill', params: { subject, topic: topicId } })}
        accessibilityLabel={`${title}${next ? ', odporúčaná ďalšia téma' : ''}`}
        style={[{ flex: 1, marginTop: space.sm }, next && { borderColor: p.main, borderBottomColor: p.edge }]}>
        {next && (
          <View style={[styles.next, { backgroundColor: p.main }]}>
            <Txt variant="caption" color={c.onColor} style={{ fontWeight: '800' }}>
              Ďalej
            </Txt>
          </View>
        )}
        <Row style={{ alignItems: 'flex-start' }}>
          <Txt variant="bodyStrong" style={{ flex: 1 }}>
            {title}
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
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.xl, padding: space.lg, gap: space.md },
  ready: { borderRadius: radius.xl, padding: space.lg, gap: space.sm, borderBottomWidth: EDGE + 1 },
  sign: { flexDirection: 'row', alignItems: 'center', gap: space.sm, borderRadius: radius.md, paddingVertical: space.sm, paddingHorizontal: space.md, marginTop: space.md },
  stop: { flexDirection: 'row', alignItems: 'stretch', gap: space.sm },
  rail: { width: 30, alignItems: 'center' },
  line: { width: 4, flexGrow: 1, borderRadius: 2 },
  node: { width: 30, height: 30, borderRadius: 15, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  next: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 2 },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
