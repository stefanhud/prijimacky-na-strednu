import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { topicsWithContent } from '@/content';
import { areasOf, SUBJECT_TITLES } from '@/content/topics';
import type { Subject } from '@/content/types';
import { BADGES } from '@/engine/badges';
import { recommendTopics, summarize, topicStars } from '@/engine/recommend';
import { answeredToday, streak, successRate, topicKey, totalAnswered, type Progress } from '@/storage/progress-model';
import { resetProgress, useProgress } from '@/storage/progress';
import { Button, Card, Row, Screen, SectionTitle, Txt } from '@/ui/components';
import { confirm } from '@/ui/confirm';
import { tap } from '@/ui/haptics';
import { Icon, type IconName } from '@/ui/icon';
import { BadgeGrid } from '@/ui/badges';
import { Ruler } from '@/ui/notebook';
import { RecommendationCard } from '@/ui/recommendation-card';
import { radius, space, useColors, useSubjectPalette, TAB_BAR_TOP } from '@/ui/theme';

const SUBJECTS: Subject[] = ['math', 'sjl'];

const startDrill = (subject: Subject, topic: string) => router.push({ pathname: '/drill', params: { subject, topic } });

export default function ProgressScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [progress, reload] = useProgress();
  const empty = Object.keys(progress.topics).length === 0 && progress.mocks.length === 0;
  const next = recommendTopics(progress);

  return (
    <Screen statusBarShade contentContainerStyle={{ paddingTop: insets.top + space.lg + TAB_BAR_TOP, gap: space.lg }}>
      <Txt variant="title">Môj pokrok</Txt>

      <View style={{ flexDirection: 'row', gap: space.sm }}>
        <Stat icon="flame" color={c.amber} value={String(streak(progress))} label="séria" />
        <Stat icon="goal" color={c.amber} value={`${answeredToday(progress)}`} label="dnes vyriešené" />
        <Stat icon="check" color={c.success} value={String(totalAnswered(progress))} label="vyriešené spolu" />
      </View>

      {empty && (
        <Card>
          <Txt variant="bodyStrong">Tu uvidíš, ako ti to ide</Txt>
          <Txt muted>Vyrieš prvé úlohy a objaví sa tu úspešnosť v každej téme aj tip, čo precvičiť ďalej.</Txt>
        </Card>
      )}

      {next.length > 0 && (
        <View style={{ gap: space.sm + 2 }}>
          <SectionTitle>Precvič si ďalej</SectionTitle>
          {next.map((r) => (
            <RecommendationCard key={`${r.subject}/${r.topic.id}`} r={r} />
          ))}
        </View>
      )}

      <View style={{ gap: space.sm + 2 }}>
        <Row style={[styles.badgesTitle, { borderBottomColor: c.text }]}>
          <Txt variant="heading" accessibilityRole="header">
            Odznaky
          </Txt>
          <Txt variant="small" muted style={{ fontWeight: '700' }}>
            {Object.keys(progress.badges).length} z {BADGES.length}
          </Txt>
        </Row>
        <BadgeGrid progress={progress} />
      </View>

      {SUBJECTS.map((subject) => (
        <SubjectProgress key={subject} subject={subject} progress={progress} />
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
            confirm('Vymazať pokrok?', 'Zmaže sa úspešnosť v témach, séria, chyby, odznaky aj výsledky testov.', 'Vymazať', true).then((ok) => {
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

/** One subject: overall numbers, then its areas – each with a bar and, when opened, its topics. */
function SubjectProgress({ subject, progress }: { subject: Subject; progress: Progress }) {
  const c = useColors();
  const p = useSubjectPalette(subject);
  const topics = topicsWithContent(subject).map((t) => t.topic);
  const total = summarize(progress, subject, topics);
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const toggle = (area: string) => {
    tap();
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(area)) next.delete(area);
      else next.add(area);
      return next;
    });
  };

  return (
    <View style={{ gap: space.sm }}>
      <SectionTitle>{SUBJECT_TITLES[subject]}</SectionTitle>
      <Card style={{ gap: space.md }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt variant="small" muted>
            Precvičené témy: {total.practised} z {total.total}
          </Txt>
          {total.rate !== null && (
            <Txt variant="small" style={{ fontWeight: '800' }}>
              úspešnosť {total.rate}{'\u00a0'}%
            </Txt>
          )}
        </Row>
        {areasOf(subject).map((area) => {
          const inArea = topics.filter((t) => t.area === area.id);
          if (!inArea.length) return null;
          const sum = summarize(progress, subject, inArea);
          const expanded = open.has(area.id);
          return (
            <View key={area.id} style={[styles.area, { borderTopColor: c.border }]}>
              <Pressable
                onPress={() => toggle(area.id)}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                accessibilityLabel={`${area.title}, precvičené témy ${sum.practised} z ${sum.total}${sum.rate !== null ? `, úspešnosť ${sum.rate} %` : ''}`}
                style={({ pressed }) => [{ gap: 6 }, pressed && { opacity: 0.7 }]}>
                <Row style={{ alignItems: 'flex-start' }}>
                  <Txt variant="bodyStrong" style={{ flex: 1 }}>
                    {area.title}
                  </Txt>
                  <Txt variant="small" style={{ fontWeight: '800' }}>
                    {sum.rate !== null ? `${sum.rate}\u00a0%` : '–'}
                  </Txt>
                  <Icon name="chevronDown" color={c.textFaint} size={14} style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }} />
                </Row>
                <Ruler value={(sum.rate ?? 0) / 100} color={p.main} height={12} />
                <Txt variant="caption" muted>
                  Precvičené témy: {sum.practised} z {sum.total}
                </Txt>
              </Pressable>
              {expanded && (
                <View style={{ gap: space.xs, marginTop: space.sm }}>
                  {inArea.map((topic) => (
                    <TopicRow key={topic.id} subject={subject} topicId={topic.id} title={topic.title} progress={progress} />
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </Card>
    </View>
  );
}

function TopicRow({ subject, topicId, title, progress }: { subject: Subject; topicId: string; title: string; progress: Progress }) {
  const c = useColors();
  const stats = progress.topics[topicKey(subject, topicId)];
  const rate = successRate(stats);
  const earned = topicStars(stats);
  return (
    <Pressable
      onPress={() => startDrill(subject, topicId)}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${rate !== null ? `úspešnosť ${rate} %` : 'bez pokusu'}. Precvičiť.`}
      style={({ pressed }) => [styles.topic, { borderBottomColor: c.rule }, pressed && { backgroundColor: c.surfaceMuted }]}>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="small" style={{ fontWeight: '600' }}>
          {title}
        </Txt>
        <Txt variant="caption" muted>
          {stats ? `správne ${stats.correct} z ${stats.attempts} · ${rate}\u00a0%` : 'bez pokusu'}
        </Txt>
      </View>
      <Row style={{ gap: 1 }}>
        {[0, 1, 2].map((i) => (
          <Icon key={i} name="star" size={13} color={i < earned ? c.amber : c.border} />
        ))}
      </Row>
      <Icon name="chevron" color={c.textFaint} size={13} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stat: { flex: 1, borderWidth: 1.5, borderBottomWidth: 3, borderRadius: radius.md, paddingVertical: space.md, alignItems: 'center', gap: 2 },
  area: { borderTopWidth: 1, paddingTop: space.md },
  badgesTitle: { justifyContent: 'space-between', alignItems: 'baseline', marginTop: space.md, borderBottomWidth: 1.5, paddingBottom: 2 },
  topic: { flexDirection: 'row', alignItems: 'center', gap: space.sm, borderBottomWidth: StyleSheet.hairlineWidth * 2, borderRadius: 6, paddingHorizontal: space.xs, paddingVertical: space.sm },
});
