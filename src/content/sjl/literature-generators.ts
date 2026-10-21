/**
 * SJL generators for literature, sloh and fakt/názor. Like the language generators, they only
 * combine the hand-written lists in literature-lists.ts.
 */
import { joinList } from '../format';
import { variantsFor, type MathTemplate, type Variant } from '../math/template';
import {
  DEVICE_OVERLAP,
  DEVICES,
  FAKTY_NAZORY,
  FORM_REASONS,
  KIND_REASONS,
  LITERARY_KINDS,
  METHODS,
  PROSTRIEDKY,
  RHYMES,
  STROFY,
  STYLES,
  UKAZKY_DRUHOV,
  UKAZKY_POSTUPOV,
  UKAZKY_STYLOV,
  ZANRE,
  type Device,
  type DeviceExample,
  type LiteraryKind,
  type Method,
  type Style,
} from './literature-lists';

const keys = <K extends string>(record: Record<K, unknown>) => Object.keys(record) as K[];

// ── umelecké prostriedky ────────────────────────────────────────────────────

/** Devices that must not be wrong options for this example (they are in it too, or overlap). */
const notWrongFor = (e: DeviceExample): Device[] => [e.device, ...(e.also ?? []), ...(DEVICE_OVERLAP[e.device] ?? [])];

const explainDevice = (e: DeviceExample) => `${DEVICES[e.device].why} V ukážke: „${e.part}“.`;

const DEVICE_VARIANTS: Variant[] = [
  { id: 'urci', text: 'Ktorý umelecký prostriedok je v ukážke? {text}', types: ['mc'] },
  { id: 'ktora', text: 'V ktorej ukážke je {device}?', types: ['mc'] },
  { id: 'napis', text: 'Napíš názov umeleckého prostriedku, ktorý je v ukážke: {text}', types: ['open'] },
];

const DEVICE_TIP = 'Prirovnanie má slovo ako (sťa, akoby), metafora nie. Personifikácia dáva veciam a zvieratám ľudské vlastnosti alebo činnosti.';

export const umeleckeProstriedky: MathTemplate = {
  id: 'sjl-umelecke-prostriedky',
  title: 'Umelecké prostriedky',
  subject: 'sjl',
  topic: 'umelecke-prostriedky',
  params: `${PROSTRIEDKY.length} vlastných krátkych ukážok, pri každej ručne určený umelecký prostriedok a slová, ktoré ho tvoria`,
  constraints:
    'nesprávne možnosti nikdy nie sú prostriedky, ktoré sú v ukážke tiež (pole also) ani prekrývajúce sa prostriedky (metafora – personifikácia); otvorená úloha len pri ukážkach s jediným prostriedkom',
  mistakes: 'zámena prirovnania a metafory; zámena metafory a personifikácie; anafora a epifora',
  variants: DEVICE_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(DEVICE_VARIANTS, type));
    if (variant.id === 'ktora') {
      const e = rng.pick(PROSTRIEDKY);
      // Neither example may also contain the other's device.
      const others = PROSTRIEDKY.filter((o) => !notWrongFor(e).includes(o.device) && !notWrongFor(o).includes(e.device));
      return {
        prompt: variant.text.replace('{device}', DEVICES[e.device].label),
        correct: e.text,
        distractors: rng.shuffle(others).map((o) => o.text),
        explanation: explainDevice(e),
        commonMistake: DEVICE_TIP,
        difficulty: 2,
        item: e.text,
      };
    }
    if (variant.id === 'napis') {
      const e = rng.pick(PROSTRIEDKY.filter((x) => !x.also?.length));
      return {
        prompt: variant.text.replace('{text}', e.text),
        correct: DEVICES[e.device].label,
        distractors: [],
        explanation: explainDevice(e),
        commonMistake: DEVICE_TIP,
        difficulty: 2,
        answerKind: 'text',
        acceptedAnswers: DEVICES[e.device].also,
        item: e.text,
      };
    }
    const e = rng.pick(PROSTRIEDKY);
    return {
      prompt: variant.text.replace('{text}', e.text),
      correct: DEVICES[e.device].label,
      distractors: rng.shuffle(keys(DEVICES).filter((d) => !notWrongFor(e).includes(d))).map((d) => DEVICES[d].label),
      explanation: explainDevice(e),
      commonMistake: DEVICE_TIP,
      difficulty: 2,
      item: e.text,
    };
  },
};

