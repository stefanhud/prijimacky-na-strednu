import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { findText } from '@/content';
import type { Task } from '@/content/types';
import type { CheckResult } from '@/engine/check';
import type { SessionItem } from '@/engine/session';

import { Card, Txt } from './components';
import { radius, space, useColors } from './theme';

export const LETTERS = ['A', 'B', 'C', 'D'];

/** Show the task code under each task so reviewers can report it (see `npm run task`). */
const SHOW_TASK_IDS = true;

interface TaskViewProps {
  item: SessionItem;
  answer: string;
  onChange: (answer: string) => void;
  /** Drill: after "Skontrolovať". Mock test results: always. */
  revealed?: boolean;
  result?: CheckResult;
  onSubmitEditing?: () => void;
  accent: string;
}

export function TaskView({ item, answer, onChange, revealed, result, onSubmitEditing, accent }: TaskViewProps) {
  const { task } = item;
  return (
    <View style={{ gap: space.md }}>
      {task.textId && <ReadingTextCard textId={task.textId} />}
      <Txt variant="bodyStrong" style={{ fontSize: 18, lineHeight: 26 }}>
        {task.prompt}
      </Txt>
      {task.type === 'mc' ? (
        <McOptions options={item.options ?? task.options} task={task} answer={answer} onChange={onChange} revealed={revealed} accent={accent} />
      ) : (
        <OpenInput task={task} answer={answer} onChange={onChange} revealed={revealed} result={result} onSubmitEditing={onSubmitEditing} accent={accent} />
      )}
      {revealed && result && <Feedback task={task} result={result} />}
      {SHOW_TASK_IDS && (
        <Txt variant="caption" muted selectable>
          Kód úlohy: {task.id}
        </Txt>
      )}
    </View>
  );
}

function McOptions({
  options,
  task,
  answer,
  onChange,
  revealed,
  accent,
}: {
  options: string[];
  task: Task;
  answer: string;
  onChange: (a: string) => void;
  revealed?: boolean;
  accent: string;
}) {
  const c = useColors();
  return (
    <View style={{ gap: space.sm }} accessibilityRole="radiogroup">
      {options.map((option, i) => {
        const selected = option === answer;
        const isCorrect = option === task.correct;
        let border = c.border;
        let background = c.surface;
        if (revealed && isCorrect) [border, background] = [c.success, c.successSoft];
        else if (revealed && selected) [border, background] = [c.danger, c.dangerSoft];
        else if (selected) [border, background] = [accent, c.surfaceMuted];
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected, disabled: revealed }}
            disabled={revealed}
            onPress={() => onChange(option)}
            style={({ pressed }) => [styles.option, { borderColor: border, backgroundColor: background }, pressed && { opacity: 0.7 }]}>
            <View style={[styles.letter, { backgroundColor: selected && !revealed ? accent : c.surfaceMuted }]}>
              <Text style={{ fontWeight: '700', color: selected && !revealed ? c.onPrimary : c.text }}>{LETTERS[i]}</Text>
            </View>
            <Txt style={{ flex: 1 }}>{option}</Txt>
            {revealed && isCorrect && <Txt color={c.success}>✓</Txt>}
            {revealed && selected && !isCorrect && <Txt color={c.danger}>✗</Txt>}
          </Pressable>
        );
      })}
    </View>
  );
}

function OpenInput({
  task,
  answer,
  onChange,
  revealed,
  result,
  onSubmitEditing,
  accent,
}: {
  task: Task;
  answer: string;
  onChange: (a: string) => void;
  revealed?: boolean;
  result?: CheckResult;
  onSubmitEditing?: () => void;
  accent: string;
}) {
  const c = useColors();
  const [focused, setFocused] = useState(false);
  if (task.type !== 'open') return null;
  const numeric = task.answerKind !== 'text';
  let border = focused ? accent : c.border;
  if (revealed && result) border = result.correct ? c.success : c.danger;
  const placeholder =
    task.answerKind === 'fraction' ? 'napr. 3/8' : task.answerKind === 'number' ? 'Tvoja odpoveď' : 'Napíš odpoveď';
  return (
    <View style={[styles.inputRow, { borderColor: border, backgroundColor: c.surface }]}>
      <TextInput
        value={answer}
        onChangeText={onChange}
        editable={!revealed}
        placeholder={placeholder}
        placeholderTextColor={c.textMuted}
        // iOS: the "numbers and punctuation" keyboard has the minus sign, comma, dot and slash.
        keyboardType={numeric ? 'numbers-and-punctuation' : 'default'}
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        returnKeyType="done"
        onSubmitEditing={onSubmitEditing}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel="Odpoveď"
        style={[styles.input, { color: c.text }]}
      />
      {task.unit && <Txt muted style={{ paddingRight: space.lg }}>{task.unit}</Txt>}
    </View>
  );
}

export function Feedback({ task, result }: { task: Task; result: CheckResult }) {
  const c = useColors();
  return (
    <Card style={{ backgroundColor: result.correct ? c.successSoft : c.dangerSoft, borderColor: result.correct ? c.success : c.danger }}>
      <Txt variant="heading" color={result.correct ? c.success : c.danger}>
        {result.correct ? 'Správne!' : 'Nesprávne'}
      </Txt>
      {result.note && <Txt variant="small">{result.note}</Txt>}
      {!result.correct && (
        <Txt>
          Správna odpoveď: <Txt variant="bodyStrong">{task.correct}</Txt>
        </Txt>
      )}
      <Txt variant="small">
        <Txt variant="small" style={{ fontWeight: '700' }}>
          Riešenie:{' '}
        </Txt>
        {task.explanation}
      </Txt>
      {!result.correct && task.commonMistake && (
        <Txt variant="small">
          <Txt variant="small" style={{ fontWeight: '700' }}>
            Pozor:{' '}
          </Txt>
          {task.commonMistake}
        </Txt>
      )}
    </Card>
  );
}

/** The reading text above SJL tasks; can be collapsed to save space. */
export function ReadingTextCard({ textId, initiallyOpen = true }: { textId: string; initiallyOpen?: boolean }) {
  const c = useColors();
  const text = findText(textId);
  const [open, setOpen] = useState(initiallyOpen);
  if (!text) return null;
  return (
    <Card style={{ backgroundColor: c.surfaceMuted }}>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Txt variant="small" muted style={{ fontWeight: '600' }}>
          Ukážka: {text.title}
        </Txt>
        <Txt variant="small" muted>
          {open ? 'Skryť ▲' : 'Zobraziť ▼'}
        </Txt>
      </Pressable>
      {open &&
        text.body.map((paragraph, i) => (
          <Txt key={i} style={styles.readingText}>
            {paragraph}
          </Txt>
        ))}
      {open && text.source.kind === 'public-domain' && (
        <Txt variant="caption" muted>
          {text.source.author}: {text.source.work}
        </Txt>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    borderWidth: 1.5,
    borderRadius: radius.md,
    padding: space.md,
    minHeight: 56,
  },
  letter: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: radius.md },
  input: { flex: 1, fontSize: 20, paddingHorizontal: space.lg, paddingVertical: space.md, minHeight: 56 },
  readingText: { fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }), fontSize: 17, lineHeight: 27 },
});
