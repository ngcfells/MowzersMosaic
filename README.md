# Mosaic Plus

A calm, accessible fill-a-pix puzzle. Mark every square filled or clear, meet the clues, and reveal the mosaic. It is built from scratch with public fill-a-pix rules. No code, art or text comes from another game. Background music is licensed from Bensound.

## Run it

```sh
bun install
bun run dev
```

Open `http://127.0.0.1:5173`.

```sh
bun run build      # typecheck and production build
bun run test       # Vitest unit tests
bun run a11y       # Playwright, axe, offline and control checks
bun run icons      # regenerate the PNG app icons
```

The browser tests and the icon script need Chromium:

```sh
bun x playwright install chromium
```

## Install or play offline

This is an installable single-page web app (PWA), not a Play Store APK or an App Store app. After the first visit online, it saves itself and works without a connection. You can also add it to a home screen or desktop.

- **Android:** In Chrome, open the menu and choose **Install app** or **Add to Home screen**.
- **iPhone or iPad:** In Safari, tap **Share**, then **Add to Home Screen**.
- **Computer:** In Chrome or Edge, use the install icon in the address bar or the browser menu. On a Mac, Safari 17 or later can use **File > Add to Dock**. In other browsers, bookmark the page; it still works offline after the first visit.

The Settings screen shows the offline status and the install steps for the current device. The **Install app** button appears when the browser offers its install prompt.

To install on a phone, tablet or another computer, serve the built `dist/` folder over HTTPS. Service workers and PWA installation require HTTPS; localhost is the exception for testing. Any static host works, because the app has no server code.

Offline and install features are in the production build. Run `bun run build && bun run preview` to test them; the Vite dev server does not register the service worker.

A native wrapper is a later step. There is no Android SDK, Gradle or adb on the build machine used for this version.

## How to play

- The board has a grid of squares. Every square ends filled or clear.
- Each clue counts the filled squares in the 3 × 3 block around it. The clue square itself counts.
- Tap a square to cycle unknown → filled → clear. Use the Fill, Clear and Erase tools for faster play.
- A check mark means a clue is met. A warning mark means it cannot be met.
- When every clue is met, the last unknown squares fill from the solution and the mosaic is complete.

## Speed scores

Your time starts when you mark your first square and stops when every clue is met. Time pauses while the page is hidden. The fastest 10 times for each recent board are kept on this device. After a win, add a name or handle to join the list. The High scores button in the header shows the saved boards. If you close the win screen before naming, Enter score brings it back. A reload reopens an unsaved result. There are no accounts or servers.

Touch: tap a square to change it. Drag one finger on a large board to scroll. The zoom buttons make squares larger.

Keyboard: arrow keys move, Home/End jump, Enter or Space changes a square, F fills, C clears, Backspace resets, Ctrl+Z and Ctrl+Shift+Z undo and redo. Escape closes a dialog.

## Puzzle making

The puzzle maker runs in a background worker so the screen does not freeze.

1. It draws a blocky mosaic pattern.
2. It calculates every clue.
3. It removes clues one at a time, keeping exactly one solution.
4. It restores only the clues needed for a logical solving path.
5. It checks the final board again.

The board sizes are Gentle 7×7, Easy 10×10, Medium 14×14, Hard 18×18, Expert 22×22 and Master 26×26. A custom board can be 5 to 30 squares wide and 5 to 30 squares high, in any rectangle, with a clue-amount control. Large boards can need a moment; a progress panel with Cancel appears if generation is slow.

## Accessibility

Target: WCAG 2.2 AA.

- Atkinson Hyperlegible, bold tabular clue numbers, and a large clue option.
- Theme roles for page, unknown, filled, clear, grid, accent and numbers.
- Contrast ratio checks with **Clear** / **Not clear** labels. A theme with a failing essential pair cannot be saved. Auto-fix adjusts colors; High Contrast is the fallback.
- Color is never the only state cue: clear squares carry an ×, filled squares carry a dot, and the optional pattern adds texture.
- Full keyboard play, a screen-reader grid with row and column counts, live cell announcements, focus return from dialogs, reduced motion, 44px controls, zoom and pan.
- Axe scans cover the game, Settings, the theme editor, Help, High scores and the Win dialog at phone and desktop widths.

A real TalkBack check needs a phone. That was not possible on this machine. It is worth doing after installing the preview.

## PWA and privacy

The app manifest and service worker make the game installable and offline-capable. The current puzzle, settings and speed scores stay in local storage on the device. There are no accounts, ads, analytics, servers or external requests at runtime.

Sound effects are generated with the Web Audio API. Background music plays from six local Bensound MP3 files in `public/music/`. The service worker downloads all six with the app, so the full music library works offline. Music is off by default and starts only after you turn it on. You can check the tracks that random play may choose, loop the current track, or play a random checked track. Track, volume and playback choices stay on this device.

The service worker downloads all six tracks with the app. The full music library works offline after the first visit.

## Music

Background music is from [Bensound](https://www.bensound.com), used under the Bensound free license. The tracks are:

- **Jazzy Frenchy** — Benjamin Tissot. Music by: Bensound.com/royalty-free-music. License code: PSBE97PTSUHSLAJX
- **Going Higher** — Benjamin Tissot. Music: Bensound. License code: VEPTZSPWHQP8QQRP
- **Cute** — Benjamin Tissot. Music: Bensound. License code: ALPG44USXLUUSHVI
- **Moonlight Drive** — Yunior Arronte. Music I use: Bensound. License code: NNX8I9S6QSYIERGQ
- **Don’t Go Away** — Indie Box. Music I Use: Bensound.com/free-music-for-videos. License code: QF6FH5QIWRZ1CXRY
- **New Frontier** — Lunar Years. Music by: Bensound. License code: SDNOXCJ7GPXEIEFR

## Credits

Icons are from [game-icons.net](https://game-icons.net), used under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/):

- Musical notes, Sound on, Palette, Settings knobs, Check mark — Delapouite
- Hearing disabled — Skoll
- Trophy, Cross mark — Lorc
- Help — sbed

Atkinson Hyperlegible is by the Braille Institute of America, used under the SIL Open Font License 1.1. The license is in `public/fonts/OFL.txt`.

Mosaic Plus is an independent version of the public fill-a-pix rules.
