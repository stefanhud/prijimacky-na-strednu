import Constants from 'expo-constants';
import * as MailComposer from 'expo-mail-composer';
import { Linking, Platform, Share } from 'react-native';

import type { Task } from '@/content/types';

/**
 * Where reports go (empty = the student fills in the address in the mail app).
 * For now the developer's personal address; replace it with a project address before a public release.
 */
export const FEEDBACK_EMAIL = 'stefan.hud@gmail.com';

function reportText(task: Task, answer: string): { subject: string; body: string } {
  const version = Constants.expoConfig?.version ?? '';
  const lines = [
    `Kód úlohy: ${task.id}`,
    '',
    `Zadanie: ${task.prompt}`,
    ...(task.type === 'mc' ? [`Možnosti: ${task.options.join(' | ')}`] : []),
    `Moja odpoveď: ${answer.trim() || '(bez odpovede)'}`,
    `Správna odpoveď podľa aplikácie: ${task.correct}`,
    '',
    'Čo je podľa teba zle? Napíš to sem:',
    '',
    '',
    `— Prijímačky na strednú ${version} (${Platform.OS})`,
  ];
  return { subject: `Chyba v úlohe ${task.id}`, body: lines.join('\n') };
}

/** Opens a pre-filled e-mail; without a mail account, the share sheet (Messages, WhatsApp…). */
export async function reportTask(task: Task, answer: string): Promise<void> {
  const { subject, body } = reportText(task, answer);
  const recipients = FEEDBACK_EMAIL ? [FEEDBACK_EMAIL] : [];
  if (Platform.OS === 'web') {
    const to = encodeURIComponent(FEEDBACK_EMAIL);
    await Linking.openURL(`mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
    return;
  }
  if (await MailComposer.isAvailableAsync()) {
    await MailComposer.composeAsync({ recipients, subject, body });
    return;
  }
  await Share.share({ title: subject, message: `${subject}\n\n${body}` });
}
