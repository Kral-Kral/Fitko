// =====================================================================
// TRÉNINKOVÝ DENÍK - OFFLINE SPUŠTĚNÍ
// Tento soubor patří na GitHub vedle index.html (do stejné složky).
// Uloží aplikaci do telefonu, takže se otevře i bez signálu.
// Když je signál, vždy se stáhne nejnovější verze z GitHubu.
// =====================================================================

const CACHE_NAME = "treninkovy-denik-v1";
const APP_FILES = ["./", "./index.html"];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_FILES))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys()
            .then(names => Promise.all(names.filter(n => n !== CACHE_NAME).map(n => caches.delete(n))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", event => {
    const request = event.request;
    // Jen soubory aplikace z GitHubu. Google Tabulky a Spotify se neukládají.
    if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

    event.respondWith(
        fetch(request)
            .then(response => {
                if (response && response.ok) {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
                }
                return response;
            })
            .catch(() =>
                caches.match(request, { ignoreSearch: true })
                    .then(cached => cached || caches.match("./index.html"))
            )
    );
});
