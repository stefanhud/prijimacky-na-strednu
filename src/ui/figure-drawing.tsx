import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Figure, FigurePoint, Subject } from '@/content/types';

import { Txt } from './components';
import { radius, useColors, useSubjectPalette } from './theme';

/** Thickness of the outlines and of the thinner helping lines (heights, marks), in points. */
const LINE = 2.5;
const THIN = 1.5;
/** A part of a circle is drawn as short straight pieces, one for at most this many degrees. */
const ARC_STEP = 6;
/** Sizes of the marks in figure units. */
const RIGHT_ANGLE = 5.5;
const ANGLE_ARC = 9.5;
const LABEL_WIDTH = 120;

/**
 * A geometric figure (`Figure`) drawn with plain views: every line is a thin view turned to its
 * direction, a circle is a round border, a part of a circle a chain of short lines. The app has no
 * drawing library, and without native code the figures ship over the air like the rest of the
 * content. Positions need the picture's width in points, so nothing is drawn before the first layout.
 */
export function FigureDrawing({ figure, subject }: { figure: Figure; subject: Subject }) {
  const c = useColors();
  const p = useSubjectPalette(subject);
  const [width, setWidth] = useState(0);
  const u = width / figure.width;
  const tone = { shade: p.soft, paper: c.surface };

  /** `extend`: points added to the length, so that the short pieces of a curve overlap into one line. */
  const segment = (key: string, [x1, y1]: FigurePoint, [x2, y2]: FigurePoint, thickness: number, color: string, dashed?: boolean, extend = 0): ReactNode => {
    const length = Math.hypot(x2 - x1, y2 - y1) * u + extend;
    const box = {
      left: ((x1 + x2) / 2) * u - length / 2,
      top: ((y1 + y2) / 2) * u - thickness / 2,
      width: length,
      height: thickness,
      transform: [{ rotate: `${Math.atan2(y2 - y1, x2 - x1)}rad` }],
    };
    if (!dashed) return <View key={key} style={[styles.abs, box, { backgroundColor: color, borderRadius: thickness / 2 }]} />;
    // A dashed line: dashes of the same length from end to end.
    const count = Math.max(2, Math.round(length / 9));
    const dash = length / (2 * count - 1);
    return (
      <View key={key} style={[styles.abs, box]}>
        {Array.from({ length: count }, (_, i) => (
          <View key={i} style={[styles.abs, { left: i * 2 * dash, top: 0, width: dash, height: thickness, backgroundColor: color, borderRadius: thickness / 2 }]} />
        ))}
      </View>
    );
  };

  /** Points of an arc (degrees counter-clockwise from the right; y grows downwards on screen). */
  const arcPoints = ([cx, cy]: FigurePoint, r: number, from: number, to: number): FigurePoint[] => {
    const steps = Math.max(2, Math.ceil(Math.abs(to - from) / ARC_STEP));
    return Array.from({ length: steps + 1 }, (_, i) => {
      const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
      return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
    });
  };
  const chain = (key: string, points: FigurePoint[], thickness: number, color: string, dashed?: boolean): ReactNode[] =>
    points.slice(1).flatMap((point, i) => (dashed && i % 2 ? [] : [segment(`${key}-${i}`, points[i], point, thickness, color, false, dashed ? 0 : thickness * 0.6)]));

  const direction = (from: FigurePoint, to: FigurePoint): FigurePoint => {
    const d = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
    return [(to[0] - from[0]) / d, (to[1] - from[1]) / d];
  };

  return (
    <View
      style={[styles.box, { aspectRatio: figure.width / figure.height, borderColor: c.border, backgroundColor: c.surface }]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="image"
      accessibilityLabel={figure.description}>
      {u > 0 && (
        <>
          {figure.fills?.map((fill, i) => {
            if (fill.shape === 'rect') {
              const [x1, y1, x2, y2] = [Math.min(fill.from[0], fill.to[0]), Math.min(fill.from[1], fill.to[1]), Math.max(fill.from[0], fill.to[0]), Math.max(fill.from[1], fill.to[1])];
              return <View key={`f${i}`} style={[styles.abs, { left: x1 * u, top: y1 * u, width: (x2 - x1) * u, height: (y2 - y1) * u, backgroundColor: tone[fill.tone] }]} />;
            }
            const [cx, cy] = fill.center;
            const disc = (left: number, top: number, key?: string) => (
              <View key={key} style={[styles.abs, { left, top, width: 2 * fill.r * u, height: 2 * fill.r * u, borderRadius: fill.r * u, backgroundColor: tone[fill.tone] }]} />
            );
            if (!fill.clip) return disc((cx - fill.r) * u, (cy - fill.r) * u, `f${i}`);
            const [x1, y1, x2, y2] = [
              Math.min(fill.clip.from[0], fill.clip.to[0]),
              Math.min(fill.clip.from[1], fill.clip.to[1]),
              Math.max(fill.clip.from[0], fill.clip.to[0]),
              Math.max(fill.clip.from[1], fill.clip.to[1]),
            ];
            return (
              <View key={`f${i}`} style={[styles.abs, { left: x1 * u, top: y1 * u, width: (x2 - x1) * u, height: (y2 - y1) * u, overflow: 'hidden' }]}>
                {disc((cx - fill.r - x1) * u, (cy - fill.r - y1) * u)}
              </View>
            );
          })}
          {figure.lines?.map((line, i) => segment(`l${i}`, line.from, line.to, line.dashed || line.thin ? THIN : LINE, c.text, line.dashed))}
          {figure.arcs?.map((arc, i) =>
            arc.from === undefined || arc.to === undefined ? (
              <View
                key={`a${i}`}
                style={[
                  styles.abs,
                  {
                    left: (arc.center[0] - arc.r) * u - LINE / 2,
                    top: (arc.center[1] - arc.r) * u - LINE / 2,
                    width: 2 * arc.r * u + LINE,
                    height: 2 * arc.r * u + LINE,
                    borderRadius: arc.r * u + LINE / 2,
                    borderWidth: arc.dashed ? THIN : LINE,
                    borderColor: c.text,
                    borderStyle: arc.dashed ? 'dashed' : 'solid',
                  },
                ]}
              />
            ) : arc.from % 90 === 0 && arc.to % 90 === 0 && !arc.dashed ? (
              // A half or a quarter of a circle: a whole round border, cut by a box – smoother than a chain of lines.
              (() => {
                const ends = arcPoints(arc.center, arc.r, arc.from, arc.to);
                const [x1, x2, y1, y2] = [Math.min(...ends.map((e) => e[0])), Math.max(...ends.map((e) => e[0])), Math.min(...ends.map((e) => e[1])), Math.max(...ends.map((e) => e[1]))];
                return (
                  <View key={`a${i}`} style={[styles.abs, { left: x1 * u - LINE / 2, top: y1 * u - LINE / 2, width: (x2 - x1) * u + LINE, height: (y2 - y1) * u + LINE, overflow: 'hidden' }]}>
                    <View
                      style={[
                        styles.abs,
                        {
                          left: (arc.center[0] - arc.r - x1) * u,
                          top: (arc.center[1] - arc.r - y1) * u,
                          width: 2 * arc.r * u + LINE,
                          height: 2 * arc.r * u + LINE,
                          borderRadius: arc.r * u + LINE / 2,
                          borderWidth: LINE,
                          borderColor: c.text,
                        },
                      ]}
                    />
                  </View>
                );
              })()
            ) : (
              chain(`a${i}`, arcPoints(arc.center, arc.r, arc.from, arc.to), arc.dashed ? THIN : LINE, c.text, arc.dashed)
            ),
          )}
          {figure.polygons?.flatMap((points, i) => points.map((point, k) => segment(`p${i}-${k}`, point, points[(k + 1) % points.length], LINE, c.text)))}
          {figure.rightAngles?.flatMap(({ at, a, b }, i) => {
            const [da, db] = [direction(at, a), direction(at, b)];
            // Smaller in a short corner, so that the mark doesn't fill a small triangle.
            const size = Math.min(RIGHT_ANGLE, 0.28 * Math.min(Math.hypot(a[0] - at[0], a[1] - at[1]), Math.hypot(b[0] - at[0], b[1] - at[1])));
            const pa: FigurePoint = [at[0] + da[0] * size, at[1] + da[1] * size];
            const pb: FigurePoint = [at[0] + db[0] * size, at[1] + db[1] * size];
            const corner: FigurePoint = [pa[0] + db[0] * size, pa[1] + db[1] * size];
            return [segment(`r${i}a`, pa, corner, THIN, c.text), segment(`r${i}b`, pb, corner, THIN, c.text)];
          })}
          {figure.angles?.flatMap(({ at, a, b }, i) => {
            // Screen angles (y down) → counter-clockwise degrees; the arc takes the shorter way from a to b.
            const deg = (to: FigurePoint) => (Math.atan2(-(to[1] - at[1]), to[0] - at[0]) * 180) / Math.PI;
            const from = deg(a);
            const turn = ((deg(b) - from + 540) % 360) - 180;
            return chain(`g${i}`, arcPoints(at, ANGLE_ARC, from, from + turn), THIN, c.text);
          })}
          {figure.labels.map(({ at, text, unknown }, i) => (
            <Txt
              key={`t${i}`}
              numberOfLines={1}
              style={[styles.abs, styles.label, { left: at[0] * u - LABEL_WIDTH / 2, top: at[1] * u - 11 }, unknown ? [styles.unknown, { color: c.danger }] : null]}>
              {text}
            </Txt>
          ))}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: '100%', maxWidth: 340, alignSelf: 'center', borderWidth: 1, borderRadius: radius.sm, overflow: 'hidden' },
  abs: { position: 'absolute' },
  label: { width: LABEL_WIDTH, textAlign: 'center', fontSize: 15, lineHeight: 22, fontWeight: '600', fontVariant: ['lining-nums'] },
  unknown: { fontWeight: '800', fontStyle: 'italic', fontSize: 17 },
});
