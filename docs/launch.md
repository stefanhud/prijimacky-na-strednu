# Launch day – Deviatak – Test9 1.0

Prepared 2026-10-21, while Apple reviews iOS 1.0.0 (5) and Google reviews the production-access application. Do the steps for each store when it is approved; the two can go public on different days.

## Status (2026-11-08)

- **App Store: live since 2026-10-24.** „Ohodnotiť aplikáciu“ is on for iPhone (`PUBLIC_IN_STORE.ios`, published over the air). The website shows the App Store badge and „Android: čoskoro“ in place of the Google Play badge – run `./website/deploy.sh` on the home network.
- **App Store 1.0.1 (live 2026-10-27):** Slovak instead of English as the app's language. The subtitle „Príprava na Testovanie 9“ was live already – it shows when the store is in Slovak; in English Apple shows the category instead. Details in `docs/testflight.md` → „Version 1.0.1“.
- **Google Play: live since 2026-11-08** (production access granted the same day after the second application of 2026-11-07; the first was declined on 2026-10-23 with „needs more testing“). The production release is build 1.0.0 (7). „Ohodnotiť v Google Play“ is on (`PUBLIC_IN_STORE.android`, published over the air the same day), and the website shows both store badges again – run `./website/deploy.sh` on the home network.

## Store links

- App Store: https://apps.apple.com/app/id6819262826
- Google Play: https://play.google.com/store/apps/details?id=sk.stefanhudzik.prijimacky
- Website: https://test9.stevoserver.work

## Checklist

1. **App Store:** when Apple approves – App Store Connect → the app → 1.0 → **Release this version** (with „Manually release“ it waits for this). The page is live within a few hours.
2. **Google Play:** when production access is approved – Test and release → Production (*Produkcia*) → Create new release → **Add from library** → the newest closed-test build (1.0.0 (7) or later) → release notes (below) → rollout to 100 % → Send for review. The first production release is reviewed again, usually within a day or two.
3. **Check each store page** in a browser where you are not signed in as a tester – only then is it public for everyone.
4. **In the app:** tell Claude which store is public. It sets `PUBLIC_IN_STORE.ios` / `.android` to true in `src/ui/store-review.ts` and publishes it with `npm run update` – O aplikácii then shows „Ohodnotiť aplikáciu“ on that platform.
5. **Website:** the App Store badge is on the page (the `launch` branch is merged). When Android is public, replace the two `<span class="soon">Android: čoskoro</span>` in `website/site/index.html` with the Google Play badge link (it is in the `launch` branch commit 00adcd1), change „verzia pre Android bude čoskoro“ back to „Zadarmo pre iPhone aj Android“, and run `./website/deploy.sh` on the home network.
6. **Announce** with the drafts below and the video `store/promo/deviatak-promo-stores-1080x1920.mp4` (ends on „Zadarmo v App Store a Google Play“; add music in the social app).
7. **The first weeks:** error reports arrive by e-mail („Nahlásiť chybu“) – fixes go out over the air within hours. Watch the reviews in both stores and crashes in Play Console → Android vitals (iOS crashes: Xcode → Organizer → Crashes).

## Closed test until 7 November

### Message for the testers

> Ahojte, ďakujem, že testujete Deviatak – Test9! Pre iPhone je aplikácia odteraz v App Store. Google Play ju zatiaľ nepustil von – chce, aby sme ešte dva týždne testovali a aby testeri aplikáciu naozaj používali. Mám preto prosbu:
>
> 1. Nechajte si aplikáciu nainštalovanú a neodhlasujte sa z testovania – aspoň do 7. novembra.
> 2. Otvorte ju trikrát-štyrikrát do týždňa a vyriešte pár úloh. Stačí päť minút, pokojne aj spolu s deťmi.
> 3. Vyskúšajte aj cvičný test, Moje chyby a prehľad vzorcov.
> 4. Ak vám niečo nefunguje alebo sa vám niečo nepáči, napíšte mi to cez Google Play: na stránke Deviatak v Obchode Play je časť pre testerov, kde môžete poslať spätnú väzbu. Chybu v úlohe môžete nahlásiť aj tlačidlom „Nahlásiť chybu“ pod úlohou.
> 5. V najbližších dňoch príde nová verzia – keď vám ju Obchod Play ponúkne, aktualizujte si ju.
>
> Ďakujem!
> [meno]

### New closed-test build 1.0.0 (7)

The same version 1.0.0 with a new build number, so over-the-air updates keep reaching both the App Store app and the Android testers. It carries everything published over the air since build 6 – and it is the release Google sees in the closed test.

1. The cloud build: `npm run build:android` (build page link in the output; about 15 minutes).
2. Play Console → Test and release → Closed testing → testeri → **Create new release** → upload the `.aab` from the build page → release notes (below) → **Next** → **Save and publish** (*Uložiť a zverejniť*). The testers get the update from Google Play.

Release notes (Slovak, under 500 characters):

> Nové úlohy z matematiky: siete kocky, stavby z kociek, hranoly a povrch zložených telies; viackrokové úlohy z praxe ako v skutočnom teste (percentá, zlomky, grafy, logika, číselná os). Slovenčina: úlohy na tvary slov vo vete a presnejšia náročnosť. Úlohy rovnakého druhu už nejdú po sebe, „Skús podobnú“ po chybe, nové texty pripomienok a opravy, ktoré ste nahlásili.

