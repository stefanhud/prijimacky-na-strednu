import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { findTask, findText } from '@/content';
import { NOUNS, withCount } from '@/content/forms';
import { resultPraise } from '@/content/praise';
import { findTopic } from '@/content/topics';
import type { Subject } from '@/content/types';
import { celebrations } from '@/engine/celebrate';
import { checkAnswer, type CheckResult } from '@/engine/check';
import { hasSimilar, MAX_SIMILAR, mistakesDrill, setDrill, similarTask, textDrill, toItem, topicDrill, type SessionItem } from '@/engine/session';
import { answeredToday, streak, type Progress } from '@/storage/progress-model';
import { loadProgress, recordAnswers } from '@/storage/progress';
import { CelebrationCards, Confetti } from '@/ui/celebration';
import { Button, Card, Pill, Row, Screen, Txt } from '@/ui/components';
import { answerFeedback } from '@/ui/haptics';
import { Icon } from '@/ui/icon';
import { KEYBOARD_BEHAVIOR, useScrollToEndOnKeyboard } from '@/ui/keyboard';
import { PenCheck, PenCross, Stamp } from '@/ui/notebook';
import { useReviewPrompt } from '@/ui/store-review';
import { TaskView } from '@/ui/task-view';
import { space, useColors, useSubjectPalette } from '@/ui/theme';

/**
 * Practice with instant feedback. Four sources:
 * topic (10 tasks of one topic), text (all tasks of one SJL reading text), set (a math „zadanie“ with
 * its tasks, new numbers every time), mode=mistakes ("Moje chyby").
 * In development only, task=<id>,<id> opens exactly these tasks (for store screenshots).
 */
