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

## Before a build: the lock file must suit npm 10

EAS Build installs with `npm ci` on Node 22 / **npm 10.9.8**; locally it is npm 11, which writes optional peer dependencies differently. After changing dependencies, check the lock file the way the build server does – otherwise the build fails in „Install dependencies“ (2026-10-12: `npx expo install --fix` left out `react-native-worklets`):

    npx --yes npm@10.9.8 ci --dry-run

## Updates without a new build (EAS Update)

Content and JavaScript changes (new tasks, text fixes, screens) do not need a new build:

```bash
npm run update
```

This publishes the current code to the `production` channel, which TestFlight builds and the Android APK both read. The app checks on every launch and whenever it returns to the foreground (at most every 30 minutes), downloads quietly and switches to the new version on the next launch – never in the middle of a test. „O aplikácii“ and the error e-mails then show e.g. „0.1.0 · aktualizácia 1a2b3c4d“.

An update only reaches builds with the same `runtimeVersion`. Until 1.0.0 it followed `version` (policy `appVersion`); since 1.0.1 it is the fixed string `"1.0.0"` in `app.json`, so builds 1.0.0 and 1.0.1 share every update. After a **native** change – a new package with native code, `npx expo install` of an Expo module, changes to `app.json` (icon, name, plugins, permissions) or an Expo SDK upgrade – raise `version` **and** set `runtimeVersion` to the same new value, then make new builds (`npm run build:ios -- --auto-submit`, `npm run build:android`). Otherwise an update with incompatible JS could reach an old binary. A `version` bump without native changes (a new App Store version only for the store page, like 1.0.1) keeps `runtimeVersion`. Exception: a new icon or splash (images and colours only) or Info.plist strings (like the Slovak localization in 1.0.1) change nothing the JS relies on – make new builds to show them, but keep `runtimeVersion`, so old builds keep getting updates.

