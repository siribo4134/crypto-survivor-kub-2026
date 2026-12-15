import { defineConfig } from "vite";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export default defineConfig({
  plugins: [
    {
      name: "offline-practice",
      generateBundle(_, bundle) {
        const paths = [
          "/",
          "/mark.svg",
          ...Object.values(bundle)
            .filter((file) => /\.(js|css|svg|png|woff2?)$/.test(file.fileName))
            .map((file) => "/" + file.fileName)
            .sort(),
        ];
        const cache =
          "crypto-survivor-practice-" +
          createHash("sha256")
            .update(paths.join("|"))
            .update(readFileSync("index.html"))
            .update(readFileSync("public/mark.svg"))
            .digest("hex")
            .slice(0, 16);
        this.emitFile({
          type: "asset",
          fileName: "sw.js",
          source: `
const cache = ${JSON.stringify(cache)}, paths = ${JSON.stringify(paths)};
self.addEventListener('install', event => event.waitUntil(caches.open(cache).then(c => c.addAll(paths)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('crypto-survivor-practice-') && k !== cache).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
 const url = new URL(event.request.url);
 if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
 const key = event.request.mode === 'navigate' ? '/' : url.pathname;
 if (paths.includes(key)) event.respondWith(caches.open(cache).then(async c => (await c.match(key)) || fetch(event.request)));
});`,
        });
      },
    },
  ],
});
