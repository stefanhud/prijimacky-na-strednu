import type { ReadingText } from '../types';

const ids = (prefix: string) => Array.from({ length: 7 }, (_, i) => `sjl-${prefix}-${i + 1}`);

/**
 * Fifth set (from 2026-11-15): own texts as long as the texts of the real test (250–300 words –
 * our older own texts have about 150). Modern prose and articles with a chart; each has the task
 * set of the real test's blocks: three or four tasks about the text and three or four language
 * tasks with words from the text. The survey numbers are made up; the facts about sleep are
 * checked in two sources (factSources).
 */
export const TEXTS_5: ReadingText[] = [
  {
    // Own modern prose in the ich-form, with direct speech, two similes and an idiom.
    id: 'mikrofon',
    title: 'Zapnutý mikrofón',
    genre: 'umelecky',
    source: { kind: 'own' },
    body: [
      'Školský rozhlas vysielame s Vikou každý piatok cez veľkú prestávku. Prihlásil som sa doň vlani, keď hľadali niekoho, kto sa vyzná v technike. Naše štúdio je bývalý sklad máp: stôl, dva mikrofóny a zosilňovač, ktorý pamätá ešte našich rodičov. Vika číta oznamy, ja hlásim výsledky zápasov, púšťam hudbu a strážim červené svetielko. Kým svieti, počuje nás celá škola.',
      'V ten piatok sme končili pozvánkou na recitačnú súťaž. Vika dočítala, ja som stlmil hudbu a stlačil vypínač. Aspoň som si to myslel.',
      '„Hotovo,“ vydýchol som a vystrel sa na stoličke. „Vieš, čo je na tej súťaži najhoršie? Že sa na ňu chystám už tri roky a zakaždým si to v poslednej chvíli rozmyslím.“',
      '„Ty? Veď do mikrofónu hovoríš bez problémov,“ zasmiala sa Vika.',
      '„To je iné. Tu ma nikto nevidí. Ale postaviť sa pred plnú triedu a recitovať? Pri tej predstave mám nohy ako z rôsolu.“',
      'Vika chcela niečo odpovedať, no zrazu zbledla, zakryla si ústa dlaňou a ukázala prstom na zosilňovač. Červené svetielko svietilo ako výstražné svetlo na železničnom priecestí.',
      'Srdce mi spadlo do nohavíc. Skočil som k vypínaču, no bolo neskoro. Na chodbe už bolo počuť smiech, odkiaľsi dokonca potlesk, a o chvíľu niekto zaklopal na dvere. Čakal som posmešky. Vo dverách však stála pani učiteľka Bartošová, ktorá súťaž organizuje.',
      '„Šimon,“ povedala vážne, hoci jej mykalo kútikmi úst, „po takom verejnom vyhlásení už nemáš na výber. Zapisujem ťa.“',
      'V pondelok viselo na nástenke pri zborovni osemnásť mien. To moje bolo posledné a niekto k nemu fixkou dokreslil malý mikrofón. Vika dodnes tvrdí, že ona to nebola. Odvtedy pred koncom vysielania kontrolujem svetielko dvakrát. Báseň som si však vybral ešte v ten večer.',
    ],
    taskIds: ids('mikrofon'),
  },
  {
    // Own school-magazine article with a chart of a made-up survey (like the first text of the real test).
    id: 'spanok',
    title: 'Ráno ako bez batérie',
    genre: 'vecny',
    source: { kind: 'own' },
    factSources: [
      'https://www.sleepfoundation.org/teens-and-sleep',
      'https://kidshealth.org/en/teens/how-much-sleep.html (odporúčaná dĺžka spánku aj https://www.cdc.gov/sleep/about/index.html)',
    ],
    body: [
      'Prvá hodina sa ešte ani nezačala a polovica triedy už zíva. Sme leniví, alebo jednoducho nevyspatí? Redakcia školského časopisu sa na to opýtala 150 ôsmakov a deviatakov. Dotazník vyplnili anonymne počas triednickej hodiny. Koľko hodín spia v noci pred vyučovaním, ukazuje graf.',
      'Odborníci odporúčajú, aby dospievajúci spali osem až desať hodín denne. Toľko si však doprajú len niektorí z nás. Najčastejšia odpoveď v našom prieskume bola „asi sedem hodín“ a dvanásť žiakov spí dokonca päť hodín alebo menej.',
      'Nie je to len našou vinou. V puberte sa vnútorné hodiny človeka posúvajú: hormón melatonín, ktorý telu oznamuje, že je čas spať, sa začína tvoriť neskôr večer. Zaspať o desiatej je preto pre mnohých tínedžerov naozaj ťažké. Ráno by naopak spali dlhšie, lenže budík o tom nevie. Škola sa však začína o ôsmej bez ohľadu na to, kedy sme zaspali.',
      'Situáciu zhoršujú obrazovky. Ich svetlo môže tvorbu melatonínu brzdiť, takže kto si v posteli pozerá videá, zaspáva ešte ťažšie. Mnohí z nás pritom priznali, že s mobilom v ruke aj zaspávajú. „Kto sa učí do polnoci a spí päť hodín, pracuje sám proti sebe. Nevyspatý mozog sa horšie sústredí a horšie si pamätá,“ hovorí učiteľka biológie Iveta Kráľová.',
      'Čo s tým? Odložiť mobil aspoň hodinu pred spaním, chodiť spať a vstávať každý deň približne v rovnakom čase a večer nepiť kolu ani energetické nápoje. Platí to aj cez víkend – vyspávanie do obeda režim len rozhádže. Podľa nás by pomohlo aj to, keby sa vyučovanie začínalo o deviatej. Čo na to povie vedenie školy, zistíme v budúcom čísle.',
      'Nela Ondrejková, 9. B',
    ],
    chart: {
      title: 'Koľko hodín spíš v noci pred vyučovaním? (počet žiakov)',
      bars: [
        { label: '5 hodín a menej', value: 12 },
        { label: 'asi 6 hodín', value: 45 },
        { label: 'asi 7 hodín', value: 54 },
        { label: 'asi 8 hodín', value: 30 },
        { label: '9 hodín a viac', value: 9 },
      ],
    },
    taskIds: ids('spanok'),
  },
];