// ── metrika: rým ────────────────────────────────────────────────────────────

const showStanza = (verses: string[]) => verses.join(' / ');
/** The last word of a verse, without punctuation. */
export const lastWord = (verse: string) => verse.replace(/[.,!?;:–]+$/, '').trim().split(' ').pop()!;

const rhymePairs = (s: (typeof STROFY)[number]) => {
  const groups = new Map<string, string[]>();
  s.verses.forEach((v, i) => groups.set(s.scheme[i], [...(groups.get(s.scheme[i]) ?? []), lastWord(v)]));
  return [...groups.values()].filter((g) => g.length > 1).map((g) => g.join(' – ')).join(', ');
};

const explainStanza = (s: (typeof STROFY)[number]) =>
  `Rýmujú sa: ${rhymePairs(s)}. Je to ${RHYMES[s.scheme].label} rým (${s.scheme}). ${RHYMES[s.scheme].why}`;

const RHYME_VARIANTS: Variant[] = [
  { id: 'rym', text: 'Aký rým je v strofe? {stanza}', types: ['mc'] },
  { id: 'ktora', text: 'V ktorej strofe je {rhyme} rým?', types: ['mc'] },
  { id: 'napis', text: 'Aký rým je v strofe? {stanza} Napíš jedno slovo.', types: ['open'] },
];

const RHYME_TIP = 'Označ si verše písmenami podľa toho, čím sa končia: rovnaké zakončenie = rovnaké písmeno (AABB, ABAB, ABBA, ABCB).';

export const metrika: MathTemplate = {
  id: 'sjl-metrika',
  title: 'Rým v strofe',
  subject: 'sjl',
  topic: 'metrika',
  params: `${STROFY.length} vlastných štvorveršových strof, po štyri s každým druhom rýmu`,
  constraints: 'druh rýmu je ručne určený a test overuje, že sa rýmujúce verše končia rovnakou samohláskou',
  mistakes: 'zámena striedavého a obkročného rýmu; pri prerývanom rýme hľadanie rýmu aj v 1. a 3. verši',
  variants: RHYME_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(RHYME_VARIANTS, type));
    if (variant.id === 'ktora') {
      const scheme = rng.pick(keys(RHYMES));
      const s = rng.pick(STROFY.filter((x) => x.scheme === scheme));
      const others = keys(RHYMES)
        .filter((k) => k !== scheme)
        .map((k) => rng.pick(STROFY.filter((x) => x.scheme === k)));
      return {
        prompt: variant.text.replace('{rhyme}', RHYMES[scheme].label),
        correct: showStanza(s.verses),
        distractors: rng.shuffle(others).map((o) => showStanza(o.verses)),
        explanation: explainStanza(s),
        commonMistake: RHYME_TIP,
        difficulty: 2,
        item: showStanza(s.verses),
      };
    }
    const s = rng.pick(STROFY);
    const prompt = variant.text.replace('{stanza}', showStanza(s.verses));
    if (variant.id === 'napis') {
      return {
        prompt,
        correct: RHYMES[s.scheme].label,
        distractors: [],
        explanation: explainStanza(s),
        commonMistake: RHYME_TIP,
        difficulty: 1,
        answerKind: 'text',
        acceptedAnswers: [`${RHYMES[s.scheme].label} rým`, s.scheme],
        item: showStanza(s.verses),
      };
    }
    return {
      prompt,
      correct: `${RHYMES[s.scheme].label} (${s.scheme})`,
      distractors: rng.shuffle(keys(RHYMES).filter((k) => k !== s.scheme)).map((k) => `${RHYMES[k].label} (${k})`),
      explanation: explainStanza(s),
      commonMistake: RHYME_TIP,
      difficulty: 1,
      item: showStanza(s.verses),
    };
  },
};

// ── literárne druhy ─────────────────────────────────────────────────────────

const ALL_KINDS = keys(LITERARY_KINDS);
const literary = UKAZKY_DRUHOV.filter((u): u is { text: string; kind: LiteraryKind } => u.kind !== 'vecny');

const explainKind = (kind: LiteraryKind) => `Patrí ${LITERARY_KINDS[kind].into}: ${LITERARY_KINDS[kind].features.join('; ')}.`;

