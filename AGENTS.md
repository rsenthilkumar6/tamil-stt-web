# tamil-stt-web — agent notes

Repo-local contract (extends `~/Workspace/GitHub/AGENTS.md`).

## State

- **Branch:** one task, one branch. Current: `ui-redesign-v4`, merged to `main`
  2026-12-12 (04b3d31). GitHub Pages serves `main` at
  https://rsenthilkumar6.github.io/tamil-stt-web/. Earlier merges:
  `add-tamil-stt-page` → main 2026-12-10 (e6f7f09); `ui-redesign-v2` (v3 UI)
  reached main together with v4. Remote feature branches are kept.
- **Git identity for this repo:** `Senthil <742789+rsenthilkumar6@users.noreply.github.com>`
  — the account blocks pushes with non-noreply emails ("email privacy restrictions").
- **No build step.** Static site; test with `python3 -m http.server 8000` from this dir.
- Test clips go in `test-clips/` (gitignored) or `/tmp`; never commit scratch.

## Verified 2026-12-10

- Local (Chrome, localhost): model load + SHA-256 OK, sample clip transcribed (15 s audio,
  ~5 s on device, Tamil detected).
- Live (Chrome, github.io): model downloaded from Pages in 12.8 s, transcribed, service
  worker active.
- **Offline:** network emulated off → page reloads from SW cache, model loads from Cache
  Storage ("no download"), transcription works.
- Mic path (`getUserMedia` → AudioWorklet) not testable headless; it is the upstream
  example's code path. Test on a real device.

## Hosting experiment (model source) — DECIDED: bundled wins

`index.html` supports `?src=bundled` (default, `model/shruti-tamil.cact` same-origin)
and `?src=hf` (Hugging Face resolve URL). Measured 2026-12-10 from skynet, 29.7 MB file,
3 runs each:

| Source | Times (s) | Median |
|---|---|---|
| GitHub Pages (bundled) | 6.5 / 6.6 / 3.6 | **6.5 s** |
| Hugging Face | 15.6 / 17.9 / 5.8 | 15.6 s |

Bundled is faster and steadier (HF cold edges 2.5–3× slower), single-origin (no CORS /
third-party uptime dependency), and the served file's SHA-256 matches. Keep `bundled`
as default; keep `?src=hf` only for future comparisons.

## UI (2026-12-12 redesign v4, branch `ui-redesign-v4`)

- **Pesu** brand (owner-approved). For the real audience: non-technical mobile
  users — big thumb-sized targets (54 px buttons, 160 px dial), light by default
  (dark toggle, localStorage `tamil-stt-theme`).
- **v4 concept — the script is the motif.** One flat paper surface, no card
  stack: loop-shaped dial (grooved rings), ruled transcript ("ungal text" sits
  on notebook baselines, `background-attachment: local`), waveform echoing the
  letterforms. Palette: rice paper `#f8f4eb`, temple indigo `#2c3a6b`
  (structure: headline/links/icons), marigold `#e89b0c` (the only signal
  colour: CTA, active state, recording), kumkum `#c93a1d` (errors only).
  Dark = indigo night `#161927`.
- **Type: Catamaran only** (Google Fonts — a Tamil+Latin pair, rounded
  terminals; weights 400-800). One family covers code-mixed text natively;
  Noto Sans Tamil kept only as a fallback name in the font stack. The only
  external dependency; offline falls back to system fonts.
- **No progress rail** (owner call 2026-12-12: load is a one-time
  precondition, copy is a trailing action — neither is a journey step).
  Instead: the **load strip** (`#loadwrap`) is a one-time door — slim panel
  with size note + Load button + progress bar; hidden on `ready`, and
  repeat visitors never see it (cache auto-load runs straight to the dial).
  In-use state lives in the hint line + status pill only. `setStep`/
  `STEP_INDEX`/`#steps` removed from JS.
- H1 mantra kept (owner liked it): "Pesunga. Copy pannunga. Use pannunga." —
  three indigo beats, staggered rise-in on load (reduced-motion: shown
  instantly, never invisible). Privacy line "Ungal voice, ungal device-la
  dhaan." above the fold.
- Tamil typography: `line-height: 1.75` on `[lang="ta"]` (component rules may
  override with their own leading).
- Canvas waveform visualizer kept (mic-block RMS; reads `--rec-1/2`,
  `--accent-1`); reduced-motion + safe-area kept. Recording mode: `.stage.rec`
  marigold wash + ring pulse + 64px waveform; one plain guidance sentence per
  state under the dial (`H_*` constants — never fine print). Share (Web Share
  API, falls back to Save) instead of Download — the audience lives on social
  apps. Copy is marigold with ink text; everything else quiet/outline.
- Responsive: one column <880px (thumb-friendly stack); >=880px two columns —
  left rail = headline/strip/dial (F-pattern), right rail = sticky ruled
  transcript.
- UX laws kept + annotated in the CSS: Fitts, Hick (one primary CTA per
  posture), Nielsen #1 status visibility, peak-end (Copy pops in on success),
  Gestalt common region, progressive disclosure (meta/forget de-emphasized).
- Footer attribution unchanged (owner liked it); type credit now Catamaran.
- `sw.js` SHELL_CACHE bumped to v7; **activate keeps `tamil-stt-model-v1`** so
  the model cache survives shell updates.
- v3 history (branch `ui-redesign-v2`, commits 5192efc..ac9d5b3): cream +
  terracotta card design, 3-step chips, Space Grotesk — superseded by v4.

## Upstream provenance

- `shruti-worker.js`, `capture-worklet.js`, `needle/` come from
  [udgamlabs/shruti](https://github.com/udgamlabs/shruti) `examples/browser/`
  (local reference checkout: `~/Workspace/GitHub/udgamlabs/shruti`, Apache-2.0).
  `needle/` is the Cactus needle WASM build, **unmodified** — do not edit it; update it
  as a unit from upstream `needle3` wasm/ if ever needed.
- `shruti-worker.js` carries one local change: `CACHE_NAME = 'tamil-stt-model-v1'`
  (must match `CACHE_NAME` in `index.html`).
- Model: `model/shruti-tamil.cact` from HF `udgamlabs/shruti-tamil`,
  SHA-256 `8202f454350fb9ca2d2115ef5e81332c99de93b7c2f7c06fc9d2457995a4dec8`,
  29,743,335 bytes. The page re-checks this hash at runtime; if the model is ever
  re-downloaded, update the hash + byte count in `index.html` (`SHA256`, `BYTES`).

## Licensing invariants

- Keep `LICENSE`, `NOTICE`, `needle/LICENSE.txt`, `needle/NOTICE.txt` untouched.
- `samples/tamil-sample.wav` is CC BY-SA 4.0 (attribution in `samples/README.md`) —
  do not re-trim or re-license without updating that file.
- Any new upstream code copied in must keep its notice and be listed in `NOTICE`.