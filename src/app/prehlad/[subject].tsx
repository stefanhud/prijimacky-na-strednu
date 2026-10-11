import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { MATH_REFERENCE } from '@/content/reference/math';
import { SJL_REFERENCE } from '@/content/reference/sjl';
import type { RefItem, RefSection } from '@/content/reference/types';
import type { Subject } from '@/content/types';
import { Button, Row, Screen, Txt } from '@/ui/components';
import { tap } from '@/ui/haptics';
import { Icon, type IconName } from '@/ui/icon';
import { radius, roundedFont, space, useColors, useSubjectPalette, type SubjectPalette } from '@/ui/theme';

const SECTION_ICONS: Record<string, IconName> = {
  percenta: 'percent',
  cisla: 'calculator',
  statistika: 'dice',
  geometria: 'shapes',
  telesa: 'cube',
  jednotky: 'ruler',
  druhy: 'books',
  stavba: 'structure',
  vers: 'music',
  prostriedky: 'quote',
  sloh: 'pencil',
  jazyk: 'textformat',
  slova: 'spellcheck',
};

/** Lower case without diacritics, so "zlava" finds "Zľava". */
const fold = (s: string) =>
  s
    .toLocaleLowerCase('sk')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/**
 * Reference sheet: math formulas (also available during the math mock test) or SJL terms.
 * Every item has a short explanation and an example.
 */
export default function Reference() {
  const { subject: param } = useLocalSearchParams<{ subject: string }>();
  const subject: Subject = param === 'sjl' ? 'sjl' : 'math';
  const sections = subject === 'math' ? MATH_REFERENCE : SJL_REFERENCE;
  const c = useColors();
  const p = useSubjectPalette(subject);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Set<string>>(() => new Set([sections[0].id]));

  const filtered = useMemo(() => {
    const terms = fold(query).split(/\s+/).filter(Boolean);
    if (!terms.length) return sections;
    // Every search word must match the start of some word (so "rym" finds "rým", not "viacerými").
    const matches = (text: string) => {
      const words = fold(text).split(/[^a-z0-9]+/);
      return terms.every((t) => words.some((w) => w.startsWith(t)));
    };
    return sections
      .map((s) => ({
        ...s,
        items: s.items.filter((i) => matches(`${s.title} ${i.title} ${i.text} ${i.formula ?? ''} ${i.example}`)),
      }))
      .filter((s) => s.items.length > 0);
  }, [query, sections]);

  const searching = query.trim().length > 0;
  const toggle = (id: string) => {
    tap();
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <Screen contentContainerStyle={{ gap: space.md }}>
      <Stack.Screen options={{ title: subject === 'math' ? 'Prehľad vzorcov' : 'Teória literatúry a jazyka' }} />
      <Txt variant="small" muted>
        {subject === 'math'
          ? 'Vlastný prehľad vzorcov tejto aplikácie s vysvetlením a príkladom. V skutočnom teste dostaneš prehľad vzorcov od NIVaM.'
          : 'Pojmy, ktoré sa objavujú v teste zo slovenčiny – s vysvetlením a príkladom. Príklady sú väčšinou z ukážok v tejto aplikácii.'}
      </Txt>

      <View style={[styles.search, { backgroundColor: c.surface, borderColor: c.border }]}>
        <Icon name="search" color={c.textFaint} size={18} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={subject === 'math' ? 'Hľadaj, napr. obsah, percentá' : 'Hľadaj, napr. metafora, rým'}
          placeholderTextColor={c.textFaint}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          accessibilityLabel="Hľadať"
          style={[styles.searchInput, { color: c.text }]}
        />
        {searching && (
          <Pressable onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Vymazať hľadanie" hitSlop={8}>
            <Icon name="close" color={c.textFaint} size={16} />
          </Pressable>
        )}
      </View>

      {filtered.length === 0 && (
        <Txt muted style={{ textAlign: 'center', marginTop: space.lg }}>
          Nič sme nenašli. Skús iné slovo.
        </Txt>
      )}

      {filtered.map((section) => (
        <SectionCard
          key={section.id}
          section={section}
          open={searching || open.has(section.id)}
          onToggle={() => toggle(section.id)}
          subject={subject}
          palette={p}
        />
      ))}

      <Button title="Zavrieť" kind="secondary" onPress={() => router.back()} style={{ marginTop: space.sm }} />
    </Screen>
  );
}

