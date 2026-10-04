import { router, Stack, useLocalSearchParams, useNavigation } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { NOUNS, withCount } from '@/content/forms';
import { findTopic, SUBJECT_TITLES } from '@/content/topics';
import type { Subject } from '@/content/types';
import { checkAnswer, type CheckResult } from '@/engine/check';
import { mockTest, MOCK_FORMAT, type SessionItem } from '@/engine/session';
import { recordMock } from '@/storage/progress';
import { Button, Card, ProgressBar, Row, Screen, SectionTitle, Txt } from '@/ui/components';
import { confirm, notify } from '@/ui/confirm';
import { TaskView } from '@/ui/task-view';
import { radius, space, subjectColors, useColors } from '@/ui/theme';

type Phase = 'intro' | 'running' | 'done';

function formatTime(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Mock test in the official format: timer, free movement between tasks, evaluation only after submitting. */
export default function Mock() {
  const params = useLocalSearchParams<{ subject: string }>();
  const subject: Subject = params.subject === 'sjl' ? 'sjl' : 'math';
  const format = MOCK_FORMAT[subject];
  const c = useColors();
  const { accent, soft } = subjectColors(c, subject);
  const navigation = useNavigation();
  const scroll = useRef<ScrollView>(null);

  const [phase, setPhase] = useState<Phase>('intro');
  const [items, setItems] = useState<SessionItem[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [results, setResults] = useState<CheckResult[]>([]);
  const [finishedAt, setFinishedAt] = useState(0);

  const endAt = startedAt + format.minutes * 60_000;
  const answeredCount = answers.filter((a) => a?.trim()).length;

  const start = () => {
    const test = mockTest(subject);
    setItems(test);
    setAnswers(test.map(() => ''));
    setIndex(0);
    setStartedAt(Date.now());
    setNow(Date.now());
    setResults([]);
    setPhase('running');
  };

  const submit = (timeUp: boolean) => {
    const checked = items.map((item, i) => checkAnswer(item.task, answers[i] ?? ''));
    const end = Math.min(Date.now(), endAt);
    setResults(checked);
    setFinishedAt(end);
    setPhase('done');
    scroll.current?.scrollTo({ y: 0, animated: false });
    recordMock(
      {
        subject,
        finishedAt: new Date(end).toISOString(),
        score: checked.filter((r) => r.correct).length,
        total: items.length,
        durationSec: Math.round((end - startedAt) / 1000),
      },
      items.map((item, i) => ({ subject, topic: item.task.topic, correct: checked[i].correct })),
    ).catch(() => undefined);
    if (timeUp) notify('Čas vypršal', 'Test sa automaticky odovzdal. Pozri si svoj výsledok.');
  };

  // The clock is based on timestamps, so it stays right even if the phone was locked.
  useEffect(() => {
    if (phase !== 'running') return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === 'running' && now >= endAt) submit(true);
  });

  // Don't lose a running test by an accidental back swipe.
  usePreventRemove(phase === 'running', ({ data }) => {
    confirm('Ukončiť test?', 'Test nie je odovzdaný a tvoje odpovede sa neuložia.', 'Ukončiť', true).then((ok) => {
      if (ok) navigation.dispatch(data.action);
    });
  });

  const title = `Cvičný test – ${SUBJECT_TITLES[subject].toLowerCase()}`;

  if (phase === 'intro') {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Cvičný test' }} />
        <Txt variant="title">{title}</Txt>
        <Card>
          <Txt>• {format.summary}</Txt>
          <Txt>• čas: {withCount(format.minutes, NOUNS.minuta)}</Txt>
          <Txt>• za každú správnu odpoveď 1 bod</Txt>
          {subject === 'math' && <Txt>• môžeš použiť kalkulačku (nie takú, ktorá rieši rovnice) a prehľad vzorcov</Txt>}
          <Txt>• medzi úlohami sa môžeš voľne presúvať</Txt>
          <Txt>• výsledok a riešenia uvidíš až po odovzdaní testu</Txt>
        </Card>
        <Txt variant="small" muted>
          Úlohy sú pôvodné a len napodobňujú formát Testovania 9. Nejde o testy NIVaM.
        </Txt>
        <Button title="Začať test" color={accent} onPress={start} />
      </Screen>
    );
  }

  if (phase === 'done') {
    return <Results items={items} answers={answers} results={results} durationMs={finishedAt - startedAt} subject={subject} onRestart={start} scroll={scroll} />;
  }

  const item = items[index];
  const remaining = endAt - now;
  const lowTime = remaining < 5 * 60_000;

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <Stack.Screen
        options={{
          title: `Úloha ${index + 1} / ${items.length}`,
          headerRight: () =>
            subject === 'math' ? (
              <Pressable onPress={() => router.push('/formulas')} accessibilityRole="button" hitSlop={8} style={{ paddingHorizontal: 8 }}>
                <Text style={{ color: accent, fontSize: 17 }}>Vzorce</Text>
              </Pressable>
            ) : null,
        }}
      />
      <View style={[styles.timerBar, { backgroundColor: lowTime ? c.warningSoft : c.surfaceMuted }]}>
        <Txt variant="bodyStrong" color={lowTime ? c.warning : c.text} style={{ fontVariant: ['tabular-nums'] }}>
          ⏱ {formatTime(remaining)}
        </Txt>
        <Txt variant="small" muted>
          Zodpovedané: {answeredCount} / {items.length}
        </Txt>
      </View>
      <Screen ref={scroll}>
        <TaskView
          key={item.task.id}
          item={item}
          answer={answers[index] ?? ''}
          onChange={(a) => setAnswers((prev) => prev.map((x, i) => (i === index ? a : x)))}
          accent={accent}
        />
        <Row style={{ gap: space.md }}>
          <Button title="‹ Predošlá" kind="secondary" disabled={index === 0} onPress={() => setIndex(index - 1)} style={{ flex: 1 }} />
          <Button title="Ďalšia ›" kind="secondary" disabled={index === items.length - 1} onPress={() => setIndex(index + 1)} style={{ flex: 1 }} />
        </Row>

        <SectionTitle>Prehľad úloh</SectionTitle>
        <View style={styles.grid}>
          {items.map((it, i) => {
            const answered = !!answers[i]?.trim();
            const current = i === index;
            return (
              <Pressable
                key={it.task.id}
                onPress={() => setIndex(i)}
                accessibilityRole="button"
                accessibilityLabel={`Úloha ${i + 1}${answered ? ', zodpovedaná' : ''}`}
                style={[
                  styles.chip,
                  { backgroundColor: answered ? soft : c.surface, borderColor: current ? accent : c.border, borderWidth: current ? 2 : 1 },
                ]}>
                <Text style={{ color: c.text, fontWeight: current ? '700' : '500' }}>{i + 1}</Text>
              </Pressable>
            );
          })}
        </View>

        <Button
          title="Odovzdať test"
          color={accent}
          onPress={() => {
            const missing = items.length - answeredCount;
            const message = missing ? `Nezodpovedané úlohy: ${missing}. Po odovzdaní ich už nemôžeš doplniť.` : 'Po odovzdaní už odpovede nemôžeš meniť.';
            confirm('Odovzdať test?', message, 'Odovzdať').then((ok) => {
              if (ok) submit(false);
            });
          }}
        />
      </Screen>
    </View>
  );
}