const KIND_VARIANTS: Variant[] = [
  { id: 'ktora', text: 'Ktorá ukážka patrí {into}?', types: ['mc'] },
  { id: 'preco', text: 'Prečo patrí táto ukážka {into}? {text}', types: ['mc'] },
  { id: 'znak', text: 'Ktorý znak patrí {to}?', types: ['mc'] },
  { id: 'napis', text: 'Do ktorého literárneho druhu patrí ukážka? {text} Napíš jedno slovo.', types: ['open'] },
];

const KIND_TIP =
  'O literárnom druhu nerozhodujú verše ani rým: aj báseň môže rozprávať príbeh (epika) a aj rozprávanie môže mať veľa priamej reči. Lyrika vyjadruje pocity a nemá dej, epika rozpráva príbeh, dráma sa skladá z replík postáv a je určená na javisko.';

/** The kind's features, plus why this particular snippet's form must not mislead. */
const explainSnippet = (u: { kind: LiteraryKind; note?: string }) => `${explainKind(u.kind)}${u.note ? ` ${u.note}` : ''}`;

export const literarneDruhy: MathTemplate = {
  id: 'sjl-literarne-druhy',
  title: 'Literárne druhy: lyrika, epika, dráma',
  subject: 'sjl',
  topic: 'literarne-druhy',
  params: `${literary.length} vlastných krátkych ukážok lyriky, epiky a drámy, ${UKAZKY_DRUHOV.length - literary.length} vecné texty ako nesprávne možnosti a znaky každého druhu`,
  constraints: 'vecné texty sú len nesprávne možnosti, nikdy správna odpoveď',
  mistakes:
    'druh určený podľa formy: verše = lyrika, priama reč = dráma; nesprávne dôvody pri otázke „Prečo patrí…?“ opisujú formu (verše, rým, próza, rozhovor), nie druh',
  variants: KIND_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(KIND_VARIANTS, type));
    if (variant.id === 'znak') {
      const kind = rng.pick(ALL_KINDS);
      return {
        prompt: variant.text.replace('{to}', LITERARY_KINDS[kind].to),
        correct: rng.pick(LITERARY_KINDS[kind].features),
        distractors: rng.shuffle(ALL_KINDS.filter((k) => k !== kind).flatMap((k) => LITERARY_KINDS[k].features)),
        explanation: explainKind(kind),
        commonMistake: KIND_TIP,
        difficulty: 1,
      };
    }
    const u = rng.pick(literary);
    if (variant.id === 'ktora') {
      return {
        prompt: variant.text.replace('{into}', LITERARY_KINDS[u.kind].into),
        correct: u.text,
        distractors: rng.shuffle(UKAZKY_DRUHOV.filter((o) => o.kind !== u.kind)).map((o) => o.text),
        explanation: explainSnippet(u),
        commonMistake: KIND_TIP,
        difficulty: 2,
        item: u.text,
      };
    }
    if (variant.id === 'preco') {
      // The most tempting wrong reasons are true for this snippet (it is in verse, the characters talk)
      // but do not decide the kind – they come first.
      const inVerse = u.kind !== 'drama' && u.text.includes(' / '); // in drama, " / " separates the lines
      const talking = u.kind !== 'drama' && u.text.includes('„');
      const fits = (r: string) =>
        (r === 'Je napísaná vo veršoch.' && inVerse) ||
        (r === 'Je napísaná v próze, nie vo veršoch.' && !inVerse && u.kind !== 'drama') ||
        (r === 'Postavy v nej spolu hovoria.' && talking);
      const forms = FORM_REASONS.filter((r) => !r.not.includes(u.kind)).map((r) => r.text);
      const wrongForms = [...rng.shuffle(forms.filter(fits)), ...rng.shuffle(forms.filter((r) => !fits(r)))];
      const otherKinds = rng.shuffle(ALL_KINDS.filter((k) => k !== u.kind).map((k) => KIND_REASONS[k]));
      return {
        prompt: variant.text.replace('{into}', LITERARY_KINDS[u.kind].into).replace('{text}', u.text),
        correct: KIND_REASONS[u.kind],
        // Two form reasons (the typical mistake) and one reason of another kind.
        distractors: [...wrongForms.slice(0, 2), otherKinds[0], ...wrongForms.slice(2), ...otherKinds.slice(1)],
        explanation: explainSnippet(u),
        commonMistake: KIND_TIP,
        difficulty: 3,
        item: u.text,
      };
    }
    return {
      prompt: variant.text.replace('{text}', u.text),
      correct: LITERARY_KINDS[u.kind].label,
      distractors: [],
      explanation: explainSnippet(u),
      commonMistake: KIND_TIP,
      difficulty: 2,
      answerKind: 'text',
      item: u.text,
    };
  },
};

