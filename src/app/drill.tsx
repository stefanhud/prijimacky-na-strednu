import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { findText } from '@/content';
import { findTopic } from '@/content/topics';
import type { Subject } from '@/content/types';
import { checkAnswer, type CheckResult } from '@/engine/check';
import { textDrill, topicDrill, type SessionItem } from '@/engine/session';
import { recordAnswers } from '@/storage/progress';
import { Button, Card, ProgressBar, Row, Screen, Txt } from '@/ui/components';
import { TaskView } from '@/ui/task-view';
import { space, subjectColors, useColors } from '@/ui/theme';

/** Topic drill (10 tasks of one topic) or text drill (all tasks of one SJL reading text), with instant feedback. */
export default function Drill() {
  const params = useLocalSearchParams<{ subject: string; topic?: string; text?: string }>();
  const subject: Subject = params.subject === 'sjl' ? 'sjl' : 'math';
  const c = useColors();
  const { accent } = subjectColors(c, subject);
  const scroll = useRef<ScrollView>(null);

  const build = () => (params.text ? textDrill(params.text) : topicDrill(subject, params.topic ?? ''));
  const [items, setItems] = useState<SessionItem[]>(build);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [results, setResults] = useState<(CheckResult & { answer: string })[]>([]);

  const title = params.text ? findText(params.text)?.title : findTopic(subject, params.topic ?? '')?.title;
  const header = <Stack.Screen options={{ title: title ?? 'Precvičovanie' }} />;

  if (items.length === 0) {
    return (
      <Screen>
        {header}
        <Txt>Táto téma zatiaľ nemá žiadne úlohy.</Txt>
      </Screen>
    );
  }

  if (index >= items.length) {
    const correct = results.filter((r) => r.correct).length;
    return (
      <Screen>
        {header}
        <Card>
          <Txt variant="small" muted>
            Výsledok
          </Txt>
          <Txt variant="title">
            {correct} z {items.length}
          </Txt>
          <ProgressBar value={correct / items.length} color={accent} />
        </Card>
        {items.map((item, i) => (
          <Row key={item.task.id} style={{ alignItems: 'flex-start' }}>
            <Txt color={results[i]?.correct ? c.success : c.danger}>{results[i]?.correct ? '✓' : '✗'}</Txt>
            <Txt variant="small" numberOfLines={2} style={{ flex: 1 }}>
              {item.task.prompt}
            </Txt>
          </Row>
        ))}
        <Button
          title="Precvičiť znova"
          color={accent}
          onPress={() => {
            setItems(build());
            setIndex(0);
            setAnswer('');
            setResults([]);
          }}
        />
        <Button title="Späť na zoznam tém" kind="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  const item = items[index];
  const result = results[index];
  const revealed = result !== undefined;

  const check = () => {
    if (revealed || !answer.trim()) return;
    const r = checkAnswer(item.task, answer);
    setResults((prev) => {
      const next = [...prev];
      next[index] = { ...r, answer };
      return next;
    });
    recordAnswers([{ subject, topic: item.task.topic, correct: r.correct }]).catch(() => undefined);
    // Bring the feedback into view.
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
  };

  const next = () => {
    setIndex(index + 1);
    setAnswer('');
    scroll.current?.scrollTo({ y: 0, animated: false });
  };

  return (
    <Screen ref={scroll}>
      {header}
      <View style={{ gap: space.xs }}>
        <Txt variant="small" muted>
          Úloha {index + 1} z {items.length}
        </Txt>
        <ProgressBar value={(index + (revealed ? 1 : 0)) / items.length} color={accent} />
      </View>
      <TaskView
        key={item.task.id}
        item={item}
        answer={revealed ? result.answer : answer}
        onChange={setAnswer}
        revealed={revealed}
        result={result}
        onSubmitEditing={check}
        accent={accent}
      />
      {revealed ? (
        <Button title={index + 1 < items.length ? 'Ďalšia úloha' : 'Zobraziť výsledok'} color={accent} onPress={next} />
      ) : (
        <Button title="Skontrolovať" color={accent} disabled={!answer.trim()} onPress={check} />
      )}
    </Screen>
  );
}
