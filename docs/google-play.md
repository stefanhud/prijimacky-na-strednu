# Google Play – step by step

Android build config, store graphics and texts are prepared. You create the account, pay the fee and verify your identity in Play Console. Google needs about 3–4 weeks from sign-up to the public listing. Most of that is the 14-day closed test that new personal accounts must run.

## Configuration (done)

- Package `sk.stefanhudzik.prijimacky` (`app.json`). It becomes permanent once the first build is uploaded.
- `npm run build:android` makes an `.aab` (Android App Bundle) with the `production` profile. EAS raises the version code by itself, using the same counter as the `.apk` builds.
- `npm run submit:android` uploads the latest build to the **internal** track as a draft (`eas.json`). It only works from the second upload on (see step 6).
- Store graphics: `store/google-play/icon-512.png` and `feature-graphic.png`, made by `scripts/make-icons.js`.
- EAS Update: Play builds use the `production` channel too, so `npm run update` reaches them like the TestFlight builds.

## Steps

1. **Create the developer account:** [play.google.com/console/signup](https://play.google.com/console/signup).
   - **Personal** account. An organization account needs a D-U-N-S number and a company.
   - $25 one-time fee.
   - Verify your legal name and address (the Google Payments profile), with a government ID if Google asks.
   - Verify the contact e-mail and phone (one-time codes).
   - Google may also ask you to confirm access to an Android phone with the Play Console app.
   - **Public on Google Play:** your legal name, your country and the developer e-mail. If you want a project address instead of your personal one (e.g. a new Gmail), create it before sign-up.
2. **Create the app:** Play Console → Create app.
   - Name: Prijímačky na strednú
   - Default language: Slovak (sk-SK)
   - App, Free
   - Accept the declarations
3. **Build the first `.aab`:**

   ```bash
   npm run build:android
   ```

4. **Set up the app** (Dashboard → "Set up your app"). Answers below:
   - **Privacy policy:** https://prijimacky.stevoserver.work/ochrana-sukromia/
   - **App access:** All functionality is available without any special access.
   - **Ads:** No, the app does not contain ads.
   - **Content rating:** see [Content rating](#content-rating-iarc-questionnaire).
   - **Target audience:** 13–15, 16–17 and 18 and over. Not under 13, so the Families program rules don't apply. 9th graders are 14–15, and parents and teachers use it too.
   - **News app:** No. **Health:** none. **Financial features:** none. **Government app:** No.
   - **Data safety:** see [Data safety](#data-safety).
   - **Advertising ID:** No.
   - **Store listing:** see [Store listing](#store-listing).
5. **Closed test** (Testing → Closed testing). Google requires **at least 12 testers opted in for 14 days in a row** before you can apply for production.
   - Create a tester list from their Google account e-mails, or use a Google Group.
   - Send them the opt-in link (message below). Each tester opens the link, accepts, and installs the app from Google Play.
   - Testers need an Android phone and the Google account you listed.
   - Count on a few dropping out: invite 15 or more. The two teachers can be among them.
   - A tester who has the `.apk` installed must uninstall it first. Play builds are signed with Google's app-signing key, so they can't install over the `.apk`. This deletes their practice progress on that phone.
6. **Upload the `.aab` by hand the first time.** Google's API cannot create the app's first release.
   - Closed testing → Create release → upload the `.aab` from the EAS build page.
   - Accept **Play App Signing** (Google-generated key).
   - Release name e.g. `0.1.0 (3)`. Notes in Slovak (e.g. „Prvá testovacia verzia.“).
   - Later builds: `npm run build:android` + `npm run submit:android` once a service account exists. In Google Cloud, create a service account with a JSON key, invite it in Play Console → Users and permissions with release rights, then upload the key with `npx eas-cli@latest credentials` → Android → Google Service Account. Until then, upload by hand.
7. **After 14 days:** Dashboard → Apply for production. Google asks how you recruited testers, what feedback you got and what you changed. Keep short notes during the test (the error reports and teachers' comments count). Review usually takes up to 7 days.

## Store listing

**App name** (max 30): Prijímačky na strednú

**Short description** (max 80, this one has 78): Cvičenia a cvičné testy z matematiky a slovenčiny na Testovanie 9 a prijímačky

**Full description** (copy the text inside the box; Google shows it as plain text, line breaks and • bullets stay):

```text
Prijímačky na strednú ti pomôžu pripraviť sa na Testovanie 9 a prijímacie skúšky na strednú školu z matematiky a zo slovenského jazyka a literatúry.

Je to neoficiálna cvičná aplikácia – nie je spojená s NIVaM a neobsahuje úlohy z jeho testov. Všetky úlohy a vlastné texty sú pôvodné.

ČO V APLIKÁCII NÁJDEŠ
• Cvičenia podľa tém s okamžitou kontrolou a vysvetlením riešenia
• Cvičné testy v rozsahu skutočného testu: 30 úloh, časomiera a výsledok podľa tém
• Matematiku v 26 témach – od zlomkov a percent cez rovnice a geometriu po pravdepodobnosť a logiku; úlohy sa generujú stále nové
• Slovenčinu v 26 témach – pravopis, gramatika, sloh, literatúra a čítanie s porozumením na 53 ukážkach vrátane úryvkov z diel Dobšinského, Podjavorinskej, Bottu, Chalupku, Hviezdoslava, Kukučína, Timravy, Jesenského a Tajovského
• Prehľad vzorcov a teórie literatúry a jazyka
• Moje chyby – zopakuj si úlohy, ktoré ti nevyšli
• Cestu k testu: hviezdy za témy, pripravenosť na test a odpočítavanie dní
• Sériu, denný cieľ a odznaky za pravidelné učenie
• Nepovinnú pripomienku raz denne

BEZ ÚČTU A BEZ REKLÁM
Aplikácia nevyžaduje registráciu, neobsahuje reklamy ani nákupy. Tvoj pokrok sa ukladá iba v tvojom telefóne.

Testy z minulých rokov nájdeš na webe NIVaM (nucem.sk).
```

- **App icon:** `store/google-play/icon-512.png`
- **Feature graphic:** `store/google-play/feature-graphic.png`
- **Phone screenshots:** `store/screenshots/google-play/` – 8 images, 1080 × 1920 (RGB, no transparency), each with a Slovak caption (made by `scripts/make-screenshots.js` from the iPhone simulator shots in `store/screenshots/raw/`). Play accepts them as they are. Phone shots from Android would show its own status bar; worth replacing later, the captions and order can stay.
- **Category:** Education. **Tags:** e.g. Education, Exam prep.
- **Contact e-mail:** stefan.hud@gmail.com. **Website:** https://prijimacky.stevoserver.work

## Content rating (IARC questionnaire)

- Category: **Reference, News, or Educational**.
- Answer **No** to every question: violence, fear, sexuality, language, drugs, gambling, user interaction or chat, shares location, digital purchases, unrestricted internet.
- Expected result: PEGI 3 / Everyone.

## Data safety

Same facts as the App Privacy label in App Store Connect (`docs/testflight.md`):

- **Does the app collect or share user data?** Yes, one type:
  - **Device or other IDs**: the random installation token that Expo's update service (EAS Update) uses to deliver updates.
  - Collected, **not shared** (Expo processes it for us as a service provider).
  - Purpose: **App functionality**. Required (not optional). Not processed ephemerally.
- **Encrypted in transit:** Yes (HTTPS).
- **Way to request deletion:** No account exists. The token is reset when the app is uninstalled.
- **Everything else:** not collected. Progress, nickname and reminder settings stay on the phone. An error report is an e-mail the user sends from their own mail app.

## Message for testers (Slovak)

> Ahoj! Pripravujem aplikáciu Prijímačky na strednú – neoficiálne cvičenia a cvičné testy z matematiky a slovenčiny na Testovanie 9. Pred zverejnením na Google Play ju musí aspoň 14 dní testovať 12 ľudí. Pomôžeš mi?
>
> 1. Otvor tento odkaz v telefóne s Androidom, prihlásený/á účtom Google, ktorý si mi poslal/a: <odkaz z Play Console>
> 2. Klikni na „Stať sa testerom“ a potom nainštaluj aplikáciu z Google Play.
> 3. Nechaj ju nainštalovanú aspoň 14 dní a z času na čas si vyrieš pár úloh.
>
> Ak nájdeš chybu, ťukni pod úlohou na „Nahlásiť chybu“. Ďakujem!

## Before 1.0: free version + full version for 4,99 €

Version 1.0 will be free with a one-time in-app purchase „Plná verzia“ (4,99 €). The test builds stay fully free, so the answers above are correct for them. Before 1.0:

- Keep the app **„Zadarmo“** in Play Console – a free app can never be changed to paid; the full version is an in-app product (Monetizácia → Produkty → Produkty v aplikácii).
- **Content rating:** answer „Áno“ to buying digital goods; the listing then shows „Nákupy v aplikácii“.
- **Data safety / App Privacy:** with Google Play Billing and StoreKit only, the stores process the purchase; with a service like RevenueCat, also declare „História nákupov“ (Purchase history) for App functionality. Update the privacy page (`website/site/ochrana-sukromia/`) to match.
- **Technical:** in-app purchases need a native module → `version` 1.0.0 and new builds (not an EAS update). Decide whether purchases are verified on the device or by a server (the app has no backend so far). Add „Obnoviť nákup“ (restore purchases) – Apple requires it.
- **Minors:** parental approval is handled by Family Link / Ask to Buy; show the price clearly and use no pressure tactics (no countdowns, no nagging).