// ── literárne žánre ─────────────────────────────────────────────────────────

const GENRE_VARIANTS: Variant[] = [
  { id: 'nazov', text: 'Ako sa nazýva {description}?', types: ['mc'] },
  { id: 'patri', text: 'Ktorý žáner patrí {into}?', types: ['mc'] },
  { id: 'napis', text: 'Ako sa nazýva {description}? Napíš názov žánru.', types: ['open'] },
];

const explainGenre = (g: (typeof ZANRE)[number]) => `Je to ${g.name} – ${g.description}.`;

/** „Do lyriky patria óda, elégia… ; do epiky …; do drámy …“ – for „Ktorý žáner patrí do …?“. */
const GENRES_BY_KIND = `${ALL_KINDS.map((k, i) => {
  const names = joinList(ZANRE.filter((g) => g.kind === k).map((g) => g.name));
  return i === 0 ? `${LITERARY_KINDS[k].into[0].toUpperCase()}${LITERARY_KINDS[k].into.slice(1)} patria ${names}` : `${LITERARY_KINDS[k].into} ${names}`;
}).join('; ')}.`;

export const literarneZanre: MathTemplate = {
  id: 'sjl-literarne-zanre',
  title: 'Literárne žánre',
  subject: 'sjl',
  topic: 'literarne-zanre',
  params: `${ZANRE.length} žánrov s vlastným opisom, literárnym druhom a radou, s čím sa žáner najčastejšie zamieňa`,
  constraints: 'baladu sa aplikácia nepýta pri literárnom druhu (učebnice ju zaraďujú rôzne); pri názve žánru sú nesprávne možnosti najprv žánre toho istého druhu',
  mistakes: 'zámena rozprávky a povesti, povesti a legendy, bájky a rozprávky, ódy a elégie, poviedky a románu, komédie a tragédie',
  variants: GENRE_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(GENRE_VARIANTS, type));
    if (variant.id === 'patri') {
      const g = rng.pick(ZANRE.filter((x) => x.kind));
      return {
        prompt: variant.text.replace('{into}', LITERARY_KINDS[g.kind!].into),
        correct: g.name,
        distractors: rng.shuffle(ZANRE.filter((x) => x.kind && x.kind !== g.kind)).map((x) => x.name),
        explanation: `${explainGenre(g)} ${explainKind(g.kind!)}`,
        commonMistake: GENRES_BY_KIND,
        difficulty: 1,
        item: g.name,
      };
    }
    const g = rng.pick(ZANRE);
    const prompt = variant.text.replace('{description}', g.description);
    if (variant.id === 'napis') {
      return { prompt, correct: g.name, distractors: [], explanation: explainGenre(g), commonMistake: g.tip, difficulty: 1, answerKind: 'text', item: g.name };
    }
    const sameKind = ZANRE.filter((x) => x !== g && x.kind === g.kind);
    const rest = ZANRE.filter((x) => x !== g && x.kind !== g.kind);
    return {
      prompt,
      correct: g.name,
      distractors: [...rng.shuffle(sameKind), ...rng.shuffle(rest)].map((x) => x.name),
      explanation: explainGenre(g),
      commonMistake: g.tip,
      difficulty: 1,
      item: g.name,
    };
  },
};

// ── slohové postupy ─────────────────────────────────────────────────────────

const ALL_METHODS = keys(METHODS);

const METHOD_VARIANTS: Variant[] = [
  { id: 'ukazka', text: 'Ktorý slohový postup prevláda v ukážke? {text}', types: ['mc'] },
  { id: 'utvar', text: 'Ktorý slohový útvar patrí k {method} slohovému postupu?', types: ['mc'] },
  { id: 'napis', text: 'Ktorý slohový postup prevláda v ukážke? {text} Napíš jedno slovo.', types: ['open'] },
];

