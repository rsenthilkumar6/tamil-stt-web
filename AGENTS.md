# tamil-stt-web — agent notes

Repo-local contract (extends `~/Workspace/GitHub/AGENTS.md`).

## State

- **Branch:** `add-tamil-stt-page` — all work happens here; merged to `main` 2026-12-10
  (e6f7f09) after live verification. GitHub Pages serves `main` at
  https://rsenthilkumar6.github.io/tamil-stt-web/ (source switched from the feature
  branch after the merge; the remote feature branch still exists).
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

## UI (2026-12-12 redesign v3, branch `ui-redesign-v2`)

- **Pesu** brand (owner-approved). Pocket-app packaging for the real audience:
  non-technical mobile users — soft white/paper cards, big thumb-sized targets
  (54 px buttons, 148 px mic), light by default (dark toggle, localStorage
  `tamil-stt-theme`).
- Inline SVG icons everywhere (mic/stop/upload/play/copy/download/trash/sun/moon)
  — **no icon font at all**; Google Fonts (Space Grotesk + Noto Sans Tamil) is the
  only external dependency; offline falls back to system fonts.
- Plain 3-step live chips (`#steps`: 1 load pannunga / 2 pesunga / 3 copy
  pannunga) instead of the v2 five-node technical strip; STEP_INDEX maps
  load→0, ready/listen/transcribe→1, done→2.
- H1 = the workflow: "Pesunga. Copy pannunga. Use pannunga."; privacy line
  "Ungal voice, ungal device-la dhaan." above the fold.
- Tamil typography: `line-height: 1.75` on `[lang="ta"]`.
- Canvas waveform visualizer kept (mic-block RMS); reduced-motion + safe-area kept.
- Recording card has a loud recording mode (`.stage.rec`: accent tint + 64px
  waveform) and one plain guidance sentence per state under the mic (`H_*`
  constants — never fine print). Transcript card: "ungal text" header, human meta
  (language + seconds, no engineering numbers), Share (Web Share API, falls back
  to Save) instead of Download — the audience lives on social apps.
- Responsive: one column <880px (thumb-friendly stack); ≥880px two columns —
  left rail = headline/steps/controls (F-pattern), right rail = sticky transcript.
- UX laws applied + annotated in the CSS: Fitts (big close targets), Hick (one
  primary CTA per state), Nielsen #1 status visibility + #6 recognition over
  recall, peak-end (Copy pops in on success), Gestalt common region, progressive
  disclosure (meta/forget de-emphasized).
- Footer attribution unchanged (owner liked it).
- `sw.js` SHELL_CACHE bumped to v6; **activate keeps `tamil-stt-model-v1`** so the
  model cache survives shell updates.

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