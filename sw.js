/* Service Worker for 立ち退きません！ ～地下のわけあり荘～ (GitHub Pages subdirectory safe) */
'use strict';

/* PWA_MANIFEST_START */
const APP_ID = "wakeari-sou";
const CACHE_PREFIX = "wakeari-sou-";
const APP_VERSION = "1.0.0-958d6a101e";
const CORE_ASSETS = [
  "./",
  "./assets/buttons/button_normal_a.png",
  "./assets/buttons/button_pressed_a.png",
  "./assets/buttons/button_selected_a.png",
  "./assets/characters/bibirine.png",
  "./assets/characters/dosunga.png",
  "./assets/characters/mayoimo.png",
  "./assets/characters/mieppa.png",
  "./assets/characters/pakuzo.png",
  "./assets/characters/pikapikari.png",
  "./assets/effects/effect_alert.png",
  "./assets/effects/effect_attack.png",
  "./assets/effects/effect_dig.png",
  "./assets/effects/effect_sleep.png",
  "./assets/enemies/enemy_gen.png",
  "./assets/enemies/enemy_gonda.png",
  "./assets/enemies/enemy_hakari.png",
  "./assets/enemies/enemy_hanko.png",
  "./assets/enemies/enemy_tachibana.png",
  "./assets/enemies/enemy_yoshida.png",
  "./assets/hero/character_moguru(1).png",
  "./assets/icons/icon_bedrock_break.png",
  "./assets/icons/icon_dig.png",
  "./assets/icons/icon_fill.png",
  "./assets/icons/icon_money.png",
  "./assets/icons/icon_move_out.png",
  "./assets/icons/icon_moving.png",
  "./assets/icons/icon_noise.png",
  "./assets/icons/icon_pause.png",
  "./assets/icons/icon_remove_equipment.png",
  "./assets/icons/icon_resident.png",
  "./assets/icons/icon_room.png",
  "./assets/icons/icon_spike.png",
  "./assets/pwa/apple-touch-icon.png",
  "./assets/pwa/icon-192.png",
  "./assets/pwa/icon-512.png",
  "./assets/pwa/icon-maskable-512.png",
  "./assets/rooms/room_bibirinu_empty_v2.webp",
  "./assets/rooms/room_dosunga_empty.webp",
  "./assets/rooms/room_mayoimo.webp",
  "./assets/rooms/room_mieppa.webp",
  "./assets/rooms/room_pakuzo_empty_v3.webp",
  "./assets/rooms/room_pikapikari.webp",
  "./assets/tiles/tile_bedrock.png",
  "./assets/tiles/tile_entrance(1).png",
  "./assets/tiles/tile_floor(1).png",
  "./assets/tiles/tile_office(1).png",
  "./assets/tiles/tile_room(1).png",
  "./assets/tiles/tile_wall(1).png",
  "./assets/tiles/tile_wall(3).png",
  "./assets/traps/trap_fake_sign.png",
  "./assets/traps/trap_haunted_tv.png",
  "./assets/traps/trap_lunchbox.png",
  "./assets/traps/trap_noise.png",
  "./assets/traps/trap_pitfall.png",
  "./assets/traps/trap_spike.png",
  "./assets/traps/trap_sticky.png",
  "./assets/ui/ui_base.png.webp",
  "./assets/ui/ui_bottom_bar_v5.webp",
  "./assets/ui/ui_bottom_bar_v7.webp",
  "./assets/ui/ui_bottom_bar.webp",
  "./assets/ui/ui_dialogue_box.webp",
  "./assets/ui/ui_header_v5.webp",
  "./assets/ui/ui_header.webp",
  "./assets/ui/ui_map_frame.webp",
  "./assets/ui/ui_side_panel_v9.webp",
  "./assets/ui/ui_side_panel.webp",
  "./audio.css",
  "./audio.js",
  "./autosave.css",
  "./autosave.js",
  "./bottom-bar.css",
  "./composition-v22.css",
  "./composition-v47.css",
  "./composition-v49.css",
  "./composition-v52.css",
  "./desktop-game.html",
  "./effects.css",
  "./game.html",
  "./game.js",
  "./guide.css",
  "./guide.js",
  "./index.html",
  "./last-mile.css",
  "./layout-fix.css",
  "./layout-v5.css",
  "./manifest.webmanifest",
  "./maze-ai.js",
  "./new-ui-skins.css",
  "./pwa-manager.js",
  "./refresh.css",
  "./responsive-shell.js",
  "./side-panel-v3.css",
  "./story.css",
  "./story.js",
  "./strategy.css",
  "./style.css",
  "./tight-ui.css",
  "./viewport-density.css",
  "./viewport-shell.css",
  "./viewport-shell.js",
  "./whole-canvas-touch.js",
  "./whole-canvas.js"
];
const MEDIA_ASSETS = [
  "./assets/story/story_01_opening.webp",
  "./assets/story/story_02_dosunga.webp",
  "./assets/story/story_03.webp",
  "./assets/story/story_04.webp",
  "./assets/story/story_05.webp",
  "./assets/story/story_06_pikapikari.webp",
  "./assets/story/story_07.webp",
  "./assets/story/story_08_gonda.webp",
  "./assets/story/story_09_mieppa.webp",
  "./assets/story/story_10.webp",
  "./assets/story/story_11.webp",
  "./assets/story/story_12_mayoimo.webp",
  "./assets/story/story_13.webp",
  "./assets/story/story_14_tachibana.webp",
  "./assets/story/story_15_finalbattle.webp",
  "./assets/story/story_ending.webp"
];
/* PWA_MANIFEST_END */