const METHOD_TIP = 'Informačný postup podáva fakty (čo, kde, kedy), rozprávací rozpráva dej, opisný opisuje vlastnosti, výkladový vysvetľuje príčiny, úvahový premýšľa a hodnotí.';

export const slohovePostupy: MathTemplate = {
  id: 'sjl-slohove-postupy',
  title: 'Slohové postupy a útvary',
  subject: 'sjl',
  topic: 'slohove-postupy',
  params: `${UKAZKY_POSTUPOV.length} vlastných krátkych ukážok, po štyri ku každému slohovému postupu, a slohové útvary každého postupu`,
  constraints: 'pri útvare sú nesprávne možnosti útvary iných postupov',
  mistakes: 'zámena výkladového a úvahového postupu; správa (informačný) zamenená s rozprávaním',
  variants: METHOD_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(METHOD_VARIANTS, type));
    if (variant.id === 'utvar') {
      const method = rng.pick(ALL_METHODS);
      const form = rng.pick(METHODS[method].forms);
      return {
        prompt: variant.text.replace('{method}', METHODS[method].to),
        correct: form,
        distractors: rng.shuffle(ALL_METHODS.filter((m) => m !== method).flatMap((m) => METHODS[m].forms)),
        explanation: `Útvar „${form}“ patrí k ${METHODS[method].to} slohovému postupu. ${METHODS[method].why}`,
        commonMistake: METHOD_TIP,
        difficulty: 1,
      };
    }
    const u = rng.pick(UKAZKY_POSTUPOV);
    const m = METHODS[u.method];
    const base = {
      prompt: variant.text.replace('{text}', u.text),
      explanation: `V ukážke prevláda ${m.label} slohový postup. ${m.why}`,
      commonMistake: METHOD_TIP,
      difficulty: 2 as const,
      item: u.text,
    };
    if (variant.id === 'napis') {
      return { ...base, correct: m.label, distractors: [], answerKind: 'text', acceptedAnswers: [`${m.label} slohový postup`, `${m.label} postup`] };
    }
    return { ...base, correct: m.label, distractors: rng.shuffle(ALL_METHODS.filter((x) => x !== u.method)).map((x: Method) => METHODS[x].label) };
  },
};

// ── jazykové štýly ──────────────────────────────────────────────────────────

const ALL_STYLES = keys(STYLES);

const STYLE_VARIANTS: Variant[] = [
  { id: 'ukazka', text: 'Do ktorého jazykového štýlu patrí ukážka? {text}', types: ['mc'] },
  { id: 'utvar', text: 'Ktorý slohový útvar patrí do {style} štýlu?', types: ['mc'] },
  { id: 'napis', text: 'Do ktorého jazykového štýlu patrí ukážka? {text} Napíš jedno slovo.', types: ['open'] },
];

const STYLE_TIP = 'Pýtaj sa, kde by si text našiel: v rozhovore (hovorový), v učebnici (náučný), v novinách (publicistický), na úrade (administratívny), v knihe príbehov či básní (umelecký), v prejave pred ľuďmi (rečnícky).';

export const jazykoveStyly: MathTemplate = {
  id: 'sjl-jazykove-styly',
  title: 'Jazykové štýly',
  subject: 'sjl',
  topic: 'jazykove-styly',
  params: `${UKAZKY_STYLOV.length} vlastných krátkych ukážok, po dve ku každému štýlu, a slohové útvary štýlov`,
  constraints: 'pri útvare sú nesprávne možnosti útvary iných štýlov; hovorový štýl sa pri útvaroch nepýta',
  mistakes: 'zámena publicistického a náučného štýlu; rečnícky prejav zamenený s hovorovým štýlom',
  variants: STYLE_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(STYLE_VARIANTS, type));
    if (variant.id === 'utvar') {
      const style = rng.pick(ALL_STYLES.filter((s) => STYLES[s].forms.length));
      const form = rng.pick(STYLES[style].forms);
      return {
        prompt: variant.text.replace('{style}', STYLES[style].of),
        correct: form,
        distractors: rng.shuffle(ALL_STYLES.filter((s) => s !== style).flatMap((s) => STYLES[s].forms)),
        explanation: `Útvar „${form}“ patrí do ${STYLES[style].of} štýlu. ${STYLES[style].why}`,
        commonMistake: STYLE_TIP,
        difficulty: 1,
      };
    }
    const u = rng.pick(UKAZKY_STYLOV);
    const st = STYLES[u.style];
    const base = {
      prompt: variant.text.replace('{text}', u.text),
      explanation: `Ukážka patrí do ${st.of} štýlu. ${st.why}`,
      commonMistake: STYLE_TIP,
      difficulty: 2 as const,
      item: u.text,
    };
    if (variant.id === 'napis') {
      return { ...base, correct: st.label, distractors: [], answerKind: 'text', acceptedAnswers: [`${st.label} štýl`, ...(st.also ?? [])] };
    }
    return { ...base, correct: st.label, distractors: rng.shuffle(ALL_STYLES.filter((x) => x !== u.style)).map((x: Style) => STYLES[x].label) };
  },
};