function SectionCard({
  section,
  open,
  onToggle,
  subject,
  palette: p,
}: {
  section: RefSection;
  open: boolean;
  onToggle: () => void;
  subject: Subject;
  palette: SubjectPalette;
}) {
  const c = useColors();
  return (
    <View style={[styles.section, { backgroundColor: c.surface, borderColor: c.border }]}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [styles.sectionHeader, pressed && { opacity: 0.7 }]}>
        <View style={[styles.sectionIcon, { backgroundColor: p.soft }]}>
          <Icon name={SECTION_ICONS[section.id] ?? 'book'} color={p.main} size={20} />
        </View>
        <Txt variant="bodyStrong" style={{ flex: 1 }}>
          {section.title}
        </Txt>
        <Txt variant="caption" muted>
          {section.items.length}
        </Txt>
        <Icon name="chevronDown" color={c.textFaint} size={16} style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }} />
      </Pressable>
      {open && (
        <View style={{ gap: space.md, paddingHorizontal: space.md, paddingBottom: space.md }}>
          {section.items.map((item) => (
            <ItemCard key={item.id} item={item} subject={subject} palette={p} />
          ))}
        </View>
      )}
    </View>
  );
}

function ItemCard({ item, subject, palette: p }: { item: RefItem; subject: Subject; palette: SubjectPalette }) {
  const c = useColors();
  return (
    <View style={[styles.item, { borderColor: c.border, backgroundColor: c.background }]}>
      <Txt variant="bodyStrong">{item.title}</Txt>
      {item.formula && (
        <View style={[styles.formula, { backgroundColor: p.soft }]}>
          {item.formula.split('\n').map((line) => (
            <Text key={line} style={[styles.formulaText, { color: p.softText }]}>
              {line}
            </Text>
          ))}
        </View>
      )}
      <Txt variant="small">{item.text}</Txt>
      <View style={[styles.example, { backgroundColor: c.surfaceMuted }]}>
        <Row style={{ gap: 6 }}>
          <Icon name="lightbulb" color={c.amber} size={14} />
          <Txt variant="caption" style={{ fontWeight: '700', color: c.amberText }}>
            Príklad
          </Txt>
        </Row>
        <Highlighted text={item.example} serif={subject === 'sjl'} accent={p.main} />
        {item.source && (
          <Txt variant="caption" muted>
            — {item.source}
          </Txt>
        )}
      </View>
    </View>
  );
}

/** Renders **highlighted** parts in bold with the subject colour. */
function Highlighted({ text, serif, accent }: { text: string; serif: boolean; accent: string }) {
  const c = useColors();
  const parts = text.split(/\*\*([\s\S]+?)\*\*/);
  return (
    <Text style={[serif ? styles.exampleSerif : styles.exampleSans, { color: c.text }]}>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <Text key={i} style={{ fontWeight: '800', color: accent }}>
            {part}
          </Text>
        ) : (
          part
        ),
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: space.sm, borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: space.md },
  searchInput: { flex: 1, fontSize: 16, paddingVertical: space.sm + 2 },
  section: { borderWidth: 1.5, borderBottomWidth: 3, borderRadius: radius.lg, overflow: 'hidden' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md },
  sectionIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  item: { borderWidth: 1.5, borderRadius: radius.md, padding: space.md, gap: space.sm },
  formula: { borderRadius: radius.sm, paddingHorizontal: space.md, paddingVertical: space.sm, gap: 2 },
  formulaText: { fontSize: 18, lineHeight: 26, fontWeight: '800', fontFamily: roundedFont },
  example: { borderRadius: radius.sm, padding: space.md, gap: 6 },
  exampleSans: { fontSize: 15, lineHeight: 22, fontFamily: roundedFont, fontWeight: '600' },
  exampleSerif: { fontSize: 16, lineHeight: 24, fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }) },
});