const CORE_CACHE = `${CACHE_PREFIX}core-${APP_VERSION}`;
const MEDIA_CACHE = `${CACHE_PREFIX}media-${APP_VERSION}`;

function scopeBaseUrl() {
  return self.registration ? self.registration.scope : new URL('./', self.location.href).href;
}

function toScopedUrl(relativePath) {
  return new URL(relativePath, scopeBaseUrl()).href;
}

function isInGameScope(url) {
  return url.origin === self.location.origin && url.href.startsWith(scopeBaseUrl());
}

function isBypassPath(pathname) {
  return pathname.endsWith('/pwa-version.json') || pathname.endsWith('/sw.js');
}

async function precacheCoreAtomically() {
  const cache = await caches.open(CORE_CACHE);
  const failed = [];
  // Fetch in small batches so mobile connections stay responsive
  const BATCH_SIZE = 8;
  for (let i = 0; i < CORE_ASSETS.length; i += BATCH_SIZE) {
    const slice = CORE_ASSETS.slice(i, i + BATCH_SIZE);
    await Promise.all(
      slice.map(async (relPath) => {
        const canonicalUrl = toScopedUrl(relPath);
        try {
          const req = new Request(canonicalUrl, { cache: 'reload' });
          const resp = await fetch(req);
          if (!resp || !resp.ok) {
            failed.push(`${relPath} (${resp ? resp.status : 'no-response'})`);
            return;
          }
          await cache.put(canonicalUrl, resp);
        } catch (err) {
          failed.push(`${relPath} (${err && err.message ? err.message : 'fetch-error'})`);
        }
      })
    );
  }
  if (failed.length > 0) {
    // Roll back incomplete cache so existing active version remains intact
    await caches.delete(CORE_CACHE).catch(() => {});
    throw new Error(`[${APP_ID}] Core precache failed (${failed.length}): ${failed.slice(0, 3).join(', ')}`);
  }
}

async function cleanupOwnOldCaches() {
  const keys = await caches.keys();
  await Promise.all(
    keys
      .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CORE_CACHE && key !== MEDIA_CACHE)
      .map((key) => caches.delete(key))
  );
}

