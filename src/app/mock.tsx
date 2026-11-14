import { router, Stack, useLocalSearchParams, useNavigation } from 'expo-router';
import { useHeaderHeight, usePreventRemove } from 'expo-router/react-navigation';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NOUNS, withCount } from '@/content/forms';
import { resultPraise } from '@/content/praise';
import { findTopic, SUBJECT_TITLES } from '@/content/topics';
import type { Subject } from '@/content/types';
import { celebrations, type Celebration } from '@/engine/celebrate';
import { checkAnswer, type CheckResult } from '@/engine/check';
import { mockTest, MOCK_FORMAT, stimulusNote, type SessionItem } from '@/engine/session';
import type { Progress } from '@/storage/progress-model';
import { loadProgress, recordMock } from '@/storage/progress';
import { CelebrationCards, Confetti } from '@/ui/celebration';
import { Button, Card, ProgressBar, Row, Screen, SectionTitle, Txt } from '@/ui/components';
import { confirm, notify } from '@/ui/confirm';
import { answerFeedback, tap } from '@/ui/haptics';
import { Icon } from '@/ui/icon';
import { KEYBOARD_BEHAVIOR, useScrollToEndOnKeyboard } from '@/ui/keyboard';
import { TaskView } from '@/ui/task-view';
import { Stamp } from '@/ui/notebook';
import { useReviewPrompt } from '@/ui/store-review';
import { EDGE, radius, roundedFont, space, useColors, useSubjectPalette } from '@/ui/theme';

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
  const p = useSubjectPalette(subject);
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation();
  const scroll = useRef<ScrollView>(null);
  useScrollToEndOnKeyboard(scroll);

  const [phase, setPhase] = useState<Phase>('intro');
  const [items, setItems] = useState<SessionItem[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [results, setResults] = useState<CheckResult[]>([]);
  const [finishedAt, setFinishedAt] = useState(0);
  const [showGrid, setShowGrid] = useState(false);
  const [before, setBefore] = useState<Progress | null>(null);
  const [achieved, setAchieved] = useState<Celebration[]>([]);
  const [after, setAfter] = useState<Progress | null>(null);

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
    setShowGrid(false);
    setAchieved([]);
    setAfter(null);
    setBefore(null);
    loadProgress().then(setBefore, () => undefined);
    setPhase('running');
  };

  const submit = (timeUp: boolean) => {
    const checked = items.map((item, i) => checkAnswer(item.task, answers[i] ?? ''));
    const end = Math.min(Date.now(), endAt);
    const score = checked.filter((r) => r.correct).length;
    setResults(checked);
    setFinishedAt(end);
    setPhase('done');
    answerFeedback(score / items.length >= 0.5);
    scroll.current?.scrollTo({ y: 0, animated: false });
    recordMock(
      {
        subject,
        finishedAt: new Date(end).toISOString(),
        score,
        total: items.length,
        durationSec: Math.round((end - startedAt) / 1000),
      },
      items.map((item, i) => ({
        subject,
        topic: item.task.topic,
        taskId: item.task.id,
        correct: checked[i].correct,
        blank: !answers[i]?.trim(),
      })),
    )
      .then((saved) => {
        setAfter(saved);
        setAchieved(before ? celebrations(before, saved) : []);
      })
      .catch(() => undefined);
    if (timeUp) notify('Čas vypršal', 'Test sa automaticky odovzdal. Pozri si svoj výsledok.');
  };

  const confirmSubmit = () => {
    const missing = items.length - answeredCount;
    const message = missing
      ? `Nezodpovedané úlohy: ${missing}. Po odovzdaní ich už nemôžeš doplniť.`
      : 'Po odovzdaní už odpovede nemôžeš meniť.';
    confirm('Odovzdať test?', message, 'Odovzdať').then((ok) => {
      if (ok) submit(false);
    });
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

  if (phase === 'intro') {
    return (
      <Screen contentContainerStyle={{ gap: space.lg }}>
        <Stack.Screen options={{ title: 'Cvičný test' }} />
        {/* The head of a test paper: subject, format and the time stamped in red. */}
        <Card style={{ borderColor: p.main, borderBottomColor: p.edge, borderBottomWidth: EDGE, gap: space.sm }}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Icon name="test" color={p.main} size={30} />
            <Stamp label={`${format.minutes} min`} color={c.danger} icon={<Icon name="timer" size={14} color={c.danger} />} rotate={6} />
          </Row>
          <Txt variant="title">{SUBJECT_TITLES[subject]}</Txt>
          <Txt muted>Cvičný test v rovnakom formáte ako Testovanie 9.</Txt>
        </Card>
        <Card>
          <Rule icon="test" text={format.summary} />
          <Rule icon="timer" text={`Čas: ${withCount(format.minutes, NOUNS.minuta)}`} />
          <Rule icon="star" text="Za každú správnu odpoveď 1 bod" />
          {subject === 'math' && <Rule icon="formulas" text="Môžeš použiť kalkulačku (nie takú, ktorá rieši rovnice) a prehľad vzorcov" />}
          <Rule icon="sparkles" text="Výsledok a riešenia uvidíš až po odovzdaní" />
        </Card>
        <Txt variant="caption" muted style={{ textAlign: 'center' }}>
          Úlohy sú pôvodné a len napodobňujú formát Testovania 9. Nejde o testy NIVaM.
        </Txt>
        <Button title="Začať test" fill={p.main} edge={p.edge} onPress={start} />
      </Screen>
    );
  }

  if (phase === 'done') {
    return (
      <Results
        items={items}
        answers={answers}
        results={results}
        durationMs={finishedAt - startedAt}
        subject={subject}
        achieved={achieved}
        after={after}
        onRestart={start}
        scroll={scroll}
      />
    );
  }

  const item = items[index];
  const remaining = endAt - now;
  const lowTime = remaining < 5 * 60_000;
  const isLast = index === items.length - 1;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: c.background }}
      behavior={KEYBOARD_BEHAVIOR}
      keyboardVerticalOffset={headerHeight}>
      <Stack.Screen
        options={{
          title: `Úloha ${index + 1} z ${items.length}`,
          headerRight: () =>
            subject === 'math' ? (
              <Pressable
                onPress={() => router.push({ pathname: '/prehlad/[subject]', params: { subject: 'math' } })}
                accessibilityRole="button"
                accessibilityLabel="Prehľad vzorcov"
                hitSlop={8}
                style={{ paddingHorizontal: 8 }}>
                <Icon name="formulas" color={p.main} size={22} />
              </Pressable>
            ) : null,
        }}
      />
      <View style={styles.statusBar}>
        <View style={[styles.pill, { backgroundColor: lowTime ? c.amberSoft : c.surface, borderColor: lowTime ? c.amber : c.border }]}>
          <Icon name="timer" color={lowTime ? c.amber : c.textMuted} size={16} />
          <Text style={[styles.pillText, { color: lowTime ? c.amberText : c.text }]}>{formatTime(remaining)}</Text>
        </View>
        <Pressable
          onPress={() => {
            tap();
            setShowGrid(!showGrid);
          }}
          accessibilityRole="button"
          accessibilityState={{ expanded: showGrid }}
          style={[styles.pill, { backgroundColor: c.surface, borderColor: c.border }]}>
          <Text style={[styles.pillText, { color: c.text }]}>
            {answeredCount}/{items.length}
          </Text>
          <Txt variant="caption" muted>
            {showGrid ? 'skryť' : 'prehľad'}
          </Txt>
        </Pressable>
      </View>
      {showGrid && (
        <View style={[styles.grid, { borderBottomColor: c.border }]}>
          {items.map((it, i) => {
            const answered = !!answers[i]?.trim();
            const current = i === index;
            return (
              <Pressable
                key={it.task.id}
                onPress={() => {
                  setIndex(i);
                  setShowGrid(false);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Úloha ${i + 1}${answered ? ', zodpovedaná' : ''}`}
                style={[
                  styles.chip,
                  {
                    backgroundColor: answered ? p.main : c.surface,
                    borderColor: current || answered ? p.edge : c.border,
                    borderWidth: current ? 2.5 : 1.5,
                  },
                ]}>
                <Text style={{ color: answered ? c.onColor : c.text, fontWeight: '700', fontFamily: roundedFont }}>{i + 1}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
      <Screen ref={scroll} automaticallyAdjustKeyboardInsets={false}>
        <TaskView
          key={item.task.id}
          item={item}
          answer={answers[index] ?? ''}
          onChange={(a) => setAnswers((prev) => prev.map((x, i) => (i === index ? a : x)))}
          allowReport={false}
          stimulusNote={stimulusNote(items, index)}
        />
      </Screen>
      <View style={[styles.footer, { borderTopColor: c.border, paddingBottom: space.sm + insets.bottom }]}>
        <Row style={{ gap: space.sm }}>
          <Button title="‹" kind="secondary" disabled={index === 0} onPress={() => setIndex(index - 1)} style={{ width: 56 }} />
          {isLast ? (
            <Button title="Odovzdať test" fill={c.success} edge={c.successEdge} style={{ flex: 1 }} onPress={confirmSubmit} />
          ) : (
            <Button title="Ďalšia úloha" fill={p.main} edge={p.edge} onPress={() => setIndex(index + 1)} style={{ flex: 1 }} />
          )}
        </Row>
        {!isLast && <Button title="Odovzdať test" kind="ghost" fill={c.textMuted} onPress={confirmSubmit} />}
      </View>
    </KeyboardAvoidingView>
  );
}

function Rule({ icon, text }: { icon: 'test' | 'timer' | 'star' | 'formulas' | 'sparkles'; text: string }) {
  const c = useColors();
  return (
    <Row style={{ alignItems: 'flex-start', gap: space.md }}>
      <Icon name={icon} color={c.textMuted} size={18} style={{ marginTop: 3 }} />
      <Txt style={{ flex: 1 }}>{text}</Txt>
    </Row>
  );
}

function Results({
  items,
  answers,
  results,
  durationMs,
  subject,
  achieved,
  after,
  onRestart,
  scroll,
}: {
  items: SessionItem[];
  answers: string[];
  results: CheckResult[];
  durationMs: number;
  subject: Subject;
  achieved: Celebration[];
  after: Progress | null;
  onRestart: () => void;
  scroll: RefObject<ScrollView | null>;
}) {
  const c = useColors();
  const p = useSubjectPalette(subject);
  const [open, setOpen] = useState<number | null>(null);
  const score = results.filter((r) => r.correct).length;
  const praise = resultPraise(score, items.length);
  useReviewPrompt(after, score, items.length);

  // Score per topic, in the order the topics first appear in the test.
  const byTopic = new Map<string, { correct: number; total: number }>();
  items.forEach((item, i) => {
    const entry = byTopic.get(item.task.topic) ?? { correct: 0, total: 0 };
    entry.total++;
    if (results[i].correct) entry.correct++;
    byTopic.set(item.task.topic, entry);
  });

  return (
    <View style={{ flex: 1 }}>
      <Screen ref={scroll} contentContainerStyle={{ gap: space.lg }}>
        <Stack.Screen options={{ title: 'Výsledok testu', headerRight: () => null }} />
        {/* The score stamped on the test paper like a teacher's mark. */}
        <Card style={{ alignItems: 'center', gap: space.md, paddingVertical: space.xl }}>
          <Stamp label={`${score} / ${items.length}`} color={score / items.length >= 0.7 ? c.success : p.main} size="lg" rotate={-5} delay={250} />
          <Txt variant="heading" style={{ textAlign: 'center' }}>
            {praise.title}
          </Txt>
          <Txt variant="small" muted style={{ textAlign: 'center' }}>
            {withCount(score, NOUNS.bod)} · úspešnosť {Math.round((score / items.length) * 100)}{'\u00a0'}% · čas{' '}
            {Math.max(1, Math.round(durationMs / 60_000))} min
          </Txt>
        </Card>

        <CelebrationCards items={achieved} />

        <SectionTitle>Podľa tém</SectionTitle>
        <Card>
          {[...byTopic.entries()].map(([topic, { correct, total }]) => (
            <View key={topic} style={{ gap: 4 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Txt variant="small" style={{ flex: 1 }}>
                  {findTopic(subject, topic)?.title ?? topic}
                </Txt>
                <Txt variant="small" style={{ fontWeight: '700', fontVariant: ['tabular-nums'] }}>
                  {correct} / {total}
                </Txt>
              </Row>
              <ProgressBar value={correct / total} color={correct === total ? c.success : p.main} height={6} />
            </View>
          ))}
        </Card>

        <SectionTitle>Všetky úlohy</SectionTitle>
        <Txt variant="small" muted style={{ marginTop: -space.sm }}>
          Ťukni na úlohu a uvidíš riešenie.
        </Txt>
        {items.map((item, i) => (
          <Card key={item.task.id} onPress={open === i ? undefined : () => setOpen(i)}>
            <Row style={{ alignItems: 'flex-start' }}>
              <View style={[styles.num, { backgroundColor: results[i].correct ? c.successSoft : c.dangerSoft }]}>
                <Text style={{ color: results[i].correct ? c.successText : c.dangerText, fontWeight: '800', fontFamily: roundedFont }}>
                  {i + 1}
                </Text>
              </View>
              {open !== i && (
                <Txt variant="small" numberOfLines={2} style={{ flex: 1 }}>
                  {item.task.prompt}
                </Txt>
              )}
            </Row>
            {open === i && (
              <>
                <TaskView item={item} answer={answers[i] ?? ''} onChange={() => undefined} revealed result={results[i]} stimulusNote={stimulusNote(items, i)} />
                {!answers[i]?.trim() && (
                  <Txt variant="small" muted>
                    Táto úloha zostala bez odpovede.
                  </Txt>
                )}
                <Button title="Zavrieť" kind="ghost" fill={p.main} onPress={() => setOpen(null)} />
              </>
            )}
          </Card>
        ))}

        <Button title="Nový cvičný test" fill={p.main} edge={p.edge} onPress={onRestart} />
        <Button title="Hotovo" kind="secondary" onPress={() => router.back()} />
      </Screen>
      <Confetti active={achieved.length > 0 || score === items.length} />
    </View>
  );
}

const styles = StyleSheet.create({
  statusBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.lg, paddingVertical: space.sm },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderRadius: radius.sm, paddingHorizontal: space.md, paddingVertical: 6 },
  pillText: { fontSize: 17, fontWeight: '800', fontFamily: roundedFont, fontVariant: ['tabular-nums'] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, paddingHorizontal: space.lg, paddingBottom: space.md, borderBottomWidth: 1.5 },
  chip: { width: 44, height: 44, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  footer: { paddingHorizontal: space.lg, paddingTop: space.md, borderTopWidth: 1.5, gap: 2 },
  num: { width: 30, height: 30, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
});
