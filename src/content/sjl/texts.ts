import type { ReadingText } from '../types';

/**
 * Reading texts. Only own texts or public-domain Slovak originals (author died 1955 or earlier).
 * The SJL mock test unlocks once there are at least 3 texts.
 */
export const READING_TEXTS: ReadingText[] = [
  {
    id: 'rano-pod-tatrami',
    title: 'Ráno pod Tatrami',
    source: { kind: 'own' },
    body: [
      'Keď Ema vystúpila z vlaku, mesto ešte spalo. Nad strechami sa dvíhali Tatry a ich vrcholy sa červenali v prvom slnku ako žeravé uhlíky. Ema si pritiahla batoh a pozrela na hodinky. Autobus do Starého Smokovca odchádzal až o štyridsať minút.',
      '„To ešte stihnem kávu,“ povedala si nahlas, hoci ju nikto nepočul.',
      'Kaviareň oproti stanici však bola zatvorená. Na dverách visel lístok: Otvárame o 7.00. Bolo 6.25. Ema si sadla na lavičku a vytiahla mapu. Chodník z Hrebienka viedol popri vodopádoch až k chate. Cesta mala trvať tri hodiny, no starý otec vždy tvrdil, že kto sa v horách ponáhľa, ten nič neuvidí.',
      'Vietor priniesol vôňu ihličia. Ema zavrela oči a prvýkrát po dlhých týždňoch sa usmiala.',
    ],
    taskIds: ['sjl-rano-1', 'sjl-rano-2', 'sjl-rano-3', 'sjl-rano-4', 'sjl-rano-5', 'sjl-rano-6', 'sjl-rano-7'],
  },
];
