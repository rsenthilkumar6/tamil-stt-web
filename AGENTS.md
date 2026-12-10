# tamil-stt-web — agent notes

Repo-local contract (extends `~/Workspace/GitHub/AGENTS.md`).

## State

- **Branch:** `add-tamil-stt-page` — all work happens here; merge to `main` only when the
  live GitHub Pages URL verifies. Pages is served from `main`.
- **Remote:** git@github.com:rsenthilkumar6/tamil-stt-web.git (public).
- **No build step.** Static site; test with `python3 -m http.server 8000` from this dir.
- Test clips go in `test-clips/` (gitignored) or `/tmp`; never commit scratch.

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

## Hosting experiment (model source)

`index.html` supports `?src=bundled` (default, `model/shruti-tamil.cact` same-origin)
and `?src=hf` (Hugging Face resolve URL). Decision pending load-time measurement
(see task log); the loser's default flips in `SOURCES`/`SRC` if HF wins.

## Licensing invariants

- Keep `LICENSE`, `NOTICE`, `needle/LICENSE.txt`, `needle/NOTICE.txt` untouched.
- `samples/tamil-sample.wav` is CC BY-SA 4.0 (attribution in `samples/README.md`) —
  do not re-trim or re-license without updating that file.
- Any new upstream code copied in must keep its notice and be listed in `NOTICE`.