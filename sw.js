/* Service worker for tamil-stt-web: caches the page itself so it works offline after the first visit.
 *
 * Strategy:
 *   - navigations / index.html: network-first, fall back to the cached copy (so updates land)
 *   - everything else (worker, AudioWorklet, needle engine): cache-first, they change only with a cache bump
 *   - model files (model/*): skipped here — shruti-worker.js keeps the 29.7 MB model in its own
 *     Cache Storage ('tamil-stt-model-v1') with a SHA-256 check, so it is not stored twice.
 *
 * Bump the version suffix in SHELL_CACHE when the page changes.
 */
'use strict'
var SHELL_CACHE = 'tamil-stt-shell-v5'
var MODEL_CACHE = 'tamil-stt-model-v1' // kept by shruti-worker.js — never delete it here
var SHELL = [
  './',
  './index.html',
  './shruti-worker.js',
  './capture-worklet.js',
  './needle/needle.js',
  './needle/needle.wasm',
]

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      return Promise.allSettled(SHELL.map(function (u) { return cache.add(u) }))
    }).then(function () { return self.skipWaiting() })
  )
})

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys
        .filter(function (k) { return k !== SHELL_CACHE && k !== MODEL_CACHE })
        .map(function (k) { return caches.delete(k) }))
    }).then(function () { return self.clients.claim() })
  )
})

self.addEventListener('fetch', function (e) {
  var req = e.request
  if (req.method !== 'GET') return
  var url = new URL(req.url)
  if (url.origin !== self.location.origin) return // never touch cross-origin requests (e.g. the HF model fetch)
  if (url.pathname.indexOf('/model/') !== -1) return // the worker caches the model itself

  if (req.mode === 'navigate') {
    // network-first for the page, cached copy when offline
    e.respondWith(
      fetch(req).then(function (res) {
        if (res.ok) {
          var copy = res.clone()
          caches.open(SHELL_CACHE).then(function (c) { c.put('./index.html', copy) })
        }
        return res
      }).catch(function () {
        return caches.match('./index.html', { cacheName: SHELL_CACHE })
      })
    )
    return
  }

  // cache-first for the app shell
  e.respondWith(
    caches.match(req, { cacheName: SHELL_CACHE }).then(function (hit) {
      if (hit) return hit
      return fetch(req).then(function (res) {
        if (res.ok) {
          var copy = res.clone()
          caches.open(SHELL_CACHE).then(function (c) { c.put(req, copy) })
        }
        return res
      })
    })
  )
})