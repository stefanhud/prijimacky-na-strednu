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
  {
    // Vecný (publicistický) text. The school and the people are made up, so there are no real facts to verify.
    id: 'strecha',
    title: 'Na streche rastú paradajky',
    source: { kind: 'own' },
    body: [
      'Ešte vlani bola strecha telocvične jednej prešovskej základnej školy len prázdnou sivou plochou, kam chodil iba údržbár. Dnes na nej stojí dvanásť vyvýšených záhonov, sud na dažďovú vodu a malý skleník. Nápad vznikol na hodine biológie. „Učili sme sa, odkiaľ sa berie jedlo, a zistili sme, že väčšina z nás nikdy nevidela rásť mrkvu,“ hovorí deviatačka Natália.',
      'Žiaci najprv museli presvedčiť vedenie školy. Spolu s učiteľkou pripravili projekt, v ktorom vypočítali, koľko bude záhrada stáť a kto sa o ňu bude starať. Peniaze napokon získali z grantu mesta a z jarmoku, na ktorom predávali vlastné koláče. Statik potvrdil, že strecha unesie aj ťažké vrecia so zeminou.',
      'Prvá úroda prekvapila všetkých. Okrem paradajok a reďkoviek vypestovali aj bylinky, ktoré teraz používa školská jedáleň. „Bazalka z našej strechy je najlepšia v meste,“ smeje sa kuchárka pani Hrušková.',
      'Cez leto sa o záhony starajú žiaci podľa rozpisu, každý týždeň iná dvojica. Najväčšou výzvou je podľa nich polievanie počas horúčav. Na budúci rok preto chcú zaviesť kvapkovú závlahu. Riaditeľ školy tvrdí, že projekt naučil deti viac než ktorákoľvek učebnica.',
    ],
    taskIds: ['sjl-strecha-1', 'sjl-strecha-2', 'sjl-strecha-3', 'sjl-strecha-4', 'sjl-strecha-5', 'sjl-strecha-6', 'sjl-strecha-7'],
  },
  {
    // Own poem (lyrika): striedavý rým ABAB, anafora, personifikácia, epiteton, básnická otázka.
    id: 'koniec-leta',
    title: 'Koniec leta',
    source: { kind: 'own' },
    body: [
      'Ešte včera leto spievalo,\nspievali vtáci, šumel les,\nslnko sa nám do okien smialo –\nkam sa to všetko stratilo dnes?',
      'Už jeseň klope na okná,\nuž hmla sa vlečie nad strechami,\nuž voda v potoku je studená\na lavičky sú v parku samy.',
      'Nesmúť – aj jeseň vie byť krásna,\nkeď javor zlatým plameňom horí,\nkeď každá noc je hviezdna, jasná\na vietor šepká o mori.',
    ],
    taskIds: ['sjl-leto-1', 'sjl-leto-2', 'sjl-leto-3', 'sjl-leto-4', 'sjl-leto-5', 'sjl-leto-6', 'sjl-leto-7'],
  },
];
