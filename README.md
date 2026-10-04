# Prijímačky na strednú

Unofficial exam-prep app for Slovak 9th graders (Testovanie 9, 17 March 2027): matematika and slovenský jazyk a literatúra. Expo (React Native) + TypeScript + Expo Router. Project rules and content model: [CLAUDE.md](CLAUDE.md).

## Run it on your iPhone (Expo Go)

1. **Node 22+** is required by Expo SDK 57. Node 24 is installed with Homebrew next to the system Node; put it first on your PATH (add the line to `~/.zshrc` to make it permanent):

   ```bash
   export PATH="/opt/homebrew/opt/node@24/bin:$PATH"
   ```

2. On the iPhone, install **Expo Go** from the App Store. It runs the JavaScript bundle from your Mac, so no Apple Developer account or Xcode build is needed.
3. Start the dev server:

   ```bash
   npm start
   ```

4. Scan the QR code in the terminal with the iPhone **Camera** app and tap the banner – the app opens in Expo Go. iPhone and Mac must be on the same Wi-Fi. If the phone can't connect (school or guest network), use a tunnel instead: `npx expo start --tunnel`.

Edits reload instantly on the phone (like Next.js fast refresh). Shake the phone for the developer menu.

Other ways to look at it: `npm run ios` opens the iOS Simulator (needs Xcode), `npm run web` opens a browser preview.

## Commands

| Command | What it does |
|---|---|
| `npm start` | Expo dev server (QR code for Expo Go) |
| `npm test` | Unit tests: every generator re-solved from its prompt, answer checking, content checks |
| `npm run typecheck` | TypeScript |
| `npm run export:review` | Writes the reviewer sheets to `review/` (Markdown + CSV for Excel) |
| `npm run task -- rovnica:mc:404` | Prints one task by the code shown under it in the app |

## For the teacher reviewers

- `review/matematika.md`, `review/slovencina.md` – all hand-written tasks, every generator template with its Slovak wording variants and example tasks.
- `review/tvary-slov.md` – the word-form table the generators use (the code never builds Slovak word forms by rule).
- `review/ulohy.csv` – everything in one sheet.
- Every task in the app shows its code (e.g. `pomer:open:202`). Generated tasks are rebuilt from that code, so a reported problem can be reproduced exactly with `npm run task -- <code>`.

## Layout

```
src/app/        screens (Expo Router: file = route)
src/content/    topics, word-form tables, math templates + samples, SJL texts + tasks
src/engine/     answer checking, drill / mock-test assembly, MC shuffling
src/storage/    progress in AsyncStorage (on the device only)
src/ui/         components and theme
scripts/        review export, task lookup
docs/           content plans (math, SJL)
```

## Next steps

- Reviewer feedback → set `reviewStatus` on tasks.
- SJL: 2 more reading texts and 9 standalone tasks unlock the SJL mock test automatically.
- Builds for people without the dev server: EAS Build + TestFlight (needs an Apple Developer account), or EAS Update links that open in Expo Go.
