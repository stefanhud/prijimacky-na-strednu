# Google Play – production access application (draft)

Answers for the form „Požiadať o produkčný kanál“ (Dashboard), available once 12 testers have been opted in for 14 days in a row (about 22 October 2026). The questions follow Google's help article „App testing requirements for new personal developer accounts“ (checked 2026-10-12). Answers are in English (Google's reviewers read them; Slovak is also accepted).

**Before submitting:** replace every [bracket] with the true fact – Google can see installs, sessions and crashes of the closed test, so nothing may be overstated. If a field has a character limit, cut the last sentences first.

---

## Part 1 – About your closed test

### How easy was it to recruit testers for your app?

Pick the option that is true. (The 12 testers were reached within about [two] days of opening the closed test, through personal contacts – that would be „Easy“.)

### Describe the engagement you received from testers

Did testers use all features? Did their usage match what you expect from production users?

> The app is an exam-prep app for Slovak 9th graders (Testovanie 9 in March 2027, math and Slovak language). Testers were [students preparing for the test, their parents, two teachers who review the content, and friends/family] recruited from my personal network. They used the main features: topic drills with instant feedback, the timed mock tests (30 tasks, 90/70 minutes), the reading texts with questions, „Moje chyby“ (mistakes to review), progress and stars, and the formula/theory sheets. [About X testers practised regularly; the others mostly tried each subject once.] Usage was close to what I expect in production: short daily sessions of 5–20 tasks, with more practice in the evening. The difference is that students in production will practise more as the test date gets closer; testers did not need to prepare yet, so there were fewer full mock tests than I expect from real users.

### Summarize the feedback you received and how you collected it

> I collected feedback through the „Nahlásiť chybu“ (report an error) link under every task, which opens an e-mail with the task code, through direct messages from testers, [through the two teacher reviewers who go through the tasks and texts in exported documents,] and through Google Play's private feedback. The main points, from testers and from my own testing on iPhone and Android: some questions repeated within one drill; a genre question was too easy because the text's title named the genre; one drill showed a hint meant for a different topic; on Android the keyboard covered the answer field; one spelling task was missing its gap and another had two gaps next to each other, which was confusing; and the Slovak tasks were easier and more definition-based than the real test. [Add any other points testers sent.]

---

## Part 2 – About your app/game

### Who is the intended audience of your app?

> Students in the 9th grade of Slovak primary schools (14–15 years old) preparing for Testovanie 9, the national test in mathematics and Slovak language and literature (17 March 2027), and for secondary-school entrance exams. Secondary audience: their parents and teachers who want to give students extra practice. The app is in Slovak and unofficial (not affiliated with the national testing institute NIVaM).

(Check that this matches the target age you selected in Obsah aplikácie → Cieľové publikum.)

### Describe how your app provides value to users

> Students get daily practice in the exact format of the real test, free, without ads and without an account. Math tasks are generated, so practice never runs out, and every answer is computed by code. The Slovak part has 53 reading texts – our own and public-domain Slovak classics – with questions like the real test, plus spelling, grammar, style and literature exercises built from reviewed word lists. Every task shows the solution and the typical mistake. Timed mock tests with 30 tasks follow the official format. Wrong answers come back after 1, 3 and 7 days, and „Skús podobnú“ gives a fresh task of the same kind right after a mistake. Progress, stars per topic and a readiness estimate show what to practise next. Everything stays on the phone: no account, no tracking, and it works offline.

### Estimated installs in the first year

Pick a range. For orientation: roughly 40 000 pupils take Testovanie 9 each year (check NIVaM's latest report), and a free competing web app reports about 3 000 users. A realistic first year is [1 000–10 000] installs – choose the range that contains your estimate.

---

## Part 3 – About your production readiness

### What changes did you make based on what you learned during your closed test?

> - Drills never repeat a question or the same list item (word, genre, snippet) – an automated test checks every topic.
> - Text titles and other tasks no longer give away the answer to genre questions.
> - Every exercise has its own hint; the wrong-topic hint is fixed.
> - Android: the answer field now stays above the keyboard (the edge-to-edge layout no longer resized the screen).
> - Spelling tasks: the missing gap is fixed, and an automated test forbids two gaps next to each other.
> - The Slovak part was made closer to the real test: tasks with word forms in context, comparisons („V ktorej možnosti…“), several gaps in one sentence, real-style reading questions („Ktoré tvrdenie je pravdivé?“) and new texts.
> - New learning features: mistakes return after 1, 3 and 7 days, and „Skús podobnú“ after a wrong answer.
> - A clearer, calmer design (school-notebook style), a new icon, and a new name „Deviatak – Test9“ with an even clearer „unofficial“ notice.
> - Content fixes reach testers within hours through over-the-air updates, so reported errors were fixed during the test.

### How did you decide that your app is ready for production?

> - All reported problems from the closed test are fixed, and testers confirmed the fixes on [iPhone and Android devices].
> - 760 automated tests run before every release: answer checking, every math generator (answers computed by code and checked), content rules for all Slovak exercises, and a simulation of 40 students over 7 months for streaks, goals and badges.
> - [Android vitals in Play Console show no crashes / ANRs during the test.]
> - The app has no accounts and collects no personal data; progress stays on the device. The privacy policy, Data safety form and content rating are complete.
> - The same version runs on iOS through TestFlight.
> - Teachers keep reviewing the content, and every task has an error-report link, so mistakes found after launch can be fixed within hours by an update.
> - The test is on 17 March 2027; students need the app now to have enough time to practise.
