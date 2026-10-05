import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { READING_TEXTS, topicsWithContent } from '@/content';
import { NOUNS, withCount } from '@/content/forms';
import { SUBJECT_TITLES } from '@/content/topics';
import type { Subject } from '@/content/types';
import { recommendTopics } from '@/engine/recommend';
import { formatHour } from '@/notifications/plan';
import { remindersSupported } from '@/notifications/reminders';
import { answeredToday, dayKey, streakInfo, totalAnswered, type Progress } from '@/storage/progress-model';
import { saveProfile, useProgress } from '@/storage/progress';
import { Button, Card, Chunky, Pill, ProgressBar, Row, Screen, Txt } from '@/ui/components';
import { Icon, type IconName } from '@/ui/icon';
import { RecommendationCard } from '@/ui/recommendation-card';
import { enableReminders } from '@/ui/reminder-settings';
import { radius, space, useColors, useSubjectPalette, TAB_BAR_TOP } from '@/ui/theme';

const EXAM_DATE = new Date(2027, 2, 17); // 17. 3. 2027

function daysUntilExam(): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((EXAM_DATE.getTime() - today.getTime()) / 86_400_000);
}

export default function Home() {
  const c = useColors();
  const math = useSubjectPalette('math');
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

  return (
    <Screen contentContainerStyle={{ paddingTop: insets.top + space.lg + TAB_BAR_TOP, gap: space.lg }}>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt variant="small" muted>
            Príprava na Testovanie 9
          </Txt>
          <Txt variant="title">{name ? `Ahoj, ${name}!` : 'Ahoj!'}</Txt>
        </View>
        <Pill
          label={series ? withCount(series, NOUNS.den) : 'Začni sériu'}
          color={series ? c.amberText : c.textMuted}
          background={series ? c.amberSoft : c.surfaceMuted}
          icon={<Icon name="flame" size={16} color={series ? c.amber : c.textFaint} />}
        />
      </Row>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row>
            <Icon name={goalDone ? 'sparkles' : 'goal'} color={c.amber} size={20} />
            <Txt variant="bodyStrong">{goalDone ? 'Dnešný cieľ splnený' : 'Dnešný cieľ'}</Txt>
          </Row>
          <Txt variant="heading">
            {Math.min(today, goal)} / {goal}
          </Txt>
        </Row>
        <ProgressBar value={today / goal} color={c.amber} height={14} />
        {!goalDone && (
          <Txt variant="caption" muted>
            {today > 0
              ? 'Ešte kúsok – stačí pokračovať v ktorejkoľvek téme.'
              : freeDay === yesterdayKey()
                ? 'Včera bol voľný deň a séria ti zostala. Dnes ju predĺž – ďalší voľný deň máš o týždeň.'
                : series > 0
                  ? 'Vyrieš dnes pár úloh a predĺž sériu.'
                  : 'Vyrieš dnes pár úloh a začni sériu.'}
          </Txt>
        )}
      </Card>

      <View style={{ flexDirection: 'row', gap: space.md }}>
        <SubjectTile subject="math" progress={progress} />
        <SubjectTile subject="sjl" progress={progress} />
      </View>

      {showReminderOffer(progress) && <ReminderOffer progress={progress} onDone={reload} />}

      {totalAnswered(progress) > 0 && recommendTopics(progress, 1).map((r) => (
        <View key="tip" style={{ gap: space.sm }}>
          <Txt variant="bodyStrong">Tip na dnes</Txt>
          <RecommendationCard r={r} />
        </View>
      ))}

      {mistakes > 0 ? (
        <ListRow
          icon="mistakes"
          iconColor={sjl.main}
          title="Moje chyby"
          detail={withCount(Math.min(mistakes, 99), NOUNS.uloha)}
          onPress={() => router.push({ pathname: '/drill', params: { mode: 'mistakes' } })}
        />
      ) : (
        <ListRow icon="mistakes" iconColor={c.textFaint} title="Moje chyby" detail="zatiaľ žiadne" />
      )}

      {days > 0 && <ListRow icon="calendar" iconColor={math.main} title="Testovanie 9" subtitle="17. marca 2027" detail={`o ${withCount(days, NOUNS.den)}`} />}

      <Txt variant="caption" muted style={{ textAlign: 'center', marginTop: space.sm }}>
        Neoficiálna cvičná aplikácia. Nie je spojená s NIVaM.
      </Txt>
    </Screen>
  );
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

function SubjectTile({ subject, progress }: { subject: Subject; progress: Progress }) {
  const c = useColors();
  const p = useSubjectPalette(subject);
  const stats = Object.entries(progress.topics)
    .filter(([key]) => key.startsWith(`${subject}/`))
    .reduce((acc, [, s]) => ({ attempts: acc.attempts + s.attempts, correct: acc.correct + s.correct }), { attempts: 0, correct: 0 });
  const rate = stats.attempts ? Math.round((stats.correct / stats.attempts) * 100) : null;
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
      <View style={styles.tileIcon}>
        <Icon name={subject === 'math' ? 'math' : 'book'} color={c.onColor} size={26} />
      </View>
      <View style={{ gap: 2 }}>
        <Txt variant="heading" color={c.onColor}>
          {title}
        </Txt>
        <Txt variant="small" color={p.onMainMuted}>
          {rate === null ? content : `${rate} % · ${content}`}
        </Txt>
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
        <View style={[styles.rowIcon, { backgroundColor: c.surfaceMuted }]}>
          <Icon name={icon} color={iconColor} size={20} />
        </View>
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
  tile: { flex: 1, minHeight: 150, padding: space.lg, justifyContent: 'space-between', borderRadius: radius.xl },
  tileIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
