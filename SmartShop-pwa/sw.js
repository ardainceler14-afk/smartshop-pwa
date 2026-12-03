const CACHE = "smartshop-v2";

const FILES = [
    "./",
    "./index.html",
    "./recipes.html",
    "./css/style.css",
    "./js/app.js",
    "./js/recipes.js",
    "./manifest.json",
    "./icons/icon-192.png",
    "./icons/icon-512.png"
];


// Kurulum
self.addEventListener("install", event => {

    event.waitUntil(
        caches.open(CACHE).then(cache => {
            return cache.addAll(FILES);
        })
    );

    self.skipWaiting();
});


// Eski önbellekleri silme
self.addEventListener("activate", event => {

    event.waitUntil(
        caches.keys().then(keys => {

            return Promise.all(
                keys
                    .filter(key => key !== CACHE)
                    .map(key => caches.delete(key))
            );

        })
    );

    self.clients.claim();
});


// İstekleri önbelleğe alma
self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") {
        return;
    }

    let url = new URL(event.request.url);

    if (
        url.origin === location.origin ||
        url.hostname === "dummyjson.com"
    ) {

        event.respondWith(

            fetch(event.request)

                .then(response => {

                    let copy = response.clone();

                    caches.open(CACHE).then(cache => {
                        cache.put(event.request, copy);
                    });

                    return response;
                })

                .catch(() => {
                    return caches.match(event.request);
                })

        );
    }
});