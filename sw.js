"use strict";

const scope = self.registration.scope;
const cachePrefix = `emp-study-tracker:${scope}:`;
const RELEASE = 8;
const ASSET_HASHES = null;
const cacheName = `${cachePrefix}v${RELEASE}`;
const home = new URL("index.html", scope).href;
const assets = [
  "index.html",
  "checklist.js",
  "theme.js",
  "exam-timings.js",
  "app.js",
  "timeline.js",
  "marks-presets.js",
  "marks-rules.js",
  "marks-ui.js",
  "assets/share-preview.png",
  "year-3-checklist.pdf",
  "urogenital-final-checklist.pdf",
  "style.css",
  "icon.svg",
  "assets/dm-sans.woff2",
  "assets/instrument-serif.woff2"
].map(path => new URL(path, scope).href);
const assetSet = new Set(assets);

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    if (ASSET_HASHES) {
      const files = await Promise.all(Object.entries(ASSET_HASHES).map(async ([path, expected]) => {
        const url = new URL(path, scope);
        const key = url.href;
        url.searchParams.set("release", RELEASE);
        const response = await fetch(url, { cache: "reload" });
        if (!response.ok) throw new Error(`Release file unavailable: ${path}`);
        const digest = await crypto.subtle.digest("SHA-256", await response.clone().arrayBuffer());
        const actual = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
        if (actual !== expected) throw new Error(`Release file does not match: ${path}`);
        return [key, response];
      }));
      for (const [key, response] of files) await cache.put(key, response);
    } else {
      await cache.addAll(assets.map(url => new Request(url, { cache: "reload" })));
    }
    // Activate after the complete snapshot is ready, even with old tabs open.
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(cachePrefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", event => {
  if (event.data === "tracker-release") event.source?.postMessage({ type: "tracker-release", release: RELEASE });
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  url.search = "";
  url.hash = "";
  const isHome = request.mode === "navigate" && (url.href === scope || url.href === home);
  if (!isHome && !assetSet.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(isHome ? home : url.href) ?? fetch(request);
  })());
});
