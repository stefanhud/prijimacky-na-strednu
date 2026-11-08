# Google Play – production access application

Answers for the form „Žiadosť o prístup k produkčnému kanálu“ (Dashboard), available once 12 testers have been opted in for 14 days in a row. First application 2026-10-21, declined 2026-10-23 („needs more testing“ – Play's engagement chart showed testers active only around the releases); second application from 2026-11-07 with the answers below, rewritten to say so honestly and to point to the App Store version. Every text field takes **at most 300 characters**; each answer below fits (counted 2026-10-21). Answers are in English, which Google's reviewers read; Slovak is also accepted.

**Before submitting:** replace every [bracket] with the true fact, or delete it. Google sees installs, sessions and crashes of the closed test, so nothing may be overstated. Check the length again after editing.

---

## Part 1 – Informácie o uzavretom teste

### Ako ste získali používateľov do uzavretého testu?

> Personal network: friends, family and colleagues with Android phones. I sent them the opt-in link in a message; no paid testing service. All 12 testers were opted in within [2] days.

### Ako jednoduché bolo získať testerov pre vašu aplikáciu?

Pick the option that is true. 12 testers within a few days from personal contacts is „Jednoduché“.

### Opíšte zapojenie testerov počas uzavretého testu

> Honestly, low. Most testers are adults from my network, not 9th graders, so they opened the app around each new release (10–16 Oct, 24 Oct) to check that it works; I used it daily. Students use the same app on iPhone, live on the App Store since 24 Oct: about 85 downloads in two weeks.

(Google sees the engagement chart – Play Console → Kvalita → Základná hodnota – so this answer must match it. Update the download count from App Store Connect → Analytics.)

### Uveďte súhrn spätnej väzby, ktorú ste dostali od testerov, a ako ste ju získali

> Via the "Nahlásiť chybu" link under each task (e-mail with the task code), tester messages and two teacher reviewers. Reported: a Czech word in a Slovak spelling task, answers without commas marked wrong, repeated questions in a drill, the Android keyboard over the answer field, dull reminders.

---

## Part 2 – About your app

### Who is the intended audience of your app?

> Slovak 9th graders (14–15) preparing for Testovanie 9, the national test in math and Slovak language (17 March 2027), and for secondary-school entrance exams; also their parents and teachers. The app is in Slovak, free, without ads or accounts, and unofficial (not affiliated with NIVaM).

(Check that this matches the target age in Obsah aplikácie → Cieľové publikum: 13–15, 16–17, 18+.)

### Describe how your app provides value to users

> Daily practice in the format of the real test: new math tasks with answers computed by code, 53 Slovak reading texts with questions, a solution and typical mistake for every task, timed 30-task mock tests, mistakes that come back for review, progress per topic. Free, no account, works offline.

### Estimated installs in the first year

Pick a range. About 40 000 pupils take Testovanie 9 each year (check NIVaM's latest report), and the competing web app Misia 9 reports about 3 000 users. A realistic first year is 1 000–10 000 installs.

---

## Part 3 – About your production readiness

### What changes did you make based on what you learned during your closed test?

> Fixed every reported issue (Czech word, commas, repeated questions, Android keyboard, reminder texts). Added tasks closer to the real test: word forms in context, multi-step math, charts, cube nets and solids; a "try a similar task" button; mistakes returning after 1, 3 and 7 days.

### How did you decide that your app is ready for production?

> All reported problems are fixed; 828 automated tests run before each release. Android vitals: no crashes or ANRs. The same app has been on the App Store since 24 Oct (about 85 downloads, [no crashes]). No accounts or personal data; fixes reach users within hours via updates.

(iOS crashes: App Store Connect → Analytics → Metrics → Crashes, or Xcode → Organizer → Crashes. If there are any, write what they were and that they are fixed, or delete the bracket.)

---

## Part 4 – Ďalšie testovanie (only on a repeated application)

### Čo ste tentokrát urobili inak?

> Same track and 12 testers, kept 2 more weeks. New build 1.0.0 (7) on 24 Oct with cube nets, solids and fewer repeated tasks in drills. The main difference: the same app went live on the App Store on 24 Oct and has about 100 downloads since; Android runs the same code and gets the same fixes.

(292 characters. If you asked the testers to practise more after the decline, say so instead of „kept 2 more weeks“ – only if it happened.)

---

## Before production: the right build and the new listing

- **Build:** the production release takes the newest closed-test build, **1.0.0 (7)** (2026-10-24; its release on the „testeri“ track is named „1.0.1“) – Production → Create new release → **Add from library**. It receives every over-the-air update (runtime 1.0.0), like the iPhone builds 1.0.0 and 1.0.1.
- **Store listing:** name „Deviatak – Test9“, icon `store/google-play/icon-512.png`, feature graphic `store/google-play/feature-graphic.png`, 8 screenshots from `store/screenshots/google-play/` – texts in `docs/google-play.md` → Store listing. Saved changes go live only after „Odoslať zmeny na kontrolu“ in Prehľad publikovania.
