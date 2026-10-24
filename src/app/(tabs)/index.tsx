import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { READING_TEXTS, topicsWithContent } from '@/content';
import { NOUNS, withCount } from '@/content/forms';
import { SUBJECT_TITLES } from '@/content/topics';
import type { Subject } from '@/content/types';
import { daysUntilExam, readiness } from '@/engine/readiness';
import { recommendTopics } from '@/engine/recommend';
import { formatHour } from '@/notifications/plan';
import { remindersSupported } from '@/notifications/reminders';
import { answeredToday, dayKey, daysBetween, dueMistakes, nextReviewDay, streakInfo, totalAnswered, type Progress } from '@/storage/progress-model';
import { saveProfile, useProgress } from '@/storage/progress';
import { Button, Card, Chunky, Row, Screen, SectionTitle, Txt } from '@/ui/components';
import { Icon, type IconName } from '@/ui/icon';
import { PenCheck, Stamp, StickyNote } from '@/ui/notebook';
import { RecommendationCard } from '@/ui/recommendation-card';
import { enableReminders } from '@/ui/reminder-settings';
import { radius, space, useColors, useSubjectPalette, TAB_BAR_TOP } from '@/ui/theme';

export default function Home() {
  const c = useColors();
  const sjl = useSubjectPalette('sjl');
  const insets = useSafeAreaInsets();
  const [progress, reload] = useProgress();
  const days = daysUntilExam();
  const today = answeredToday(progress);
  const goal = progress.profile.dailyGoal;
  const goalDone = today >= goal;
  const { days: series, freeDay } = streakInfo(progress);
  const name = progress.profile.nickname.trim();
  const mistakes = progress.mistakes.length;
  // Mistakes come back after 1, 3 and 7 days (REVIEW_DAYS); the row says how many are due today.
  const due = dueMistakes(progress).length;
  const nextReview = nextReviewDay(progress);

  return (
    <Screen statusBarShade contentContainerStyle={{ paddingTop: insets.top + space.lg + TAB_BAR_TOP, gap: space.lg }}>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt variant="small" muted>
            Príprava na Testovanie 9
          </Txt>
          <Txt variant="title">{name ? `Ahoj, ${name}!` : 'Ahoj!'}</Txt>
        </View>
        {days > 0 && (
          <StickyNote rotate={4} style={{ marginTop: -4, marginRight: 2 }}>
            <View accessible accessibilityLabel={`Testovanie 9 o ${withCount(days, NOUNS.den)}, 17. marca 2027`}>
              <Txt variant="caption" color={c.noteText}>
                Testovanie 9
              </Txt>
              <Txt variant="heading" color={c.noteText}>
                o {withCount(days, NOUNS.den)}
              </Txt>
              <Txt variant="caption" color={c.noteText}>
                17. 3. 2027
              </Txt>
            </View>
          </StickyNote>
        )}
      </Row>

      <Card>
        <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Txt variant="heading">{goalDone ? 'Dnešný cieľ splnený' : 'Dnešný cieľ'}</Txt>
          {series > 0 ? (
            <Stamp label={withCount(series, NOUNS.den)} color={c.danger} icon={<Icon name="flame" size={15} color={c.danger} />} rotate={-6} />
          ) : (
            <Txt variant="small" muted>
              Začni sériu
            </Txt>
          )}
        </Row>
        <GoalBoxes done={today} goal={goal} />
        <Txt variant="caption" muted>
          {goalDone
            ? `${withCount(today, NOUNS.uloha)} dnes – skvelá práca.`
            : today > 0
              ? `${Math.min(today, goal)} z ${goal}. Ešte kúsok – stačí pokračovať v ktorejkoľvek téme.`
              : freeDay === yesterdayKey()
                ? 'Včera bol voľný deň a séria ti zostala. Dnes ju predĺž – ďalší voľný deň máš o týždeň.'
                : series > 0
                  ? 'Vyrieš dnes pár úloh a predĺž sériu.'
                  : 'Vyrieš dnes pár úloh a začni sériu.'}
        </Txt>
      </Card>

      <View style={{ flexDirection: 'row', gap: space.md }}>
        <SubjectTile subject="math" progress={progress} />
        <SubjectTile subject="sjl" progress={progress} />
      </View>

      {showReminderOffer(progress) && <ReminderOffer progress={progress} onDone={reload} />}

      {totalAnswered(progress) > 0 && recommendTopics(progress, 1).map((r) => (
        <View key="tip" style={{ gap: space.sm }}>
          <SectionTitle>Tip na dnes</SectionTitle>
          <RecommendationCard r={r} />
        </View>
      ))}

      {mistakes > 0 ? (
        <ListRow
          icon="mistakes"
          iconColor={sjl.main}
          title="Moje chyby"
          subtitle={due > 0 ? 'dnes na zopakovanie' : nextReview ? `ďalšie na zopakovanie ${whenText(nextReview)}` : undefined}
          detail={withCount(Math.min(due > 0 ? due : mistakes, 99), NOUNS.uloha)}
          onPress={() => router.push({ pathname: '/drill', params: { mode: 'mistakes' } })}
        />
      ) : (
        <ListRow icon="mistakes" iconColor={c.textFaint} title="Moje chyby" detail="zatiaľ žiadne" />
      )}

      <Txt variant="caption" muted style={{ textAlign: 'center', marginTop: space.sm }}>
        Neoficiálna cvičná aplikácia. Nie je spojená s NIVaM.
      </Txt>
    </Screen>
  );
}

