# Deviatak (Test9) – obsahový plán: matematika

_4. 10. 2026 · @stiu_

## Úvod

Tento plán určuje, aké vlastné úlohy z matematiky pripravíme pre aplikáciu na prípravu na prijímačky a Testovanie 9. Všetky úlohy sú pôvodné: vychádzajú z tém a formátu testu, nie z konkrétnych úloh NIVaM.

Pravidlá autorstva:

- Úlohy píšeme podľa tematickej mapy nižšie, nikdy podľa konkrétnej úlohy z minulého testu – ani so zmenenými číslami či menami.
- Minulé testy NIVaM používame len na pochopenie štýlu a náročnosti. V aplikácii na ne iba odkazujeme na web NIVaM.
- Aplikácia jasne uvádza, že nejde o oficiálne testy NIVaM, a nepoužíva ich logo.

Ako s dokumentom pracovať: recenzentky prejdú sekciu Ukážkové úlohy, opravujú priamo v texte alebo pridajú komentár. Kontrolný zoznam na konci hovorí, čo overiť pri každej úlohe.

## Formát testu

Test má 30 úloh na 90 minút: 15 otvorených s krátkou číselnou odpoveďou a 15 uzavretých so štyrmi možnosťami. Simulátor v aplikácii musí mať rovnakú štruktúru, časomieru a vlastný prehľad vzorcov. Zdroj: Špecifikácia testu z matematiky T9 2027.

| Parameter | Hodnota |
|---|---|
| Čas | 90 minút |
| Počet úloh | 30 |
| Typy úloh | 15 otvorených (krátka číselná odpoveď), 15 uzavretých (jedna správna zo 4) |
| Kontext | čisto matematický aj z reálneho života |
| Bodovanie | 1 bod za správnu odpoveď, 0 za nesprávnu alebo žiadnu |
| Pomôcky | písacie a rysovacie potreby, pomocný papier, prehľad vzorcov priložený k testu, kalkulačka, ktorá nevie upravovať výrazy ani riešiť rovnice |
| Nie je v teste | objem a povrch valca, kužeľa, gule a ihlana; podobnosť trojuholníkov; funkcie |
| Termín 2027 | 17. 3. 2027 (náhradný termín 31. marca 2027) |

## Tematická mapa

Špecifikácia testuje päť oblastí učiva; nižšie sú rozpísané na 26 podtém podľa ŠVP pre 2. stupeň ZŠ. Väčšinu podtém (21 z 26) zvládne generátor; ručne treba písať logiku, súmernosť, úlohy z praxe a texty slovných úloh.

| Oblasť | Podtéma | Spôsob tvorby |
|---|---|---|
| Čísla a počtové výkony | Prirodzené a celé čísla, poradie operácií | Generátor |
| Čísla a počtové výkony | Deliteľnosť: násobok, deliteľ, NSD, NSN, prvočísla | Generátor |
| Čísla a počtové výkony | Desatinné čísla, zaokrúhľovanie | Generátor |
| Čísla a počtové výkony | Zlomky a zmiešané čísla | Generátor |
| Čísla a počtové výkony | Mocniny a odmocniny | Generátor |
| Čísla a počtové výkony | Percentá: zľava, zdraženie, úrok | Generátor |
| Čísla a počtové výkony | Pomer, mierka mapy | Generátor |
| Čísla a počtové výkony | Výrazy s premennou, úpravy mnohočlenov | Generátor |
| Čísla a počtové výkony | Lineárne rovnice, vyjadrenie neznámej zo vzorca | Generátor |
| Čísla a počtové výkony | Slovné úlohy riešené rovnicou | Ručne napísaný text + generované čísla |
| Vzťahy, tabuľky, diagramy | Priama a nepriama úmernosť | Generátor |
| Vzťahy, tabuľky, diagramy | Čítanie údajov z tabuliek a diagramov | Generátor + vykreslený graf |
| Vzťahy, tabuľky, diagramy | Pravouhlá súradnicová sústava | Generátor |
| Vzťahy, tabuľky, diagramy | Závislosti z praxe: tarify, cestovné poriadky | Ručne |
| Geometria a meranie | Jednotky dĺžky, obsahu, objemu, hmotnosti, času | Generátor |
| Geometria a meranie | Uhly: vedľajšie, vrcholové, súčet uhlov v trojuholníku | Generátor + obrázok |
| Geometria a meranie | Trojuholníky a štvoruholníky: obvod a obsah | Generátor + obrázok |
| Geometria a meranie | Pytagorova veta | Generátor |
| Geometria a meranie | Kruh a kružnica: obvod a obsah | Generátor |
| Geometria a meranie | Kocka, kváder, hranol, siete a stavby z kociek: povrch, objem, priestorová predstavivosť | Generátor + obrázok siete a plánu stavby |
| Geometria a meranie | Osová a stredová súmernosť | Generátor + obrázok v štvorcovej sieti |
| Kombinatorika, pravdepodobnosť, štatistika | Vypisovanie možností, súčinové pravidlo | Generátor |
| Kombinatorika, pravdepodobnosť, štatistika | Pravdepodobnosť jednoduchých javov | Generátor |
| Kombinatorika, pravdepodobnosť, štatistika | Aritmetický priemer, modus, medián | Generátor |
| Logika, dôvodenie, dôkazy | Pravdivosť a negácia výrokov (všetci, aspoň, najviac) | Ručne |
| Logika, dôvodenie, dôkazy | Hľadanie chyby v postupe a logické úlohy | Ručne |

