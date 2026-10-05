# TestFlight – step by step

Everything below is prepared; it can start as soon as Apple confirms the Apple Developer Program membership (the "Welcome to the Apple Developer Program" e-mail).

## Configuration (done)

- Bundle identifier / Android package: `sk.stefanhudzik.prijimacky` – permanent after the first upload.
- iPhone only (`supportsTablet: false`), so App Store Connect asks for iPhone screenshots only.
- `usesNonExemptEncryption: false` – the app uses no own encryption (only the system's HTTPS), so App Store Connect does not ask about export compliance for every build.
- `eas.json`: profile `production` (App Store / TestFlight, build number raised automatically by EAS) and `preview-android` (an `.apk` file to send directly to Android phones, no store needed).
- The push-notification entitlement comes from `expo-notifications`; EAS enables the capability by itself. The app only uses local reminders and never sends push messages.

## Steps

1. **Link the project to Expo** (once, creates the project on expo.dev and writes its id into `app.json` – commit that change):

   ```bash
   npx eas-cli@latest init
   ```

2. **Build the iPhone app in the cloud** (about 15–25 minutes). EAS asks you to log in with your Apple Account – you type the password and the 2FA code yourself – and then creates the certificate, the provisioning profile and the app identifier:

   ```bash
   npm run build:ios
   ```

3. **Upload the build to App Store Connect.** On the first run EAS offers to create the app record (name, language Slovak, SKU, e.g. `prijimacky-t9`):

   ```bash
   npm run submit:ios
   ```

4. **TestFlight in App Store Connect** (appstoreconnect.apple.com → the app → TestFlight):
   - Internal testing: add yourself – no review, the build is available after processing (10–30 minutes).
   - External testing for the teachers: create a group (e.g. „Učiteľky“), fill in the test information below, add the build and submit it for Beta App Review (usually within 1–2 days). Then add the teachers' e-mails; they get an invitation, install the TestFlight app and then Prijímačky.
   - Every new build (`npm run build:ios` + `npm run submit:ios`) reaches the testers automatically; small updates of an already reviewed version usually skip the review.

## Texts for App Store Connect

**App name:** Prijímačky na strednú (if the name is taken: „Prijímačky na strednú – T9“) · **Subtitle:** Príprava na Testovanie 9
**Keywords:** testovanie 9,t9,prijímačky,monitor,matematika,slovenčina,sjl,stredná škola,príprava,test

The home-screen name is shorter – „Prijímačky“ (`name` in app.json), because iOS cuts longer names; the App Store and TestFlight show the full name set in App Store Connect.

Use „Testovanie 9“ only descriptively (subtitle, keywords, description) – never as the app name: it is the official name of NIVaM's test and the app must not look official.
**Primary language:** Slovak · **Category:** Education · **Price:** free

**Beta App Description (Popis):**

> Neoficiálna cvičná aplikácia na prípravu na Testovanie 9 a prijímacie skúšky na strednú školu z matematiky a slovenského jazyka a literatúry. Obsahuje cvičenia podľa tém s okamžitým vysvetlením, cvičné testy v rozsahu skutočného testu, prehľad vzorcov a teórie literatúry. Aplikácia nie je spojená s NIVaM.

**What to Test (Čo testovať):**

> Prejdite si cvičenia z oboch predmetov aj cvičný test. Pri každej úlohe môžete chybu nahlásiť tlačidlom „Nahlásiť chybu“. Zaujíma nás hlavne: sú zadania jednoznačné a bez chýb, sedia správne odpovede, zodpovedá náročnosť 9. ročníku?

**Feedback e-mail:** stefan.hud@gmail.com
**Sign-in required:** No

**Review notes for Apple (in English):**

> Unofficial practice app for the Slovak national test for 9th graders (Testovanie 9) in mathematics and Slovak language. All content is in Slovak and written for the app. No account, no backend: progress is stored only on the device. The optional daily reminder is a local notification. "Nahlásiť chybu" opens the system mail composer with a prefilled report.

## App Privacy (privacy "nutrition label")

Answer **Data Not Collected**: the app has no account, no analytics, no ads and no server; progress, the optional nickname and reminder settings stay on the device. An error report is an e-mail the user writes and sends from their own mail app.

**Age rating:** answer „None“ to every question → 4+.

## Privacy policy (needed for the App Store, recommended for TestFlight)

**URL:** https://prijimacky.stevoserver.work/ochrana-sukromia/ – the website in `website/`, hosted on the Unraid server (see `website/README.md`). The app links to it in „O aplikácii“. Text on the page (same content):

> **Ochrana súkromia – Prijímačky na strednú**
>
> Aplikácia Prijímačky na strednú nezbiera žiadne osobné údaje. Nevyžaduje registráciu ani prihlásenie, neobsahuje reklamy ani analytické nástroje a nekomunikuje so žiadnym serverom.
>
> Váš pokrok (vyriešené úlohy, úspešnosť, séria), nepovinná prezývka a nastavenie pripomienok sa ukladajú iba vo vašom zariadení. Ak aplikáciu vymažete, vymažú sa aj tieto údaje. Pripomienky sú miestne upozornenia, ktoré naplánuje samotné zariadenie.
>
> Ak nahlásite chybu v úlohe, aplikácia otvorí váš e-mailový program s pripraveným textom. Správu odosielate vy a obsahuje len to, čo v nej necháte.
>
> Kontakt: stefan.hud@gmail.com