/**
 * Today's goal as squares of a maths exercise book: each answered task ticks one off with a pen
 * stroke (new ticks are drawn when the screen comes back into view). At most 10 per row.
 */
function GoalBoxes({ done, goal }: { done: number; goal: number }) {
  const c = useColors();
  const [width, setWidth] = useState(0);
  const perRow = Math.min(goal, 10);
  const gap = 6;
  // Rounded down: squares that fill the row exactly could push the last one to a new row after the
  // layout snaps to pixels (10 squares showed as 9 + 1 on a narrow screen).
  const size = width ? Math.min(34, Math.floor((width - gap * (perRow - 1)) / perRow)) : 0;
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityLabel={`Dnešný cieľ: ${Math.min(done, goal)} z ${goal}`}
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap, paddingVertical: space.xs }}>
      {size > 0 &&
        Array.from({ length: goal }, (_, i) => (
          <View
            key={i}
            style={{
              width: size,
              height: size,
              borderRadius: 4,
              borderWidth: 1.5,
              borderColor: i < done ? c.text : c.borderStrong,
              backgroundColor: i < done ? c.surface : c.surfaceMuted,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            {i < done && <PenCheck color={c.text} size={size * 0.62} />}
          </View>
        ))}
    </View>
  );
}

/** "zajtra", "pozajtra" or "o 5 dní" for a day key in the future. */
function whenText(day: string): string {
  const days = daysBetween(new Date(), day);
  return days <= 1 ? 'zajtra' : days === 2 ? 'pozajtra' : `o ${withCount(days, NOUNS.den)}`;
}

function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return dayKey(d);
}

/** Offer reminders once, after the student has tried the app – never on the first launch. */
function showReminderOffer(progress: Progress): boolean {
  const { reminders, reminderPromptDismissed } = progress.profile;
  return remindersSupported && !reminders.enabled && !reminderPromptDismissed && totalAnswered(progress) >= 5;
}

