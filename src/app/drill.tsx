import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { findText } from '@/content';
import { NOUNS, withCount } from '@/content/forms';
import { resultPraise } from '@/content/praise';
import { findTopic } from '@/content/topics';
import type { Subject } from '@/content/types';
import { celebrations } from '@/engine/celebrate';
import { checkAnswer, type CheckResult } from '@/engine/check';
import { mistakesDrill, textDrill, topicDrill, type SessionItem } from '@/engine/session';
import { answeredToday, streak, type Progress } from '@/storage/progress-model';
import { loadProgress, recordAnswers } from '@/storage/progress';
import { CelebrationCards, Confetti } from '@/ui/celebration';
import { Button, Pill, ProgressBar, Row, Screen, Txt } from '@/ui/components';
import { answerFeedback } from '@/ui/haptics';
import { Icon } from '@/ui/icon';
import { KEYBOARD_BEHAVIOR, useScrollToEndOnKeyboard } from '@/ui/keyboard';
import { TaskView } from '@/ui/task-view';
import { space, useColors, useSubjectPalette } from '@/ui/theme';

/**
 * Practice with instant feedback. Three sources:
 * topic (10 tasks of one topic), text (all tasks of one SJL reading text), mode=mistakes ("Moje chyby").
 */
export default function Drill() {
  const params = useLocalSearchParams<{ subject?: string; topic?: string; text?: string; mode?: string }>();
  const subject: Subject = params.subject === 'sjl' ? 'sjl' : 'math';
  const mistakesMode = params.mode === 'mistakes';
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
    else setItems(params.text ? textDrill(params.text) : topicDrill(subject, params.topic ?? ''));
    loadProgress().then((p) => {
      setBefore(p);
      if (mistakesMode) setItems(mistakesDrill(p.mistakes));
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
      : findTopic(subject, params.topic ?? '')?.title;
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

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: c.background }}
      behavior={KEYBOARD_BEHAVIOR}
      keyboardVerticalOffset={headerHeight}>
      {header}
      <View style={[styles.top, { backgroundColor: c.background }]}>
        <Row>
          <View style={{ flex: 1 }}>
            <ProgressBar value={(index + (revealed ? 1 : 0)) / items.length} color={p.main} height={14} />
          </View>
          <Txt variant="small" muted style={{ minWidth: 44, textAlign: 'right', fontVariant: ['tabular-nums'] }}>
            {index + 1}/{items.length}
          </Txt>
        </Row>
      </View>
      <Screen ref={scroll} automaticallyAdjustKeyboardInsets={false} contentContainerStyle={{ paddingBottom: space.xl }}>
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
        {revealed ? (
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
  // Text tasks of different texts often share a prompt („Do ktorého žánru patrí ukážka?“) – the title tells them apart.
  const showTitles = new Set(items.map((i) => i.task.textId).filter(Boolean)).size > 1;

  return (
    <View style={{ flex: 1 }}>
      <Screen contentContainerStyle={{ gap: space.lg, alignItems: 'stretch' }}>
        {header}
        <View style={{ alignItems: 'center', gap: space.sm, paddingTop: space.lg }}>
          <View style={[styles.badge, { backgroundColor: c.amberSoft }]}>
            <Icon name={correct / items.length >= 0.7 ? 'trophy' : 'sparkles'} color={c.amber} size={44} />
          </View>
          <Txt variant="title" style={{ textAlign: 'center' }}>
            {praise.title}
          </Txt>
          <Txt muted style={{ textAlign: 'center' }}>
            {praise.subtitle}
          </Txt>
        </View>

        <View style={[styles.scoreCard, { backgroundColor: p.soft }]}>
          <Txt variant="display" color={p.softText}>
            {correct} z {items.length}
          </Txt>
          <Txt variant="small" color={p.softText}>
            správne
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

        <View style={{ gap: space.sm }}>
          {items.map((item, i) => (
            <Row key={item.task.id} style={{ alignItems: 'flex-start' }}>
              <Icon name={results[i]?.correct ? 'check' : 'close'} color={results[i]?.correct ? c.success : c.danger} size={18} />
              <View style={{ flex: 1 }}>
                <Txt variant="small" numberOfLines={2}>
                  {item.task.prompt}
                </Txt>
                {showTitles && item.task.textId && (
                  <Txt variant="caption" muted numberOfLines={1}>
                    {findText(item.task.textId)?.title}
                  </Txt>
                )}
              </View>
            </Row>
          ))}
        </View>

        <Button title={mistakesMode ? 'Opakovať zvyšné chyby' : 'Precvičiť znova'} fill={p.main} edge={p.edge} onPress={onAgain} />
        <Button title="Hotovo" kind="secondary" onPress={() => router.back()} />
      </Screen>
      <Confetti active={achieved.length > 0 || correct === items.length} />
    </View>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.xs },
  footer: { paddingHorizontal: space.lg, paddingTop: space.md, borderTopWidth: 2 },
  badge: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  scoreCard: { borderRadius: 22, padding: space.lg, alignItems: 'center' },
});
