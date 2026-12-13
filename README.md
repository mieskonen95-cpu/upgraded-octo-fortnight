# Wendler Log — a 5/3/1 lift tracker for iPhone

An offline-first web app (PWA) for Jim Wendler's 5/3/1. Add it to your iPhone home screen and it runs full screen like a native app, with no App Store and no account. All data stays on the device.

## Features

- **Kilograms or pounds**: kg by default; switch anytime in Settings, with optional conversion of all stored weights.
- **5/3/1 programming**: training maxes entered directly (no hidden 90% multiplier), 5s / 3s / 5/3/1 weeks plus optional deload, 3/5/1 week order, classic PR (AMRAP) sets or 5's PRO, optional warm-ups, rounding to your smallest plate.
- **Supplemental templates**: FSL, SSL, BBB, BBS, or a custom % of TM, with sets/reps you can change.
- **Exercise library**: about 250 built-in exercises and variations (barbell, dumbbell, cable, machine, paused, deficit, tempo…) in 10 groups, searchable with abbreviations like `db row`, `rdl`, `ohp`.
- **Any exercise as a 5/3/1 main lift**: pick any variation (e.g. Incline Dumbbell Press) as a day's main or supplemental lift, or add it mid-workout with 5/3/1 sets. Optional per-exercise rounding (e.g. 2 kg dumbbell jumps).
- **Customizable exercises**: add, rename or delete main lifts and accessories; each main lift has its own TM and per-cycle increment.
- **Customizable training days**: choose 1–7 days per week; each day has a name, any exercise as its main lift (with its training max), supplemental work, and an ordered accessory list.
- **Workout logging**: pre-filled weights, tap ✓ to log a set, editable weight/reps, **Apply to next / Apply to all** after changing a set's weight, add/remove sets and exercises, plate breakdown for every bar weight, rest timer with sound, workout notes.
- **Copy a past workout**: in an empty workout tap **Copy a past workout**, or open any workout in History and tap **Repeat this workout today**. Exercises, order, supersets and weights are copied; last time's reps become the targets so each set shows whether you beat it.
- **Adding exercises**: repeat last time's sets (every set shows the reps needed to beat it), quick schemes (5×5, 3×10, …) or custom sets × reps, optional drop sets, or 5/3/1 sets.
- **Supersets, giant sets and drop sets**: link exercises (A1/A2/A3) in a workout or a training day; the rest timer waits for the end of the round. Reordering treats a superset as one block: moving past it jumps the whole superset, so the links stay intact; move up/down/to top/to bottom from an exercise's More menu, which stays open for repeated moves. Drop sets are tracked separately and excluded from e1RM/PRs.
- **Estimated 1RM**: Epley, Brzycki, or their average. PR sets show "N reps beats your e1RM PR" live, and you get a PR summary when you finish.
- **Specialization programs**: a 4-week Russian Bench block (3 sessions a week from your current 1RM, ending in a guided 1RM test). Start it from Program → Training days and choose which training day hosts each weekly session. The program's sets go first on those days and replace the bench's 5/3/1 work on a bench day; 5/3/1 keeps running for everything else. When it ends you review your bench TM. Programs are data in `js/programs.js`.
- **Automatic cycle tracking**: finishing every session advances the week; at cycle end it suggests new TMs (+increment, or −10% if a PR set missed its minimum reps) for you to review.
- **History and calendar**: month calendar with workout days (deload days in blue), a list view, editable past workouts, and logging workouts for any past date.
- **Progress**: e1RM chart with the training max overlaid, best/latest e1RM, rep records, total sets and volume (weight × reps) per workout or per week — for all exercises or just the selected one — and recent sessions.
- **Calculators**: plate loader and 1RM / percentage table.
- **Backups**: JSON export/import (uses the iOS share sheet), a reminder after every completed cycle (or 30 days) when there are workouts not yet backed up, and a CSV export of every set.
- Light/dark mode, safe-area aware, works offline via a service worker.

## Install on iPhone

1. Deploy (below) or serve the folder over HTTPS.
2. Open the URL in **Safari** → **Share** → **Add to Home Screen**.

> Data is stored in the browser's local storage on that device. Export a backup from Settings now and then.

## Deploy (GitHub Pages)

`.github/workflows/pages.yml` runs the tests and publishes the site on every push to `main`.
One-time setup: repository **Settings → Pages → Source: GitHub Actions**.

## Develop

No build step and no dependencies.

```sh
npm test              # unit tests for the 5/3/1 logic (Node 20+)
python3 -m http.server 8080   # then open http://localhost:8080
```

| File | Purpose |
| --- | --- |
| `js/core.js` | Pure logic: weeks, percentages, supplemental, e1RM, PRs, plates, TM progression |
| `js/programs.js` | Specialization programs (data + pure logic) added to chosen training days |
| `js/library.js` | Built-in exercise library. Bump `LIBRARY_VERSION` when adding names |
| `js/store.js` | Default data, persistence, schema normalization |
| `js/app.js` | UI: views, routing, events, rest timer |
| `css/app.css` | Styles (light/dark) |
| `sw.js` | Offline cache. Bump `VERSION` when shipping changes |