function Results({
  items,
  answers,
  results,
  durationMs,
  subject,
  onRestart,
  scroll,
}: {
  items: SessionItem[];
  answers: string[];
  results: CheckResult[];
  durationMs: number;
  subject: Subject;
  onRestart: () => void;
  scroll: RefObject<ScrollView | null>;
}) {
  const c = useColors();
  const { accent } = subjectColors(c, subject);
  const [open, setOpen] = useState<number | null>(null);
  const score = results.filter((r) => r.correct).length;

  // Score per topic, in the order the topics first appear in the test.
  const byTopic = new Map<string, { correct: number; total: number }>();
  items.forEach((item, i) => {
    const entry = byTopic.get(item.task.topic) ?? { correct: 0, total: 0 };
    entry.total++;
    if (results[i].correct) entry.correct++;
    byTopic.set(item.task.topic, entry);
  });

  return (
    <Screen ref={scroll}>
      <Stack.Screen options={{ title: 'Výsledok testu', headerRight: () => null }} />
      <Card>
        <Txt variant="small" muted>
          Výsledok
        </Txt>
        <Txt variant="title">
          {withCount(score, NOUNS.bod)} z {items.length}
        </Txt>
        <ProgressBar value={score / items.length} color={accent} />
        <Txt variant="small" muted>
          Úspešnosť {Math.round((score / items.length) * 100)} % · čas {Math.max(1, Math.round(durationMs / 60_000))} min
        </Txt>
      </Card>

      <SectionTitle>Podľa tém</SectionTitle>
      <Card>
        {[...byTopic.entries()].map(([topic, { correct, total }]) => (
          <Row key={topic} style={{ justifyContent: 'space-between' }}>
            <Txt variant="small" style={{ flex: 1 }}>
              {findTopic(subject, topic)?.title ?? topic}
            </Txt>
            <Txt variant="small" color={correct === total ? c.success : correct === 0 ? c.danger : c.text} style={{ fontVariant: ['tabular-nums'] }}>
              {correct} / {total}
            </Txt>
          </Row>
        ))}
      </Card>

      <SectionTitle>Všetky úlohy – ťukni pre riešenie</SectionTitle>
      {items.map((item, i) => (
        <Card key={item.task.id} onPress={open === i ? undefined : () => setOpen(i)}>
          <Row style={{ alignItems: 'flex-start' }}>
            <Txt variant="bodyStrong" color={results[i].correct ? c.success : c.danger}>
              {i + 1}. {results[i].correct ? '✓' : '✗'}
            </Txt>
            {open !== i && (
              <Txt variant="small" numberOfLines={2} style={{ flex: 1 }}>
                {item.task.prompt}
              </Txt>
            )}
          </Row>
          {open === i && (
            <>
              <TaskView item={item} answer={answers[i] ?? ''} onChange={() => undefined} revealed result={results[i]} accent={accent} />
              {!answers[i]?.trim() && (
                <Txt variant="small" muted>
                  Táto úloha zostala bez odpovede.
                </Txt>
              )}
              <Button title="Zavrieť" kind="ghost" color={accent} onPress={() => setOpen(null)} />
            </>
          )}
        </Card>
      ))}

      <Button title="Nový cvičný test" color={accent} onPress={onRestart} />
      <Button title="Späť" kind="secondary" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  timerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: { width: 44, height: 44, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
});