TestFlight build 1 and the first APK were made before expo-updates was added and never receive updates; build 2 and later (still version 0.1.0, so no new Beta App Review) do. Version 1.0.0 (2026-10-12: the rename, tips and the rating dialog are native changes) is a new runtime: updates published from then on reach only 1.0 builds – testers on 0.1.0 builds keep the last 0.1.0 update until they install 1.0. In App Store Connect the version on the version page must be **1.0.0** too (a new app starts with „1.0“ – change it, or the build won't attach).

## Version 1.0.1: Slovak as the app's language (2026-10-26, live 2026-10-27)

The subtitle turned out to be live all along: a store page in Slovak (`apps.apple.com/sk/app/id6819262826?l=sk`, or a phone set to Slovak) shows „Príprava na Testovanie 9“; in English (the web's default, or a phone set to English) Apple shows the category (Education) in its place, because the app has no English metadata localization. (Checked 2026-11-06, after the 1.0.1 build was made for it.) Like the name, the subtitle (and the keywords) can only be changed with a new app version, and a new version needs a new build. The page also said **Languages: English**: the 1.0 binary declared no localization, so iOS took Expo's default (English) – also for the system parts inside the app (the Copy / Paste menu, permission dialogs). Since 1.0.1 (7) `app.json` declares Slovak: `ios.infoPlist` `CFBundleDevelopmentRegion` `sk` and `CFBundleLocalizations` `["sk"]`, and `locales.sk` (`assets/locales/sk.json`) adds `sk.lproj/InfoPlist.strings` with the home-screen name – the App Store lists languages from the `.lproj` folders. Build 1.0.1 (6) was made before this; choose (7). Neither change touches native code and keeps `runtimeVersion` `"1.0.0"`, so over-the-air updates keep reaching the 1.0.0 builds (App Store users who haven't updated, the Android closed test) as well as 1.0.1. „O aplikácii“ shows the installed build's version (`Application.nativeApplicationVersion`), not the one in the update.

1. **Build and upload** (about 15–25 minutes, then 10–30 minutes of processing in App Store Connect):

   ```bash
   npm run build:ios -- --auto-submit
   ```

   Check build (7) in TestFlight before submitting: long-press the answer field of an open task – the menu should say „Vložiť“, not „Paste“.

2. **New version:** App Store Connect → the app → next to „iOS App“ the **+** → version **1.0.1**.
3. **Subtitle:** App Information (*Informácie o aplikácii*) → Slovak → **Subtitle: Príprava na Testovanie 9** → Save. Now that a version is being prepared, the field can be edited.
4. **The 1.0.1 version page:** check the **Keywords** (the list above; never other apps' names – guideline 2.3.7; words already in the name or subtitle needn't be repeated), fill in **What's New** (*Čo je nové*, below), under **Build** choose 1.0.1 (7), and the release option (automatic is fine). Screenshots, description and in-app purchases carry over from 1.0.
5. **Add for Review → Submit.** A review usually takes a day or two.

What's New (Slovak):

> Nové úlohy z matematiky na priestorovú predstavivosť: siete kocky, stavby z kociek, hranoly a povrch zložených telies. Úlohy rovnakého druhu už v cvičení nejdú hneď po sebe a náročnosť úloh zo slovenčiny je presnejšia. V časti O aplikácii vidíš, z ktorého dňa je obsah. Drobné opravy.

Android needs nothing now: the closed test stays on 1.0.0 (7), and the next Android build is 1.0.1 by itself (`version` in `app.json`).

## Screenshots (needed for the App Store release, not for TestFlight)

Apple's „Screenshot specifications“ (checked 2026-10-11) require only one iPhone size: **iPhone with Dynamic Island (medium display)** – 1206 × 2622 or 1179 × 2556 (iPhone 15 Pro … 18 Pro). Other iPhone sizes are optional; App Store Connect scales the uploaded set for them. PNG or JPEG, RGB without transparency, 1–10 per size.

- `store/screenshots/app-store-1206x2622/` – 10 images, the **required** size. Upload them in App Store Connect → the app → the version page → iPhone screenshots, under the 6.3″ (Dynamic Island, medium) display, in the file order.
- `store/screenshots/app-store-1320x2868/` – the same 10 for the optional large display (Pro Max, 6.9″), if you want sharp images there too.

How they are made: a demo profile („Ema“, 6-day streak, some stars and badges, 5 tasks in Moje chyby) is written into the app's storage in Expo Go on the iPhone 18 Pro simulator (its screenshots are exactly 1206 × 2622), the status bar is set with `xcrun simctl status_bar <device> override --time 9:41 …`, Expo Go's floating tools button is turned off in its menu, and each screen is captured with `xcrun simctl io <device> screenshot`. A particular task is opened with the development-only link `exp://127.0.0.1:8082/--/drill?subject=math&task=<id>,…` (the first id is shown first; ten ids make the drill look like a normal one, „1/10“; published builds ignore `task`). `scripts/make-screenshots.js` then adds the background and caption.

## Texts for App Store Connect

**App name:** Deviatak – Test9 (since 2026-10-12; before: Prijímačky na strednú – change it on the version page of the next version) · **Subtitle:** Príprava na Testovanie 9
**Keywords:** testovanie 9,t9,prijímačky,monitor,matematika,slovenčina,sjl,stredná škola,príprava,test

The home-screen name is shorter – „Deviatak“ (`name` in app.json), because iOS cuts longer names; the App Store and TestFlight show the full name set in App Store Connect.

Use „Testovanie 9“ only descriptively (subtitle, keywords, description) – never as the app name: it is the official name of NIVaM's test and the app must not look official.
**Primary language:** Slovak · **Category:** Education · **Price:** free
**Description (Popis):** the same text as the Play full description (`docs/google-play.md` → Store listing). Since 1.0 it mentions the optional tips – „neobsahuje nákupy“ would contradict the in-app purchases shown on the App Store page.
**Support URL:** https://test9.stevoserver.work · **Content rights:** contains third-party content – the public-domain Slovak classics (authors died 1955 or earlier, texts from old editions) – with the rights to use it.

**Beta App Description (Popis):**

> Neoficiálna cvičná aplikácia na prípravu na Testovanie 9 a prijímacie skúšky na strednú školu z matematiky a slovenského jazyka a literatúry. Obsahuje cvičenia podľa tém s okamžitým vysvetlením, cvičné testy v rozsahu skutočného testu, prehľad vzorcov a teórie literatúry. Aplikácia nie je spojená s NIVaM.

**What to Test (Čo testovať):**

> Prejdite si cvičenia z oboch predmetov aj cvičný test. Pri každej úlohe môžete chybu nahlásiť tlačidlom „Nahlásiť chybu“. Zaujíma nás hlavne: sú zadania jednoznačné a bez chýb, sedia správne odpovede, zodpovedá náročnosť 9. ročníku?

**Feedback e-mail:** stefan.hud@gmail.com
**Sign-in required:** No

**Review notes for Apple (in English):**

> Unofficial practice app for the Slovak national test for 9th graders (Testovanie 9) in mathematics and Slovak language. All content is in Slovak and written for the app. No account, no backend: progress is stored only on the device; content fixes are delivered with EAS Update (Expo). The optional daily reminder is a local notification. "Nahlásiť chybu" opens the system mail composer with a prefilled report. "Podporiť projekt" in O aplikácii offers optional one-time tips (consumable in-app purchases); nothing is unlocked by a tip.

## App Privacy (privacy "nutrition label")

The app has no account, no analytics, no ads and no own server; progress, the optional nickname and reminder settings stay on the device. An error report is an e-mail the user writes and sends from their own mail app.

Since build 2 the app checks for EAS updates. Expo's update service receives the OS, the project id and a random installation token (EAS client ID) and keeps the token for update statistics ([Expo: privacy explained](https://expo.dev/privacy-explained)). Declare it, to be safe: **Identifiers → Device ID**, purpose **App Functionality**, **not linked** to the user's identity, **not used for tracking**. Everything else stays „not collected“.

**Age rating:** answer „None“ to every question → 4+.

## Before 1.0: tips and the rating dialog

Version 1.0 is free; people can give one-time tips in O aplikácii through Apple's in-app purchase (Apple doesn't allow tips to a developer by other means, guideline 3.1.1). Nothing is unlocked by a tip.

- **Agreements:** App Store Connect → Obchod (Business) → accept the **Paid Apps Agreement** and fill in bank account and tax forms. Until it is active, products can't be bought.
- **Products:** the app → Monetizácia → Nákupy v aplikácii → three **Consumable** products with exactly these Product IDs (`src/ui/tips.tsx`): `podpora_mala` (1,99 €), `podpora_stredna` (4,99 €), `podpora_velka` (9,99 €). Slovak display name and description (e.g. „Malá podpora“ – „Jednorazový príspevok na vývoj aplikácie. Nič sa ním neodomyká.“), a review screenshot of the O aplikácii section, and add them to the 1.0 version before submitting it for review (a first in-app purchase is reviewed together with an app version).
- **Testing:** in TestFlight purchases are free (sandbox). Children's accounts get „Požiadať o kúpu“ (Ask to Buy) – the app shows „Platba čaká na schválenie“.
- **App Privacy:** Apple processes the purchase and the app sends nothing about it anywhere, so the answers below stay the same.
- **Rating:** the app requests Apple's rating dialog rarely (`src/engine/review-prompt.ts`; iOS itself shows it at most 3 times a year, never in TestFlight) – no custom „Páči sa ti?“ prompt (guideline 5.6.1). With the public release set `PUBLIC_IN_STORE.ios = true` in `src/ui/store-review.ts` (shows „Ohodnotiť v App Store“ in O aplikácii).
- **Technical:** `expo-iap` and `expo-store-review` are native modules → `version` 1.0.0 and new builds. Their JS checks for the native module first, so the over-the-air updates for the 0.1.0 test builds keep working without them.

## Privacy policy (needed for the App Store, recommended for TestFlight)

**URL:** https://test9.stevoserver.work/ochrana-sukromia/ (before 2026-10-12: https://prijimacky.stevoserver.work/ochrana-sukromia/ – keep that hostname working too) – the website in `website/`, hosted on the Unraid server (see `website/README.md`). The app links to it in „O aplikácii“. Text on the page (same content):

> **Ochrana súkromia – Deviatak – Test9**
>
> Aplikácia Deviatak – Test9 nezbiera žiadne osobné údaje. Nevyžaduje registráciu ani prihlásenie a neobsahuje reklamy ani analytické nástroje.
>
> Váš pokrok (vyriešené úlohy, úspešnosť, séria), nepovinná prezývka a nastavenie pripomienok sa ukladajú iba vo vašom zariadení. Ak aplikáciu vymažete, vymažú sa aj tieto údaje. Pripomienky sú miestne upozornenia, ktoré naplánuje samotné zariadenie.
>
> Nové úlohy a opravy si aplikácia sťahuje zo služby EAS Update od spoločnosti Expo. Odosiela pritom len verziu aplikácie, operačný systém a náhodný kód inštalácie; pokrok ani odpovede sa neodosielajú.
>
> Ak nahlásite chybu v úlohe, aplikácia otvorí váš e-mailový program s pripraveným textom. Správu odosielate vy a obsahuje len to, čo v nej necháte.
>
> Kontakt: stefan.hud@gmail.com
