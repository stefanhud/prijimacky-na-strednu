import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { findText } from '@/content';
import { answerPraise } from '@/content/praise';
import { fmtNum } from '@/content/format';
import type { Subject, Task, TextChart, TextTable } from '@/content/types';
import type { CheckResult } from '@/engine/check';
import type { SessionItem } from '@/engine/session';

import { Chunky, Txt } from './components';
import { reportTask } from './report';
import { Icon } from './icon';
import { radius, roundedFont, space, useColors, useSubjectPalette } from './theme';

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
  /** The "Nahlásiť chybu" link; off during a running mock test. */
  allowReport?: boolean;
}

export function TaskView({ item, answer, onChange, revealed, result, onSubmitEditing, allowReport = true }: TaskViewProps) {
  const c = useColors();
  const { task } = item;
  return (
    <View style={{ gap: space.lg }}>
      {task.textId && <ReadingTextCard textId={task.textId} />}
      <Txt style={styles.prompt}>{task.prompt}</Txt>
      {task.table && <DataTable table={task.table} />}
      {task.chart && <BarChart chart={task.chart} subject={task.subject} />}
      {task.type === 'mc' ? (
        <McOptions options={item.options ?? task.options} task={task} answer={answer} onChange={onChange} revealed={revealed} />
      ) : (
        <OpenInput task={task} answer={answer} onChange={onChange} revealed={revealed} result={result} onSubmitEditing={onSubmitEditing} />
      )}
      {revealed && result && <Feedback task={task} result={result} />}
      <View style={styles.footer}>
        {SHOW_TASK_IDS && (
          <Txt variant="caption" color={c.textFaint} selectable style={{ flex: 1 }}>
            Kód úlohy: {task.id}
          </Txt>
        )}
        {allowReport && (
          <Pressable
            onPress={() => reportTask(task, answer).catch(() => undefined)}
            accessibilityRole="button"
            accessibilityLabel="Nahlásiť chybu v úlohe"
            hitSlop={8}
            style={({ pressed }) => [styles.report, pressed && { opacity: 0.6 }]}>
            <Icon name="flag" color={c.textMuted} size={13} />
            <Txt variant="caption" muted>
              Nahlásiť chybu
            </Txt>
          </Pressable>
        )}
      </View>
    </View>
  );
}