Otvorená otázka: špecifikácia neuvádza, koľko úloh pripadá na jednotlivé oblasti. Rozdelenie pre simulátor odvodíme z analýz testových úloh, ktoré NIVaM zverejňuje pri každom ročníku.

## Šablóny pre generátor

Generátor tvorí úlohy zo šablón: náhodné čísla v bezpečných rozsahoch, správnu odpoveď vždy počíta kód a nesprávne možnosti vznikajú z typických chýb žiakov. Každá šablóna dostane 3–5 ručne napísaných situácií (obchod, výlet, škola), ktoré skontrolujú recenzentky.

| Šablóna | Parametre | Odpoveď a obmedzenia | Typické chyby (nesprávne možnosti) |
|---|---|---|---|
| Zľava a zdraženie | cena 20–300 €, zľava 10–50 % (po 5), zdraženie 5–20 % | cena · (1 − zľava) · (1 + zdraženie); len ceny, kde vyjdú najviac 2 desatinné miesta | percentá sa odčítajú (−25 % + 10 % = −15 %); zabudnuté zdraženie |
| Rozdelenie v pomere | a, b od 1 do 9, nesúdeliteľné; suma = k · (a + b), k od 2 do 50 | podiely vždy celé čísla | vymenené podiely; suma / a |
| Nepriama úmernosť | 2–12 robotníkov, 2–20 dní | nový počet dní musí vyjsť celé číslo | počítané ako priama úmernosť |
| Lineárna rovnica | riešenie celé číslo od −10 do 10; koeficienty sa dopočítajú od riešenia | jediné riešenie x | chyba v znamienku; nevynásobená zátvorka |
| Pytagorova veta | trojice 3-4-5, 5-12-13, 8-15-17, 7-24-25 násobené k (0,2 až 10) | chýbajúca strana | sčítané štvorce namiesto odčítaných; a + b |
| Kváder a litre | rozmery 10–100 cm po 5 | objem v cm³ / 1 000 = litre | posun desatinnej čiarky o jedno miesto |
| Priemer s chýbajúcou hodnotou | 3–6 hodnôt, priemer s 1 desatinným miestom | hľadaná hodnota musí byť platná (napr. známka 1–5) | priemer dvoch priemerov |
| Pravdepodobnosť – vrecko | 2–4 farby, 1–12 guličiek z každej | zlomok v základnom tvare | pomer k zvyšku namiesto k celku |
| Súčinové pravidlo | 3–5 cifier, s opakovaním alebo bez, podmienka (párne, deliteľné 5) | kód overí výsledok aj vypísaním všetkých čísel | ignorovaná podmienka |
| Spoločný odchod (NSN) | intervaly 4–30 minút | NSN dvoch intervalov | súčin intervalov; NSD |

## Ukážkové úlohy na kontrolu

Osem vlastných úloh zo všetkých piatich oblastí, 4 otvorené a 4 uzavreté. Pri každej je riešenie, správna odpoveď a typická chyba, z ktorej vznikajú nesprávne možnosti.

**Úloha 1** · otvorená · Čísla – percentá

Bunda stála 84 €. V septembri ju zlacnili o 25 %. V októbri jej novú cenu zvýšili o 10 %. Koľko eur stála bunda v októbri?

Riešenie: 84 · 0,75 = 63 €; 63 · 1,10 = 69,30 €. Odpoveď: 69,30 €. Typická chyba: 84 · 0,85 = 71,40 € (percentá sa len odčítajú).