// ── fakt a názor ────────────────────────────────────────────────────────────

const FACT_WHY = {
  fakt: 'Je to fakt – dá sa overiť (v encyklopédii, na mape, meraním, v cestovnom poriadku).',
  nazor: 'Je to názor – osobné hodnotenie, s ktorým iný človek nemusí súhlasiť. Prezradia ho slová ako myslím si, podľa mňa, najlepší, krásny, nudný.',
};

const explainFact = (f: (typeof FAKTY_NAZORY)[number]) => `${FACT_WHY[f.kind]}${f.note ? ` ${f.note}` : ''}`;

const FACT_VARIANTS: Variant[] = [
  { id: 'nazor', text: 'Ktoré tvrdenie je názor?', types: ['mc'] },
  { id: 'fakt', text: 'Ktoré tvrdenie je fakt?', types: ['mc'] },
  { id: 'napis', text: 'Napíš jedným slovom (fakt / názor), čo vyjadruje tvrdenie: {text}', types: ['open'] },
];

export const faktNazor: MathTemplate = {
  id: 'sjl-fakt-nazor',
  title: 'Fakt a názor',
  subject: 'sjl',
  topic: 'fakt-nazor',
  params: `${FAKTY_NAZORY.length} vlastných tvrdení označených ako fakt alebo názor (aj fakty so slovom najvyšší a názory, ktoré vyzerajú ako fakt)`,
  constraints: 'fakty sú overiteľné; tvrdenia o miestnych veciach (cestovný poriadok, počet žiakov) sú overiteľné, aj keď sú vymyslené',
  mistakes: 'fakt s 3. stupňom prídavného mena (najvyšší vrch) považovaný za názor; názor podaný ako oznamovacia veta považovaný za fakt',
  variants: FACT_VARIANTS,
  generate(rng, type) {
    const variant = rng.pick(variantsFor(FACT_VARIANTS, type));
    if (variant.id === 'napis') {
      const f = rng.pick(FAKTY_NAZORY);
      return {
        prompt: variant.text.replace('{text}', f.text),
        correct: f.kind === 'fakt' ? 'fakt' : 'názor',
        distractors: [],
        explanation: explainFact(f),
        commonMistake: 'Fakt sa dá overiť, názor nie. Slovo najvyšší ešte neznamená názor – výšku možno zmerať.',
        difficulty: f.kind === 'fakt' && /naj/i.test(f.text) ? 2 : 1,
        answerKind: 'text',
        item: f.text,
      };
    }
    const wanted = variant.id === 'nazor' ? 'nazor' : 'fakt';
    const f = rng.pick(FAKTY_NAZORY.filter((x) => x.kind === wanted));
    return {
      prompt: variant.text,
      correct: f.text,
      distractors: rng.shuffle(FAKTY_NAZORY.filter((x) => x.kind !== wanted)).map((x) => x.text),
      explanation: explainFact(f),
      commonMistake: 'Fakt sa dá overiť, názor nie. Slovo najvyšší ešte neznamená názor – výšku možno zmerať.',
      difficulty: 1,
      item: f.text,
    };
  },
};

export const LITERATURE_GENERATORS: MathTemplate[] = [
  slohovePostupy,
  jazykoveStyly,
  literarneDruhy,
  literarneZanre,
  metrika,
  umeleckeProstriedky,
  faktNazor,
];

