# Launch day – Deviatak – Test9 1.0

Prepared 2026-10-21, while Apple reviews iOS 1.0.0 (5) and Google reviews the production-access application. Do the steps for each store when it is approved; the two can go public on different days.

## Store links

- App Store: https://apps.apple.com/app/id6819262826
- Google Play: https://play.google.com/store/apps/details?id=sk.stefanhudzik.prijimacky
- Website: https://test9.stevoserver.work

## Checklist

1. **App Store:** when Apple approves – App Store Connect → the app → 1.0 → **Release this version** (with „Manually release“ it waits for this). The page is live within a few hours.
2. **Google Play:** when production access is approved – Test and release → Production (*Produkcia*) → Create new release → **Add from library** → 1.0.0 (6) → release notes (below) → rollout to 100 % → Send for review. The first production release is reviewed again, usually within a day or two.
3. **Check each store page** in a browser where you are not signed in as a tester – only then is it public for everyone.
4. **In the app:** tell Claude which store is public. It sets `PUBLIC_IN_STORE.ios` / `.android` to true in `src/ui/store-review.ts` and publishes it with `npm run update` – O aplikácii then shows „Ohodnotiť aplikáciu“ on that platform.
5. **Website:** merge the `launch` branch (store badges instead of „Čoskoro v App Store“) and run `./website/deploy.sh` on the home network.
6. **Announce** with the drafts below and the video `store/promo/deviatak-promo-stores-1080x1920.mp4` (ends on „Zadarmo v App Store a Google Play“; add music in the social app).
7. **The first weeks:** error reports arrive by e-mail („Nahlásiť chybu“) – fixes go out over the air within hours. Watch the reviews in both stores and crashes in Play Console → Android vitals (iOS crashes: Xcode → Organizer → Crashes).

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
