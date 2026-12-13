const CACHE_NAME = "session-study-shell-v2";
const APP_SHELL = [
  "/",
  "/manifest.webmanifest",
  "/icons/app-icon-192.png",
  "/icons/app-icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const pageResponse = await fetch("/");
      if (!pageResponse.ok) throw new Error(`Не удалось загрузить оболочку приложения: ${pageResponse.status}`);

      const pageHtml = await pageResponse.clone().text();
      await cache.put("/", pageResponse);

      const assetUrls = Array.from(pageHtml.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/g))
        .map(([, assetPath]) => new URL(assetPath, self.location.origin))
        .filter((assetUrl) => assetUrl.origin === self.location.origin)
        .map((assetUrl) => assetUrl.href);

      await cache.addAll([...new Set([...APP_SHELL.slice(1), ...assetUrls])]);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((cacheName) => cacheName.startsWith("session-study-") && cacheName !== CACHE_NAME)
            .map((cacheName) => caches.delete(cacheName)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const requestUrl = new URL(request.url);

  if (request.method !== "GET" || requestUrl.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          try {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, response.clone());
          } catch (error) {
            console.error("Не удалось сохранить ресурс для офлайн-доступа:", error);
          }
        }
        return response;
      } catch (error) {
        const cachedResponse = await caches.match(request);
        if (cachedResponse) return cachedResponse;

        if (request.mode === "navigate") {
          const appShell = await caches.match("/");
          if (appShell) return appShell;
        }

        throw error;
      }
    })(),
  );
});
