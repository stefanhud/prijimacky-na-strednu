import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { SUBJECT_TITLES } from '@/content/topics';
import { reasonText, type Recommendation } from '@/engine/recommend';

import { Card, Row, Txt } from './components';
import { Icon } from './icon';
import { space, useColors, useSubjectPalette } from './theme';

/** A suggested topic ("Precvič si ďalej"): subject, topic, why – tap to start a drill. */
export function RecommendationCard({ r }: { r: Recommendation }) {
  const c = useColors();
  const p = useSubjectPalette(r.subject);
  return (
    <Card onPress={() => router.push({ pathname: '/drill', params: { subject: r.subject, topic: r.topic.id } })} accessibilityLabel={`${r.topic.title}. ${reasonText(r)}`}>
      <Row style={{ gap: space.md }}>
        <View style={[styles.bubble, { backgroundColor: p.soft }]}>
          <Icon name={r.subject === 'math' ? 'math' : 'book'} color={p.main} size={20} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt variant="caption" style={{ color: p.main, fontWeight: '700' }}>
            {SUBJECT_TITLES[r.subject]}
          </Txt>
          <Txt variant="bodyStrong">{r.topic.title}</Txt>
          <Txt variant="caption" muted>
            {reasonText(r)}
          </Txt>
        </View>
        <Icon name="chevron" color={c.textFaint} size={16} />
      </Row>
    </Card>
  );
}

const styles = StyleSheet.create({
  bubble: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