function ReminderOffer({ progress, onDone }: { progress: Progress; onDone: () => void }) {
  const c = useColors();
  const p = useSubjectPalette('math');
  const hour = progress.profile.reminders.hour;
  return (
    <Card>
      <Row>
        <Icon name="bell" color={c.amber} size={20} />
        <Txt variant="bodyStrong">Pripomenúť ti učenie?</Txt>
      </Row>
      <Txt variant="small" muted>
        Raz denne o {formatHour(hour)}, a len keď v ten deň ešte nič nevyriešiš. Čas zmeníš v časti O aplikácii.
      </Txt>
      <Row style={{ gap: space.sm }}>
        <Button
          title="Teraz nie"
          kind="secondary"
          style={{ flex: 1 }}
          onPress={() => saveProfile({ reminderPromptDismissed: true }).then(onDone)}
        />
        <Button
          title="Zapnúť"
          fill={p.main}
          edge={p.edge}
          style={{ flex: 1 }}
          onPress={() =>
            enableReminders(hour).then((ok) => {
              if (!ok) return saveProfile({ reminderPromptDismissed: true }).then(onDone);
              onDone();
            })
          }
        />
      </Row>
    </Card>
  );
}

/** A subject as a school exercise book: coloured cover, darker spine, a white name label. */
function SubjectTile({ subject, progress }: { subject: Subject; progress: Progress }) {
  const c = useColors();
  const p = useSubjectPalette(subject);
  const practised = Object.keys(progress.topics).some((key) => key.startsWith(`${subject}/`));
  const content =
    subject === 'math' ? withCount(topicsWithContent('math').length, NOUNS.tema) : withCount(READING_TEXTS.length, NOUNS.ukazka);
  const title = subject === 'math' ? 'Matematika' : 'Slovenčina';
  return (
    <Chunky
      onPress={() => router.push({ pathname: '/subject/[id]', params: { id: subject } })}
      fill={p.main}
      edge={p.edge}
      accessibilityLabel={SUBJECT_TITLES[subject]}
      style={styles.tile}>
      <View style={[styles.spine, { backgroundColor: p.edge }]} />
      <View style={{ paddingTop: space.xs, paddingLeft: 2 }}>
        <Icon name={subject === 'math' ? 'math' : 'book'} color={c.onColor} size={24} />
      </View>
      <View style={[styles.label, { backgroundColor: c.surface, borderColor: p.edge }]}>
        <Txt variant="heading" style={{ fontSize: 17, lineHeight: 22 }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
          {title}
        </Txt>
        <View style={[styles.labelLine, { borderBottomColor: c.border }]}>
          <Txt variant="caption" muted numberOfLines={1}>
            {practised ? `pripravenosť ${readiness(progress, subject).percent}\u00a0%` : content}
          </Txt>
        </View>
      </View>
    </Chunky>
  );
}

function ListRow({
  icon,
  iconColor,
  title,
  subtitle,
  detail,
  onPress,
}: {
  icon: IconName;
  iconColor: string;
  title: string;
  subtitle?: string;
  detail: string;
  onPress?: () => void;
}) {
  const c = useColors();
  return (
    <Card onPress={onPress} accessibilityLabel={title} style={{ paddingVertical: space.md }}>
      <Row style={{ gap: space.md }}>
        <Icon name={icon} color={iconColor} size={20} />
        <View style={{ flex: 1 }}>
          <Txt variant="bodyStrong">{title}</Txt>
          {subtitle && (
            <Txt variant="caption" muted>
              {subtitle}
            </Txt>
          )}
        </View>
        <Txt variant="small" muted>
          {detail}
        </Txt>
        {onPress && <Icon name="chevron" color={c.textFaint} size={16} />}
      </Row>
    </Card>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, minHeight: 148, padding: space.sm + 2, paddingLeft: space.sm + 14, justifyContent: 'space-between', gap: space.md, borderRadius: radius.md, overflow: 'hidden' },
  spine: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 10, opacity: 0.7 },
  label: { borderRadius: 6, borderWidth: 1.5, paddingHorizontal: space.sm - 2, paddingTop: space.xs, paddingBottom: space.sm, gap: 2 },
  labelLine: { borderBottomWidth: 1, paddingBottom: 1 },
});