let prefetchRunning = false;
async function prefetchOptionalMedia() {
  if (prefetchRunning || MEDIA_ASSETS.length === 0) return;
  prefetchRunning = true;
  try {
    // Respect tight device storage limits
    if (navigator.storage && typeof navigator.storage.estimate === 'function') {
      try {
        const est = await navigator.storage.estimate();
        if (est && typeof est.quota === 'number' && typeof est.usage === 'number') {
          const remaining = est.quota - est.usage;
          if (remaining < 25 * 1024 * 1024) {
            return;
          }
        }
      } catch {
        // ignore storage estimate errors
      }
    }

    const cache = await caches.open(MEDIA_CACHE);
    let cachedCount = 0;
    for (const relPath of MEDIA_ASSETS) {
      const canonicalUrl = toScopedUrl(relPath);
      const existing = await cache.match(canonicalUrl, { ignoreSearch: true });
      if (existing) {
        cachedCount++;
        continue;
      }
      try {
        const resp = await fetch(new Request(canonicalUrl, { cache: 'reload' }));
        if (resp && resp.ok && resp.type === 'basic') {
          await cache.put(canonicalUrl, resp);
          cachedCount++;
        }
      } catch {
        // Stop prefetching gently if offline or storage quota exceeded
        break;
      }
    }

    const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clientList) {
      client.postMessage({
        type: 'WAK_PWA_MEDIA_READY',
        version: APP_VERSION,
        cached: cachedCount,
        total: MEDIA_ASSETS.length
      });
    }
  } finally {
    prefetchRunning = false;
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheCoreAtomically());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await cleanupOwnOldCaches();
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'PREFETCH_MEDIA') {
    event.waitUntil(prefetchOptionalMedia());
    return;
  }

  if (data.type === 'GET_STATUS' && event.ports && event.ports[0]) {
    event.waitUntil(
      (async () => {
        let cachedMediaCount = 0;
        try {
          const mc = await caches.open(MEDIA_CACHE);
          const keys = await mc.keys();
          cachedMediaCount = keys.length;
        } catch {
          // ignore
        }
        event.ports[0].postMessage({
          appId: APP_ID,
          version: APP_VERSION,
          coreCount: CORE_ASSETS.length,
          mediaCount: MEDIA_ASSETS.length,
          cachedMediaCount
        });
      })()
    );
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (!isInGameScope(url)) return;

  // Always fetch version manifest and SW script directly from network
  if (isBypassPath(url.pathname)) {
    event.respondWith(
      fetch(req, { cache: 'no-store' }).catch(
        () =>
          new Response(JSON.stringify({ appId: APP_ID, version: APP_VERSION, offline: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
          })
      )
    );
    return;
  }

  event.respondWith(
    (async () => {
      const canonicalUrl = `${url.origin}${url.pathname}`;

      // 1. Version-locked Core Cache match (prevents code/asset version mismatch)
      const coreCache = await caches.open(CORE_CACHE);
      let cached = await coreCache.match(canonicalUrl, { ignoreSearch: true });
      if (!cached && req.mode === 'navigate' && url.pathname.endsWith('/')) {
        cached = await coreCache.match(toScopedUrl('./index.html'), { ignoreSearch: true });
      }
      if (cached) return cached;

      // 2. Version-locked Media/Runtime Cache match
      const mediaCache = await caches.open(MEDIA_CACHE);
      const cachedMedia = await mediaCache.match(canonicalUrl, { ignoreSearch: true });
      if (cachedMedia) return cachedMedia;

      // 3. Network fetch with graceful runtime caching and offline fallback
      try {
        const netResp = await fetch(req);
        if (netResp && netResp.ok && netResp.type === 'basic') {
          try {
            await mediaCache.put(canonicalUrl, netResp.clone());
          } catch {
            // Quota exceeded or opaque response: still serve live response
          }
        }
        return netResp;
      } catch {
        if (req.mode === 'navigate') {
          const fallback = await coreCache.match(toScopedUrl('./index.html'), { ignoreSearch: true });
          if (fallback) return fallback;
        }
        return new Response('Offline', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })()
  );
});
