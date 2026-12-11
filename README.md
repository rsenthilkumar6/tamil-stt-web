# tamil-stt-web

**தமிழ் பேச்சு → உரை** — Tamil speech to text that runs entirely in the browser.
No server, no account, no API key: the visitor allows the microphone, speaks, and
the transcript appears on their own device. Works offline after the first load.

**Live:** https://rsenthilkumar6.github.io/tamil-stt-web/

**Pesu** — mobile-first pocket app for non-technical users: speak Tamil, copy the
text, use it anywhere. Light by default, big thumb-sized controls, inline SVG
icons (no icon font), a one-time model-load strip (gone once the model is
cached). Responsive: single column on phones, two-column layout with a sticky
ruled-transcript rail on desktop (≥880px). Type: Catamaran — a Tamil+Latin pair
(Google Fonts CDN — the only external request; offline falls back to system
fonts).

## What it is

A static GitHub Pages site wrapping [Shruti Tamil](https://huggingface.co/udgamlabs/shruti-tamil)
— a 55.9M-parameter, 29.7 MB speech-to-text model by Udgam Labs (Apache-2.0) — with the
[Cactus needle](https://github.com/cactus-compute/needle) WebAssembly engine. It handles
Tamil, English, and code-mixed Tamil+English; English words come out in Latin script,
Tamil in Tamil script.

Everything happens client-side:

- the model (`model/shruti-tamil.cact`, 29.7 MB) downloads **once**, is SHA-256 checked,
  and is kept in Cache Storage; `?src=hf` fetches the same file from Hugging Face instead
  (used to compare load sources — see below)
- a service worker (`sw.js`) caches the page itself, so a returning visitor can use it
  with the network off
- microphone audio is captured with an AudioWorklet, resampled to 16 kHz mono in the page,
  and transcribed by the engine in a Web Worker — **audio never leaves the device**

## Run locally

```bash
python3 -m http.server 8000     # the microphone needs http://localhost or https
# open http://localhost:8000
```

No build step, no dependencies. Chrome/Edge/Firefox/Safari 16.4+ (WebAssembly + Web Workers).

## Layout

| Path | What |
|---|---|
| `index.html` | the page (Tamil UI, mobile-first) |
| `shruti-worker.js` | Web Worker running the needle engine (from Udgam's browser example) |
| `capture-worklet.js` | AudioWorklet: mic → 4096-sample mono float blocks |
| `needle/` | Cactus needle WebAssembly engine, **unmodified**, with its LICENSE/NOTICE |
| `model/shruti-tamil.cact` | the model, SHA-256 `8202f454…95a4dec8`, 29,743,335 bytes |
| `sw.js` | service worker: offline app shell |
| `samples/tamil-sample.wav` | 15 s CC BY-SA 4.0 clip for the "try a sample" button |

## Known limits (from the model card)

No punctuation; numbers come out as words; unseen names are spelt by sound; accuracy
drops on noisy audio and strong accents; IndicConformer Tamil (~5× larger) is more
accurate on pure read Tamil. This page is a demo, not a production STT product.

## Credits & licence

Page code: Apache-2.0 (this repo's `LICENSE`). Based on the
[Shruti browser example](https://github.com/udgamlabs/shruti/tree/main/examples/browser)
by Udgam Labs (Apache-2.0). Model: [Shruti Tamil](https://huggingface.co/udgamlabs/shruti-tamil)
by Udgam Labs (Apache-2.0), built on Cactus Whistle (Cactus Compute). Engine: Cactus
needle (Apache-2.0). Training data: CC-BY-4.0/CC0 (AI4Bharat IndicVoices, Kathbath,
SPRING-INX Tamil, ARTPARK-IISc Vaani, LibriSpeech, Common Voice). Sample clip:
CC BY-SA 4.0, Sriveenkat (see `samples/README.md`). Full attribution in `NOTICE`.