export default function Drill() {
  const params = useLocalSearchParams<{ subject?: string; topic?: string; text?: string; set?: string; mode?: string; task?: string }>();
  const subject: Subject = params.subject === 'sjl' ? 'sjl' : 'math';
  const mistakesMode = params.mode === 'mistakes';
  const pinned = __DEV__ && params.task ? params.task.split(',').flatMap((id) => findTask(id) ?? []) : null;
  const c = useColors();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const scroll = useRef<ScrollView>(null);
  useScrollToEndOnKeyboard(scroll);

  const [items, setItems] = useState<SessionItem[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [results, setResults] = useState<(CheckResult & { answer: string })[]>([]);
  // Progress before and after this session: the difference is what the summary celebrates.
  const [before, setBefore] = useState<Progress | null>(null);
  const [after, setAfter] = useState<Progress | null>(null);

  const start = () => {
    setIndex(0);
    setAnswer('');
    setResults([]);
    setBefore(null);
    setAfter(null);
    if (mistakesMode) setItems(null);
    else if (pinned?.length) setItems(pinned.map((t) => toItem(t)));
    else setItems(params.text ? textDrill(params.text) : params.set ? setDrill(params.set) : topicDrill(subject, params.topic ?? ''));
    loadProgress().then((p) => {
      setBefore(p);
      if (mistakesMode) setItems(mistakesDrill(p));
    });
  };
  // Build the session once on mount.
  useEffect(start, []);

  const current = items?.[index];
  const p = useSubjectPalette(current?.task.subject ?? subject);

  const title = mistakesMode
    ? 'Moje chyby'
    : params.text
      ? findText(params.text)?.title
      : params.set
        ? items?.[0]?.task.stimulus && `Zadanie ${items[0].task.stimulus.title}`
        : findTopic(subject, params.topic ?? pinned?.[0]?.topic ?? '')?.title;
  const header = <Stack.Screen options={{ title: title ?? 'Precvičovanie' }} />;

  if (items === null) {
    return <Screen>{header}</Screen>;
  }

  if (items.length === 0) {
    return (
      <Screen>
        {header}
        <Txt variant="heading">{mistakesMode ? 'Žiadne chyby na opakovanie' : 'Táto téma zatiaľ nemá úlohy'}</Txt>
        <Txt muted>{mistakesMode ? 'Všetky chybné úlohy už máš opravené.' : 'Skús inú tému.'}</Txt>
        <Button title="Späť" kind="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  if (index >= items.length) {
    return (
      <Summary items={items} results={results} before={before} after={after} mistakesMode={mistakesMode} subject={subject} onAgain={start} header={header} />
    );
  }

  const item = items[index];
  const result = results[index];
  const revealed = result !== undefined;
  const isLast = index + 1 >= items.length;

  const check = () => {
    if (revealed || !answer.trim()) return;
    const r = checkAnswer(item.task, answer);
    answerFeedback(r.correct);
    setResults((prev) => {
      const next = [...prev];
      next[index] = { ...r, answer };
      return next;
    });
    recordAnswers([{ subject: item.task.subject, topic: item.task.topic, taskId: item.task.id, correct: r.correct }])
      .then(setAfter)
      .catch(() => undefined);
    // Bring the feedback into view.
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 150);
  };

  const next = () => {
    setIndex(index + 1);
    setAnswer('');
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  // „Skús podobnú“: after a wrong answer, a fresh task of the same kind goes right after this one.
  const canTrySimilar =
    revealed &&
    !result.correct &&
    items[index + 1]?.similarTo !== item.task.id &&
    items.filter((i) => i.similarTo).length < MAX_SIMILAR &&
    hasSimilar(item.task);
  const trySimilar = () => {
    const extra = similarTask(
      item.task,
      items.map((i) => i.task),
    );
    if (!extra) return;
    setItems([...items.slice(0, index + 1), { ...extra, similarTo: item.task.id }, ...items.slice(index + 1)]);
    next();
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: c.background }}
      behavior={KEYBOARD_BEHAVIOR}
      keyboardVerticalOffset={headerHeight}>
      {header}
      <View style={[styles.top, { backgroundColor: c.background }]}>
        <Row>
          <AnswerBoxes results={results} count={items.length} current={index} color={p.main} />
          <Txt variant="small" muted style={{ minWidth: 44, textAlign: 'right', fontVariant: ['tabular-nums'] }}>
            {index + 1}/{items.length}
          </Txt>
        </Row>
      </View>
      <Screen ref={scroll} automaticallyAdjustKeyboardInsets={false} contentContainerStyle={{ paddingBottom: space.xl }}>
        {item.similarTo && <Pill label="Podobná úloha" color={p.main} background="transparent" icon={<Icon name="mistakes" color={p.main} size={14} />} />}
        <TaskView
          key={item.task.id}
          item={item}
          answer={revealed ? result.answer : answer}
          onChange={setAnswer}
          revealed={revealed}
          result={result}
          onSubmitEditing={check}
        />
      </Screen>
      <View style={[styles.footer, { borderTopColor: c.border, backgroundColor: c.background, paddingBottom: space.md + insets.bottom }]}>
        {canTrySimilar ? (
          <Row style={{ gap: space.sm }}>
            <Button title="Skús podobnú" kind="secondary" icon={<Icon name="mistakes" color={p.main} size={18} />} style={{ flex: 1.3 }} onPress={trySimilar} />
            <Button title={isLast ? 'Výsledok' : 'Pokračovať'} fill={p.main} edge={p.edge} style={{ flex: 1 }} onPress={next} />
          </Row>
        ) : revealed ? (
          <Button
            title={isLast ? 'Zobraziť výsledok' : 'Pokračovať'}
            fill={result.correct ? c.success : p.main}
            edge={result.correct ? c.successEdge : p.edge}
            onPress={next}
          />
        ) : (
          <Button title="Skontrolovať" fill={p.main} edge={p.edge} disabled={!answer.trim()} onPress={check} />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

function Summary({
  items,
  results,
  before,
  after,
  mistakesMode,
  subject,
  onAgain,
  header,
}: {
  items: SessionItem[];
  results: (CheckResult & { answer: string })[];
  before: Progress | null;
  after: Progress | null;
  mistakesMode: boolean;
  subject: Subject;
  onAgain: () => void;
  header: ReactNode;
}) {
  const c = useColors();
  const p = useSubjectPalette(subject);
  const correct = results.filter((r) => r?.correct).length;
  const praise = resultPraise(correct, items.length);
  const series = after ? streak(after) : 0;
  const today = after ? answeredToday(after) : 0;
  const goal = after?.profile.dailyGoal ?? 10;
  const achieved = before && after ? celebrations(before, after) : [];
  useReviewPrompt(after, correct, items.length);
  // Text tasks of different texts often share a prompt („Do ktorého žánru patrí ukážka?“) – the title tells them apart.
  const showTitles = new Set(items.map((i) => i.task.textId).filter(Boolean)).size > 1;
  // The same for tasks of math sets when the drill is not one set („Moje chyby“): „Zadanie Cyklotrasa“.
  const showSets = new Set(items.map((i) => i.task.stimulus?.key)).size > 1;

  return (
    <View style={{ flex: 1 }}>
      <Screen contentContainerStyle={{ gap: space.lg, alignItems: 'stretch' }}>
        {header}
        {/* The score stamped onto the page like a teacher's mark. */}
        <View style={{ alignItems: 'center', gap: space.md, paddingTop: space.lg }}>
          <View style={{ alignSelf: 'center' }}>
            <Stamp label={`${correct} z ${items.length} správne`} color={correct / items.length >= 0.7 ? c.success : p.main} size="lg" rotate={-5} delay={250} />
          </View>
          <Txt variant="title" style={{ textAlign: 'center' }}>
            {praise.title}
          </Txt>
          <Txt muted style={{ textAlign: 'center' }}>
            {praise.subtitle}
          </Txt>
        </View>

        <CelebrationCards items={achieved} />

        {after && (
          <Row style={{ justifyContent: 'center', gap: space.sm, flexWrap: 'wrap' }}>
            <Pill
              label={`Séria: ${withCount(series, NOUNS.den)}`}
              color={c.amberText}
              background={c.amberSoft}
              icon={<Icon name="flame" color={c.amber} size={15} />}
            />
            <Pill
              label={`Dnes: ${Math.min(today, goal)} / ${goal}`}
              color={c.amberText}
              background={c.amberSoft}
              icon={<Icon name="goal" color={c.amber} size={15} />}
            />
          </Row>
        )}

        <Card style={{ gap: space.sm }}>
          {items.map((item, i) => (
            <Row key={item.task.id} style={{ alignItems: 'flex-start' }}>
              {results[i]?.correct ? <PenCheck color={c.success} size={18} /> : <PenCross color={c.danger} size={16} />}
              <View style={{ flex: 1 }}>
                <Txt variant="small" numberOfLines={2}>
                  {item.task.prompt}
                </Txt>
                {showTitles && item.task.textId && (
                  <Txt variant="caption" muted numberOfLines={1}>
                    {findText(item.task.textId)?.title}
                  </Txt>
                )}
                {showSets && item.task.stimulus && (
                  <Txt variant="caption" muted numberOfLines={1}>
                    Zadanie {item.task.stimulus.title}
                  </Txt>
                )}
              </View>
            </Row>
          ))}
        </Card>

        {mistakesMode && (
          <Txt variant="small" muted style={{ textAlign: 'center' }}>
            Správne vyriešené chyby sa vrátia o pár dní – tak sa najlepšie zapamätajú. Nesprávne sa vrátia zajtra.
          </Txt>
        )}
        <Button title={mistakesMode ? 'Precvičiť chyby znova' : 'Precvičiť znova'} fill={p.main} edge={p.edge} onPress={onAgain} />
        <Button title="Hotovo" kind="secondary" onPress={() => router.back()} />
      </Screen>
      <Confetti active={achieved.length > 0 || correct === items.length} />
    </View>
  );
}

/** The drill's tasks as a row of squares: ticked, crossed out, the current one outlined. */
function AnswerBoxes({ results, count, current, color }: { results: (CheckResult | undefined)[]; count: number; current: number; color: string }) {
  const c = useColors();
  return (
    <View style={styles.boxes} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: count }, (_, i) => {
        const r = results[i];
        return (
          <View
            key={i}
            style={[
              styles.box,
              {
                borderColor: r ? (r.correct ? c.success : c.danger) : i === current ? color : c.borderStrong,
                borderWidth: i === current && !r ? 2 : 1.5,
                backgroundColor: r ? (r.correct ? c.successSoft : c.dangerSoft) : c.surface,
              },
            ]}>
            {r && (r.correct ? <PenCheck color={c.success} size={14} /> : <PenCross color={c.danger} size={12} />)}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.xs },
  footer: { paddingHorizontal: space.lg, paddingTop: space.md, borderTopWidth: 1.5 },
  boxes: { flex: 1, flexDirection: 'row', gap: 4 },
  box: { flex: 1, maxWidth: 34, height: 22, borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
});