**Úloha 2** · uzavretá · Čísla – rovnice

Ktoré číslo je riešením rovnice 3 · (x − 4) = x + 6?

A) −3 · B) 5 · C) 9 · D) 18

Riešenie: 3x − 12 = x + 6, teda 2x = 18 a x = 9. Odpoveď: C. Nesprávne možnosti: −3 (chyba v znamienku), 5 (nevynásobená zátvorka), 18 (zabudnuté delenie dvomi).

**Úloha 3** · otvorená · Geometria – Pytagorova veta

Rebrík s dĺžkou 5 m je opretý o zvislú stenu. Jeho spodný koniec je od steny vzdialený 1,4 m. V akej výške sa horný koniec rebríka dotýka steny? Výsledok uveď v metroch.

Riešenie: 5² − 1,4² = 25 − 1,96 = 23,04; √23,04 = 4,8. Odpoveď: 4,8 m. Typická chyba: sčítanie štvorcov, √26,96 ≈ 5,19 m.

**Úloha 4** · uzavretá · Kombinatorika

Z cifier 1, 3, 5 a 8 tvoríme trojciferné čísla, v ktorých sa žiadna cifra neopakuje. Koľko z týchto čísel je párnych?

A) 6 · B) 12 · C) 18 · D) 24

Riešenie: párne číslo musí končiť cifrou 8; na prvé dve miesta zostávajú cifry 1, 3, 5, teda 3 · 2 = 6. Odpoveď: A. Typická chyba: 24 (všetky trojciferné čísla bez podmienky).

**Úloha 5** · otvorená · Štatistika – priemer

Tomáš mal zo štyroch písomiek z matematiky priemer presne 2,5. Po piatej písomke sa mu priemer zlepšil na 2,2. Akú známku dostal z piatej písomky?

Riešenie: súčet prvých štyroch známok je 4 · 2,5 = 10, súčet piatich je 5 · 2,2 = 11, teda piata známka je 11 − 10 = 1. Odpoveď: 1. Typická chyba: priemer dvoch priemerov, (2,5 + x) : 2 = 2,2, teda x = 1,9.

**Úloha 6** · uzavretá · Logika – negácia

Ktoré tvrdenie je negáciou výroku „Všetci žiaci v triede majú mobil.“?

A) Žiadny žiak v triede nemá mobil. · B) Aspoň jeden žiak v triede nemá mobil. · C) Všetci žiaci v triede nemajú mobil. · D) Aspoň jeden žiak v triede má mobil.

Odpoveď: B. Typická chyba: A alebo C (opak namiesto negácie).

**Úloha 7** · otvorená · Vzťahy – nepriama úmernosť

Šiestim maliarom by vymaľovanie školy trvalo 10 dní. Koľko dní by to trvalo štyrom maliarom, ak pracujú rovnakým tempom?

Riešenie: 6 · 10 = 60 maliarodní; 60 : 4 = 15. Odpoveď: 15 dní. Typická chyba: priama úmernosť, 10 · 4 : 6 ≈ 6,7 dňa.

**Úloha 8** · uzavretá · Geometria – kváder, jednotky

Akvárium má tvar kvádra. Jeho dno má rozmery 60 cm a 30 cm. Voda v ňom siaha do výšky 25 cm. Koľko litrov vody je v akváriu?

A) 4,5 l · B) 45 l · C) 450 l · D) 4 500 l

Riešenie: 60 · 30 · 25 = 45 000 cm³ = 45 l. Odpoveď: B. Nesprávne možnosti: posun desatinnej čiarky pri premene jednotiek.

## Kontrolný zoznam pre recenzentky

Každú úlohu pred zaradením do aplikácie overte v týchto bodoch; chyby a pripomienky píšte do komentárov.

1. Výsledok sedí – úlohu si vypočítajte sami, nezávisle od uvedeného riešenia.
2. Zadanie je jednoznačné a má práve jedno správne riešenie.
3. Pri uzavretých úlohách je správna práve jedna možnosť a nesprávne možnosti sú vierohodné.
4. Pravopis, interpunkcia a spisovné výrazy sú bez chýb.
5. Úloha zodpovedá učivu 5. – 9. ročníka a nepatrí medzi vylúčené témy (valec, kužeľ, guľa, ihlan, podobnosť, funkcie).
6. Čísla a situácia sú realistické (ceny, rozmery, časy).
7. Úloha sa nepodobá na konkrétnu úlohu z testov NIVaM.
8. Náročnosť (ľahká, stredná, ťažká) je zapísaná v komentári.
