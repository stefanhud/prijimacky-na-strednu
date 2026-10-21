# Google Play – production access application

Answers for the form „Žiadosť o prístup k produkčnému kanálu“ (Dashboard), available once 12 testers have been opted in for 14 days in a row (from about 21 October 2026). Every text field takes **at most 300 characters**; each answer below fits (counted 2026-10-21). Answers are in English, which Google's reviewers read; Slovak is also accepted.

**Before submitting:** replace every [bracket] with the true fact, or delete it. Google sees installs, sessions and crashes of the closed test, so nothing may be overstated. Check the length again after editing.

---

## Part 1 – Informácie o uzavretom teste

### Ako ste získali používateľov do uzavretého testu?

> Personal network: friends, family and colleagues with Android phones, plus [students preparing for Testovanie 9 and their parents]. I sent them the opt-in link in a message; no paid testing service. All 12 testers were opted in within [2] days.

### Ako jednoduché bolo získať testerov pre vašu aplikáciu?

Pick the option that is true. 12 testers within a few days from personal contacts is „Jednoduché“.

### Opíšte zapojenie testerov počas uzavretého testu

> Testers used the main features: topic drills with instant feedback, timed mock tests, reading texts with questions, Moje chyby (mistakes to review), stars and progress, the formula sheets. Short sessions of 5–20 tasks, as I expect from students; real users will take more mock tests near the exam.

### Uveďte súhrn spätnej väzby, ktorú ste dostali od testerov, a ako ste ju získali

> Via the "Nahlásiť chybu" link under each task (e-mail with the task code), tester messages and two teacher reviewers. Reported: a Czech word in a Slovak spelling task, answers without commas marked wrong, repeated questions in a drill, the Android keyboard over the answer field, clumsy reminders.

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

> Fixed all reported issues: Czech word, answers without commas, repeated questions, Android keyboard, reminder texts. Added tasks closer to the real test (word forms in context, multi-step math, charts), a "try a similar task" button, mistakes returning after 1, 3 and 7 days, a new name and icon.

### How did you decide that your app is ready for production?

> All reported problems are fixed. 818 automated tests (answer checking, every task generator, content rules) run before each release. [Android vitals: no crashes or ANRs.] No accounts, no personal data; privacy policy and Data safety done. Fixes reach users in hours via updates.

(Android vitals: Play Console → Kvalita → Android vitals. If it shows crashes, write what they were and that they are fixed, or delete the bracket.)

---

## Before production: the right build and the new listing

- **Build:** the production release should be **1.0.0 (6)** (EAS build 41078b01-27f9-478f-b14d-4791ca95f3a1, 2026-10-12): the name „Deviatak“, the Zošit icon, and it receives the over-the-air updates published for runtime 1.0.0. Builds 0.1.0 (3) and (4) receive none of the updates since 12 October. Check the closed track (Testovanie → Uzavreté testovanie → testeri → Vydania); if it still has 0.1.0, upload the 1.0.0 `.aab` there as well.
- **Store listing:** name „Deviatak – Test9“, icon `store/google-play/icon-512.png`, feature graphic `store/google-play/feature-graphic.png`, 8 screenshots from `store/screenshots/google-play/` – texts in `docs/google-play.md` → Store listing. Saved changes go live only after „Odoslať zmeny na kontrolu“ in Prehľad publikovania.