function McOptions({
  options,
  task,
  answer,
  onChange,
  revealed,
}: {
  options: string[];
  task: Task;
  answer: string;
  onChange: (a: string) => void;
  revealed?: boolean;
}) {
  const c = useColors();
  const p = useSubjectPalette(task.subject);
  return (
    <View style={{ gap: space.sm + 2 }} accessibilityRole="radiogroup">
      {options.map((option, i) => {
        const selected = option === answer;
        const isCorrect = option === task.correct;
        let look = { fill: c.surface, border: c.border, edge: c.borderStrong, bubble: c.surfaceMuted, bubbleText: c.text };
        if (revealed && isCorrect) {
          look = { fill: c.successSoft, border: c.successBorder, edge: c.successBorder, bubble: c.success, bubbleText: c.onColor };
        } else if (revealed && selected) {
          look = { fill: c.dangerSoft, border: c.dangerBorder, edge: c.dangerBorder, bubble: c.danger, bubbleText: c.onColor };
        } else if (selected) {
          look = { fill: p.soft, border: p.main, edge: p.edge, bubble: p.main, bubbleText: c.onColor };
        }
        return (
          <Chunky
            key={option}
            onPress={revealed ? undefined : () => onChange(option)}
            fill={look.fill}
            edge={look.edge}
            border={look.border}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected, disabled: revealed }}
            accessibilityLabel={`${LETTERS[i]}: ${option}`}
            style={styles.option}>
            <View style={[styles.bubble, { backgroundColor: look.bubble }]}>
              <Text style={[styles.bubbleText, { color: look.bubbleText }]}>{LETTERS[i]}</Text>
            </View>
            <Txt style={{ flex: 1 }}>{option}</Txt>
            {revealed && isCorrect && <Icon name="check" color={c.success} />}
            {revealed && selected && !isCorrect && <Icon name="close" color={c.danger} />}
          </Chunky>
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
}: {
  task: Task;
  answer: string;
  onChange: (a: string) => void;
  revealed?: boolean;
  result?: CheckResult;
  onSubmitEditing?: () => void;
}) {
  const c = useColors();
  const p = useSubjectPalette(task.subject);
  const [focused, setFocused] = useState(false);
  if (task.type !== 'open') return null;
  const numeric = task.answerKind !== 'text';
  let border = focused ? p.main : c.border;
  let fill = c.surface;
  if (revealed && result) {
    border = result.correct ? c.successBorder : c.dangerBorder;
    fill = result.correct ? c.successSoft : c.dangerSoft;
  }
  const placeholder = task.answerKind === 'fraction' ? 'napr. 3/8' : task.answerKind === 'number' ? 'Tvoja odpoveď' : 'Napíš odpoveď';
  return (
    <View style={[styles.inputRow, { borderColor: border, backgroundColor: fill }]}>
      <TextInput
        value={answer}
        onChangeText={onChange}
        editable={!revealed}
        placeholder={placeholder}
        placeholderTextColor={c.textFaint}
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
      {task.unit && <Txt variant="heading" muted style={{ paddingRight: space.lg }}>{task.unit}</Txt>}
    </View>
  );
}

export function Feedback({ task, result }: { task: Task; result: CheckResult }) {
  const c = useColors();
  const ok = result.correct;
  const text = ok ? c.successText : c.dangerText;
  return (
    <View style={[styles.feedback, { backgroundColor: ok ? c.successSoft : c.dangerSoft }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
        <View style={[styles.feedbackIcon, { backgroundColor: ok ? c.success : c.danger }]}>
          <Icon name={ok ? 'check' : 'close'} color={c.onColor} size={18} />
        </View>
        <Txt variant="heading" color={text}>
          {answerPraise(ok, task.id)}
        </Txt>
      </View>
      {result.note && (
        <Txt variant="small" color={text}>
          {result.note}
        </Txt>
      )}
      {!ok && (
        <Txt color={text}>
          Správna odpoveď: <Txt variant="bodyStrong" color={text}>{task.correct}</Txt>
        </Txt>
      )}
      <Txt variant="small" color={text}>
        <Txt variant="small" color={text} style={{ fontWeight: '700' }}>
          Riešenie:{' '}
        </Txt>
        {task.explanation}
      </Txt>
      {!ok && task.commonMistake && (
        <Txt variant="small" color={text}>
          <Txt variant="small" color={text} style={{ fontWeight: '700' }}>
            Pozor:{' '}
          </Txt>
          {task.commonMistake}
        </Txt>
      )}
    </View>
  );
}

/** The reading text above SJL tasks; can be collapsed to save space. */
export function ReadingTextCard({ textId, initiallyOpen = true }: { textId: string; initiallyOpen?: boolean }) {
  const c = useColors();
  const p = useSubjectPalette('sjl');
  const text = findText(textId);
  const [open, setOpen] = useState(initiallyOpen);
  if (!text) return null;
  return (
    <View style={[styles.reading, { backgroundColor: c.surface, borderColor: c.border }]}>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, flex: 1, paddingRight: space.sm }}>
          <Icon name="book" color={p.main} size={18} />
          <Txt variant="small" style={{ fontWeight: '700', flexShrink: 1 }} color={p.softText}>
            {text.title}
          </Txt>
        </View>
        <Txt variant="small" muted>
          {open ? 'Skryť' : 'Zobraziť text'}
        </Txt>
      </Pressable>
      {open && text.body.map((paragraph, i) => <Paragraph key={i} text={paragraph} />)}
      {open && text.table && <DataTable table={text.table} />}
      {open && text.chart && <BarChart chart={text.chart} subject="sjl" />}
      {open &&
        text.notes?.map((note, i) => (
          <Txt key={i} variant="small" muted>
            * {note}
          </Txt>
        ))}
      {open && text.source.kind === 'public-domain' && (
        <Txt variant="caption" muted>
          {text.source.author}: {text.source.work}
        </Txt>
      )}
    </View>
  );
}

/** A small table: the header row and the first column are bold. */
function DataTable({ table }: { table: TextTable }) {
  const c = useColors();
  return (
    <View style={[styles.table, { borderColor: c.border, backgroundColor: c.surface }]} accessibilityRole="summary">
      {[table.header, ...table.rows].map((row, r) => (
        <View
          key={r}
          style={[
            styles.tableRow,
            { borderTopColor: c.border, borderTopWidth: r === 0 ? 0 : 1, backgroundColor: r === 0 ? c.surfaceMuted : undefined },
          ]}>
          {row.map((cell, col) => (
            <Txt key={col} variant="small" style={[styles.tableCell, (r === 0 || col === 0) && { fontWeight: '700' }]}>
              {cell}
            </Txt>
          ))}
        </View>
      ))}
    </View>
  );
}

/** Horizontal bars drawn with plain views (no chart library needed). */
function BarChart({ chart, subject }: { chart: TextChart; subject: Subject }) {
  const c = useColors();
  const p = useSubjectPalette(subject);
  const max = Math.max(...chart.bars.map((b) => b.value));
  return (
    <View
      style={[styles.chart, { borderColor: c.border, backgroundColor: c.surface }]}
      accessibilityRole="image"
      accessibilityLabel={`${chart.title}: ${chart.bars.map((b) => `${b.label} ${fmtNum(b.value)}`).join(', ')}`}>
      <Txt variant="small" style={{ fontWeight: '700' }}>
        {chart.title}
      </Txt>
      {chart.bars.map((bar) => (
        <View key={bar.label} style={styles.barRow}>
          <Txt variant="small" style={styles.barLabel}>
            {bar.label}
          </Txt>
          <View style={styles.barTrack}>
            <View style={[styles.bar, { width: `${(bar.value / max) * 100}%`, backgroundColor: p.main }]} />
          </View>
          <Txt variant="small" style={styles.barValue}>
            {fmtNum(bar.value)}
          </Txt>
        </View>
      ))}
    </View>
  );
}

/** Drama lines start with the speaker in capitals ("BABKA (vchádza): …"); stage directions are in parentheses. */
const SPEAKER = /^([A-ZÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ]{2,})(?=[ :(])/;

function Paragraph({ text }: { text: string }) {
  const c = useColors();
  if (text.startsWith('(')) {
    return <Txt style={[styles.readingText, { fontStyle: 'italic', color: c.textMuted }]}>{text}</Txt>;
  }
  const speaker = SPEAKER.exec(text);
  if (speaker) {
    return (
      <Txt style={styles.readingText}>
        <Txt style={[styles.readingText, { fontWeight: '700' }]}>{speaker[1]}</Txt>
        {text.slice(speaker[1].length)}
      </Txt>
    );
  }
  return <Txt style={styles.readingText}>{text}</Txt>;
}

const styles = StyleSheet.create({
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  report: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4 },
  prompt: { fontSize: 20, lineHeight: 28, fontWeight: '700', fontFamily: roundedFont },
  option: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, minHeight: 60, borderRadius: radius.lg },
  bubble: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  bubbleText: { fontWeight: '800', fontSize: 15, fontFamily: roundedFont },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderBottomWidth: 4, borderRadius: radius.lg },
  input: { flex: 1, fontSize: 22, fontWeight: '600', paddingHorizontal: space.lg, paddingVertical: space.md, minHeight: 60, fontFamily: roundedFont },
  feedback: { borderRadius: radius.lg, padding: space.lg, gap: space.sm },
  feedbackIcon: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  reading: { borderRadius: radius.lg, borderWidth: 2, padding: space.lg, gap: space.md },
  readingText: { fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }), fontSize: 17, lineHeight: 27 },
  table: { borderWidth: 1, borderRadius: radius.sm, overflow: 'hidden' },
  tableRow: { flexDirection: 'row' },
  tableCell: { flex: 1, paddingHorizontal: 6, paddingVertical: 6, fontSize: 13, lineHeight: 17 },
  chart: { borderWidth: 1, borderRadius: radius.sm, padding: space.md, gap: space.sm },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  barLabel: { width: 96, fontSize: 13 },
  barTrack: { flex: 1, height: 18 },
  bar: { height: '100%', borderRadius: 4 },
  barValue: { minWidth: 30, textAlign: 'right', fontWeight: '700', fontVariant: ['tabular-nums'] },
});