## Release notes for Google Play (production)

> Prvé verejné vydanie. Cvičenia a cvičné testy z matematiky a slovenčiny na Testovanie 9, vysvetlenie pri každej úlohe, prehľad vzorcov a teórie. Bez reklám a bez registrácie.

---

## Announcement drafts

Fill in the [brackets]. The texts never call the app official and always say it is unofficial. Many Facebook groups allow such posts only with the admins' consent – ask them first.

### 1. E-mail for 9th-grade teachers (math and Slovak)

**Predmet:** Bezplatná aplikácia na precvičovanie k Testovaniu 9 (matematika a SJL)

> Dobrý deň,
>
> posielam Vám tip na bezplatnú aplikáciu Deviatak – Test9, ktorú vyvíjam vo voľnom čase. Pomáha deviatakom pripraviť sa na Testovanie 9 (17. 3. 2027) a na prijímačky z matematiky a zo slovenského jazyka a literatúry.
>
> Čo v nej žiaci nájdu:
> • cvičenia podľa tém – z matematiky 26 tém, úlohy sa vytvárajú stále nové a výsledok vždy vypočíta program,
> • zo slovenčiny pravopis, gramatiku, sloh, literatúru a čítanie s porozumením na 53 ukážkach (aj Dobšinský, Hviezdoslav, Kukučín či Timrava),
> • pri každej úlohe vysvetlenie riešenia a najčastejšiu chybu,
> • cvičné testy s 30 úlohami a časomierou v rozsahu skutočného testu,
> • prehľad vzorcov a teórie literatúry a jazyka.
>
> Aplikácia je zadarmo, bez reklám a bez registrácie; pokrok sa ukladá len v telefóne žiaka. Je neoficiálna – nie je spojená s NIVaM a neobsahuje úlohy z jeho testov, všetky úlohy sú pôvodné. Pripravujem ich s pomocou umelej inteligencie a postupne ich kontrolujú učiteľky. Pod každou úlohou je tlačidlo „Nahlásiť chybu“ a opravy sa k žiakom dostanú do niekoľkých hodín.
>
> Ak sa Vám bude zdať užitočná, veľmi pomôže, keď ju odporučíte svojim deviatakom alebo ich rodičom. A ak nájdete chybu alebo máte nápad, napíšte mi – každú pripomienku si prečítam.
>
> iPhone: https://apps.apple.com/app/id6819262826
> Android: https://play.google.com/store/apps/details?id=sk.stefanhudzik.prijimacky
> Viac o aplikácii: https://test9.stevoserver.work
>
> S pozdravom
> [meno]
> [e-mail]

(Writing to several teachers at once: „vám“, „ste“ in lower case; use Bcc so the addresses stay private.)

### 2. Short message teachers can forward to their class (EduPage)

> Na precvičovanie k Testovaniu 9 si môžete stiahnuť bezplatnú aplikáciu Deviatak – Test9 pre iPhone aj Android: úlohy z matematiky a slovenčiny s vysvetlením, cvičné testy s časomierou a prehľad vzorcov. Je neoficiálna, bez reklám a bez registrácie. https://test9.stevoserver.work

### 3. Post for parents' groups (Facebook, school groups)

> Rodičia deviatakov – ak sa vaše dieťa pripravuje na Testovanie 9 (17. 3. 2027), možno mu pomôže bezplatná aplikácia Deviatak – Test9 pre iPhone aj Android, ktorú vyvíjam vo voľnom čase.
>
> Stačí pár úloh denne: z matematiky aj zo slovenčiny, pri každej úlohe vysvetlenie riešenia, cvičné testy s časomierou v rozsahu skutočného testu a prehľad vzorcov. Úlohy, ktoré dieťaťu nevyšli, sa mu po pár dňoch vrátia na zopakovanie.
>
> Bez reklám, bez registrácie, pokrok zostáva len v telefóne. Aplikácia je neoficiálna – nie je spojená s NIVaM. Ak v nej nájdete chybu, pod každou úlohou je tlačidlo „Nahlásiť chybu“.
>
> 👉 https://test9.stevoserver.work

### 4. Instagram / TikTok (with the video)

> Testovanie 9 už 17. marca? 📚 Deviatak – Test9: úlohy z matiky a slovenčiny s vysvetlením, cvičné testy s časomierou, hviezdy a séria. Zadarmo, bez reklám a bez registrácie. Neoficiálna appka – nie je spojená s NIVaM. Link v profile 👆
>
> #testovanie9 #deviataci #prijimacky #matika #slovencina #ucenie

(Put https://test9.stevoserver.work in the profile – links in TikTok and Instagram captions aren't clickable.)

### 5. Thank-you to the testers

> Ahojte, ďakujem, že ste testovali Deviatak – Test9! Aplikácia je odteraz verejne v App Store aj v Google Play. Nemusíte nič meniť, aktualizácie vám prídu ako doteraz. Ak sa vám páči, pomôže hodnotenie v obchode – a ak poznáte deviataka, pošlite mu ju ďalej. 🙏
