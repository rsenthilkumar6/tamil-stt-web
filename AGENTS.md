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

## UI (2026-12-12 redesign v2, branch `ui-redesign-v2`)

- Editorial "field-notes" packaging: warm paper light/dark palettes, one vermilion
  accent, hairline borders, flat surfaces. Replaces the v1 glassmorphism/gradient
  look (rejected as AI-demo packaging per the owner's taste rules in
  `~/Workspace/taste-os/`).
- Tanglish copy throughout (not formal Tamil). Space Grotesk + Noto Sans Tamil
  from Google Fonts CDN are **now the only external dependency** — Material Symbols
  removed; every control is a text label, mic glyph is ●/■, theme toggle is a
  text button. Offline the page falls back to system fonts.
- Tamil typography: `line-height: 1.75` on `[lang="ta"]` (maathiraai headroom).
- Visible state strip (`#steps`: load → ready → listen → transcribe → done) wired
  to worker/mic states; "copy → use anywhere" line under the transcript.
- Canvas waveform visualizer kept (fed by mic-block RMS, no worklet changes);
  theme toggle + localStorage `tamil-stt-theme` kept; reduced-motion + safe-area kept.
- `sw.js` SHELL_CACHE bumped to v3; **activate keeps `tamil-stt-model-v1`** so the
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