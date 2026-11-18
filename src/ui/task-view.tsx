import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { findText } from '@/content';
import { answerPraise } from '@/content/praise';
import { fmtNum } from '@/content/format';
import type { GridFigure, NumberLine, Stimulus, Subject, Task, TextChart, TextTable } from '@/content/types';
import type { CheckResult } from '@/engine/check';
import type { SessionItem } from '@/engine/session';

import { Chunky, Txt } from './components';
import { FigureDrawing } from './figure-drawing';
import { reportTask } from './report';
import { Icon } from './icon';
import { PenCheck, PenCross, PenStrike } from './notebook';
import { radius, roundedFont, serifFont, space, useColors, useSubjectPalette } from './theme';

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
  /** Math sets in a test: which tasks belong to this task's „zadanie“ („K tomuto zadaniu patria úlohy 14 – 16.“). */
  stimulusNote?: string;
}

export function TaskView({ item, answer, onChange, revealed, result, onSubmitEditing, allowReport = true, stimulusNote }: TaskViewProps) {
  const c = useColors();
  const { task } = item;
  return (
    <View style={{ gap: space.lg }}>
      {task.textId && <ReadingTextCard textId={task.textId} />}
      {task.stimulus && <StimulusCard key={task.stimulus.key} stimulus={task.stimulus} subject={task.subject} note={stimulusNote} />}
      <Txt style={styles.prompt}>{task.prompt}</Txt>
      {task.table && <DataTable table={task.table} />}
      {task.chart && <BarChart chart={task.chart} subject={task.subject} />}
      {task.grid && <GridDrawing grid={task.grid} subject={task.subject} revealed={revealed} />}
      {task.numberLine && <NumberLineDrawing line={task.numberLine} subject={task.subject} />}
      {task.figure && <FigureDrawing figure={task.figure} subject={task.subject} />}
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
        // The letter sits in a box like on an answer sheet; the chosen one is circled in pen.
        let look = { fill: c.surface, border: c.border, edge: c.borderStrong, bubble: 'transparent', bubbleBorder: c.borderStrong, bubbleText: c.text, round: false };
        if (revealed && isCorrect) {
          look = { fill: c.successSoft, border: c.successBorder, edge: c.successBorder, bubble: c.success, bubbleBorder: c.success, bubbleText: c.onColor, round: selected };
        } else if (revealed && selected) {
          look = { fill: c.dangerSoft, border: c.dangerBorder, edge: c.dangerBorder, bubble: 'transparent', bubbleBorder: c.danger, bubbleText: c.danger, round: true };
        } else if (selected) {
          look = { fill: p.soft, border: p.main, edge: p.edge, bubble: p.main, bubbleBorder: p.main, bubbleText: c.onColor, round: true };
        }
        const wrong = revealed && selected && !isCorrect;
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
            <View style={[styles.bubble, { backgroundColor: look.bubble, borderColor: look.bubbleBorder, borderRadius: look.round ? 16 : 7 }]}>
              <Text style={[styles.bubbleText, { color: look.bubbleText }]}>{LETTERS[i]}</Text>
            </View>
            <View style={{ flex: 1, alignSelf: 'center' }}>
              {/* Shrink-wrapped, so the pen stroke crosses out the answer and not the empty row. */}
              <View style={{ alignSelf: 'flex-start' }}>
                <Txt color={wrong ? c.dangerText : undefined}>{option}</Txt>
                {wrong && <PenStrike color={c.danger} />}
              </View>
            </View>
            {revealed && isCorrect && <PenCheck color={c.success} size={24} />}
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
    // A teacher's note in the margin: a coloured line on the left, the verdict written in pen.
    <View style={[styles.feedback, { backgroundColor: ok ? c.successSoft : c.dangerSoft, borderLeftColor: ok ? c.success : c.danger }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
        {ok ? <PenCheck color={c.success} size={24} /> : <PenCross color={c.danger} size={22} />}
        <Txt variant="heading" color={text} style={{ flex: 1 }}>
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
          <Txt variant="heading" style={{ fontSize: 18, lineHeight: 23, flexShrink: 1 }}>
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

/**
 * The „zadanie“ above the tasks of a math set: a short text with a table, a chart or a figure on a
 * grid. Like a reading text it can be collapsed once the student knows it.
 */
export function StimulusCard({ stimulus, subject, note }: { stimulus: Stimulus; subject: Subject; note?: string }) {
  const c = useColors();
  const p = useSubjectPalette(subject);
  const [open, setOpen] = useState(true);
  return (
    <View style={[styles.reading, { backgroundColor: c.surface, borderColor: c.border }]}>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, flex: 1, paddingRight: space.sm }}>
          <Icon name="test" color={p.main} size={18} />
          <Txt variant="heading" style={{ fontSize: 18, lineHeight: 23, flexShrink: 1 }}>
            Zadanie {stimulus.title}
          </Txt>
        </View>
        <Txt variant="small" muted>
          {open ? 'Skryť' : 'Zobraziť zadanie'}
        </Txt>
      </Pressable>
      {open &&
        stimulus.body.map((paragraph, i) => (
          <Txt key={i} style={styles.stimulusText}>
            {paragraph}
          </Txt>
        ))}
      {open && stimulus.table && <DataTable table={stimulus.table} />}
      {open && stimulus.chart && <BarChart chart={stimulus.chart} subject={subject} />}
      {open && stimulus.grid && <GridDrawing grid={stimulus.grid} subject={subject} />}
      {note && (
        <Txt variant="caption" muted>
          {note}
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

/**
 * A figure on a square grid, drawn with plain views positioned in percent of the grid, so it
 * scales with the screen. After the answer is revealed, the cells the student had to add are
 * shown in a pale colour with a dashed edge.
 */
const ARROW = /^[↑↓←→]$/;

function GridDrawing({ grid, subject, revealed }: { grid: GridFigure; subject: Subject; revealed?: boolean }) {
  const c = useColors();
  const p = useSubjectPalette(subject);
  // Slanted polygon edges are rotated views, which need the grid's size in points.
  const [width, setWidth] = useState(0);
  const pct = (v: number, of: number) => `${(v / of) * 100}%` as const;
  const cell = ([x, y]: [number, number]) => ({ left: pct(x, grid.cols), top: pct(y, grid.rows), width: pct(1, grid.cols), height: pct(1, grid.rows) });
  const label =
    `Štvorcová sieť ${grid.cols} × ${grid.rows}` +
    (grid.polygon
      ? `, mnohouholník s vrcholmi v bodoch siete (stĺpec; riadok): ${grid.polygon.map(([x, y]) => `${x}; ${y}`).join(', ')}`
      : `, vyfarbených štvorčekov: ${grid.cells.length}`) +
    (grid.labels?.length
      ? `, v štvorčekoch je napísané: ${[...grid.labels]
          .sort((a, b) => a.cell[1] - b.cell[1] || a.cell[0] - b.cell[0])
          .map((l) => `${l.text} (${l.cell[1] + 1}. riadok, ${l.cell[0] + 1}. stĺpec)`)
          .join(', ')}`
      : '') +
    (grid.points?.length ? `, vyznačené body ${grid.points.map((pt) => pt.label).join(', ')}` : '') +
    (grid.axis ? `, ${grid.axis.dir === 'v' ? 'zvislá' : 'vodorovná'} os o` : '') +
    (grid.center ? ', stred súmernosti S' : '');
  const unit = width / grid.cols;
  return (
    <View
      style={[styles.grid, { aspectRatio: grid.cols / grid.rows, borderColor: c.borderStrong, backgroundColor: c.surface }]}
      onLayout={grid.polygon ? (e) => setWidth(e.nativeEvent.layout.width) : undefined}
      accessibilityRole="image"
      accessibilityLabel={label}>
      {grid.cells.map((xy) => (
        <View
          key={`c${xy}`}
          style={[styles.abs, cell(xy), grid.outlined ? { backgroundColor: p.soft, borderColor: p.main, borderWidth: 1.5 } : { backgroundColor: p.main }]}
        />
      ))}
      {revealed &&
        grid.solution?.map((xy) => (
          <View key={`s${xy}`} style={[styles.abs, cell(xy), { backgroundColor: p.soft, borderColor: p.main, borderWidth: 2, borderStyle: 'dashed' }]} />
        ))}
      {Array.from({ length: grid.cols - 1 }, (_, i) => (
        <View key={`v${i}`} style={[styles.abs, { left: pct(i + 1, grid.cols), top: 0, bottom: 0, width: StyleSheet.hairlineWidth, backgroundColor: c.borderStrong }]} />
      ))}
      {Array.from({ length: grid.rows - 1 }, (_, i) => (
        <View key={`h${i}`} style={[styles.abs, { top: pct(i + 1, grid.rows), left: 0, right: 0, height: StyleSheet.hairlineWidth, backgroundColor: c.borderStrong }]} />
      ))}
      {grid.axis?.dir === 'v' && (
        <>
          <View style={[styles.abs, { left: pct(grid.axis.at, grid.cols), top: 0, bottom: 0, width: 3, marginLeft: -1.5, backgroundColor: c.danger }]} />
          <Txt variant="small" style={[styles.abs, styles.gridLabel, { left: pct(grid.axis.at, grid.cols), top: 2, marginLeft: 4, color: c.danger }]}>
            o
          </Txt>
        </>
      )}
      {grid.axis?.dir === 'h' && (
        <>
          <View style={[styles.abs, { top: pct(grid.axis.at, grid.rows), left: 0, right: 0, height: 3, marginTop: -1.5, backgroundColor: c.danger }]} />
          <Txt variant="small" style={[styles.abs, styles.gridLabel, { top: pct(grid.axis.at, grid.rows), left: 4, marginTop: -22, color: c.danger }]}>
            o
          </Txt>
        </>
      )}
      {unit > 0 &&
        grid.polygon?.map(([x1, y1], i) => {
          const [x2, y2] = grid.polygon![(i + 1) % grid.polygon!.length];
          const length = Math.hypot(x2 - x1, y2 - y1) * unit;
          return (
            <View
              key={`e${i}`}
              style={[
                styles.abs,
                styles.gridEdge,
                {
                  left: ((x1 + x2) / 2) * unit - length / 2,
                  top: ((y1 + y2) / 2) * unit - EDGE / 2,
                  width: length,
                  backgroundColor: p.main,
                  transform: [{ rotate: `${Math.atan2(y2 - y1, x2 - x1)}rad` }],
                },
              ]}
            />
          );
        })}
      {unit > 0 &&
        grid.polygon?.map(([x, y], i) => (
          <View key={`p${i}`} style={[styles.abs, styles.gridVertex, { left: x * unit, top: y * unit, backgroundColor: p.main }]} />
        ))}
      {grid.labels?.map(({ cell: xy, text }) => (
        <View key={`l${xy}`} style={[styles.abs, cell(xy), styles.cellLabelBox]}>
          {/* An arrow beside a building plan shows where we look from – in red pen, like the axis. */}
          <Txt style={[styles.cellLabel, ARROW.test(text) ? styles.cellArrow : null, { color: ARROW.test(text) ? c.danger : grid.outlined ? c.text : c.onColor }]}>
            {text}
          </Txt>
        </View>
      ))}
      {grid.points?.map(({ at, label: name }) => (
        <View key={`pt${at}`} style={[styles.abs, { left: pct(at[0], grid.cols), top: pct(at[1], grid.rows) }]}>
          <View style={[styles.gridPoint, { backgroundColor: c.danger, borderColor: c.surface }]} />
          <Txt variant="small" style={[styles.abs, styles.gridLabel, { left: 5, top: -24, color: c.danger }]}>
            {name}
          </Txt>
        </View>
      ))}
      {grid.center && (
        <>
          <View
            style={[
              styles.abs,
              styles.gridPoint,
              { left: pct(grid.center[0], grid.cols), top: pct(grid.center[1], grid.rows), backgroundColor: c.danger, borderColor: c.surface },
            ]}
          />
          <Txt
            variant="small"
            style={[styles.abs, styles.gridLabel, { left: pct(grid.center[0], grid.cols), top: pct(grid.center[1], grid.rows), marginLeft: 6, marginTop: 2, color: c.danger }]}>
            S
          </Txt>
        </>
      )}
    </View>
  );
}

/**
 * A number line drawn with plain views: ticks and numbers positioned in percent of the line, an
 * arrow at the right end, points as dots with their letter above.
 */
function NumberLineDrawing({ line, subject }: { line: NumberLine; subject: Subject }) {
  const c = useColors();
  const p = useSubjectPalette(subject);
  const span = line.max - line.min;
  const pos = (v: number) => `${((v - line.min) / span) * 100}%` as const;
  const ticks = Array.from({ length: Math.round(span / line.step) + 1 }, (_, i) => line.min + i * line.step);
  const label =
    `Číselná os, dieliky rovnako veľké; čísla pod dielikmi: ${line.labels.map((x) => fmtNum(x)).join(', ')}; ` +
    `vyznačené body: ${line.points.map((pt) => pt.label).join(', ')}`;
  return (
    <View style={styles.numberLine} accessibilityRole="image" accessibilityLabel={label}>
      <View style={[styles.abs, styles.axis, { backgroundColor: c.text }]} />
      <View style={[styles.abs, styles.axisArrow, { borderLeftColor: c.text }]} />
      <View style={styles.axisInner}>
        {ticks.map((v) => (
          <View key={`t${v}`} style={[styles.abs, styles.tick, { left: pos(v), backgroundColor: c.text }]} />
        ))}
        {line.labels.map((v) => (
          <Txt key={`l${v}`} variant="small" style={[styles.abs, styles.tickLabel, { left: pos(v) }]}>
            {fmtNum(v)}
          </Txt>
        ))}
        {line.points.map((pt) => (
          <View key={`p${pt.label}`} style={[styles.abs, { left: pos(pt.at), top: 0 }]}>
            <Txt style={[styles.pointLabel, { color: p.main }]}>{pt.label}</Txt>
            <View style={[styles.linePoint, { backgroundColor: p.main, borderColor: c.surface }]} />
          </View>
        ))}
      </View>
    </View>
  );
}

/** Thickness of a polygon's outline on a grid, in points. */
const EDGE = 3;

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
  prompt: { fontSize: 20, lineHeight: 28, fontWeight: '600', fontFamily: serifFont, fontVariant: ['lining-nums'] },
  option: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, minHeight: 60, borderRadius: radius.md },
  bubble: { width: 32, height: 32, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  bubbleText: { fontWeight: '800', fontSize: 15, fontFamily: roundedFont },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderBottomWidth: 3, borderRadius: radius.md },
  input: { flex: 1, fontSize: 22, fontWeight: '600', paddingHorizontal: space.lg, paddingVertical: space.md, minHeight: 60, fontFamily: roundedFont },
  feedback: { borderRadius: radius.sm, borderLeftWidth: 4, padding: space.lg, gap: space.sm },
  reading: { borderRadius: radius.md, borderWidth: 1.5, padding: space.lg, gap: space.md },
  readingText: { fontFamily: serifFont, fontSize: 17, lineHeight: 27 },
  stimulusText: { fontSize: 16, lineHeight: 24, fontVariant: ['lining-nums'] },
  table: { borderWidth: 1, borderRadius: radius.sm, overflow: 'hidden' },
  tableRow: { flexDirection: 'row' },
  tableCell: { flex: 1, paddingHorizontal: 6, paddingVertical: 6, fontSize: 13, lineHeight: 17 },
  chart: { borderWidth: 1, borderRadius: radius.sm, padding: space.md, gap: space.sm },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  barLabel: { width: 96, fontSize: 13 },
  barTrack: { flex: 1, height: 18 },
  bar: { height: '100%', borderRadius: 2 },
  grid: { width: '100%', maxWidth: 360, alignSelf: 'center', borderWidth: 1, overflow: 'hidden' },
  abs: { position: 'absolute' },
  gridPoint: { width: 12, height: 12, borderRadius: 6, marginLeft: -6, marginTop: -6, borderWidth: 2 },
  gridLabel: { fontWeight: '800', fontStyle: 'italic', fontSize: 16 },
  cellLabelBox: { alignItems: 'center', justifyContent: 'center' },
  cellLabel: { fontFamily: roundedFont, fontWeight: '800', fontSize: 18, fontVariant: ['tabular-nums'] },
  cellArrow: { fontSize: 28 },
  gridEdge: { height: EDGE, borderRadius: EDGE / 2 },
  numberLine: { height: 76, width: '100%', maxWidth: 420, alignSelf: 'center' },
  axis: { left: 0, right: 10, top: 37, height: 2 },
  axisArrow: {
    right: 0,
    top: 32,
    width: 0,
    height: 0,
    borderTopWidth: 6,
    borderBottomWidth: 6,
    borderLeftWidth: 12,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  axisInner: { position: 'absolute', left: 22, right: 34, top: 0, bottom: 0 },
  tick: { top: 31, width: 2, height: 14, marginLeft: -1 },
  tickLabel: { top: 48, width: 56, marginLeft: -28, textAlign: 'center', fontVariant: ['tabular-nums'] },
  pointLabel: { position: 'absolute', top: 2, width: 40, left: -20, textAlign: 'center', fontWeight: '800', fontStyle: 'italic', fontSize: 17 },
  linePoint: { position: 'absolute', top: 31, left: -7, width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  gridVertex: { width: EDGE + 3, height: EDGE + 3, borderRadius: (EDGE + 3) / 2, marginLeft: -(EDGE + 3) / 2, marginTop: -(EDGE + 3) / 2 },
  barValue: { minWidth: 30, textAlign: 'right', fontWeight: '700', fontVariant: ['tabular-nums'] },
});
