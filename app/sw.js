// Offline spielen. Die Liste schreibt tools/release.mjs.
// <liste>
const APP = 'raetsel-8c7bd8f5fe', NR = 7
const FILES = ["./","LICENSES.txt","arbeit.js","artikel.js","bilder.js","bretter.js","farben.js","fonts/figtree-latin-wght-normal.woff2","fonts/manufacturing-consent-latin-400-normal.woff2","fonts/newsreader-latin-wght-italic.woff2","fonts/newsreader-latin-wght-normal.woff2","gen.js","hefte.js","icons/blatt-192.png","icons/blatt-512.png","icons/fuchs-192.png","icons/fuchs-512.png","icons/geist-192.png","icons/geist-512.png","icons/herz-192.png","icons/herz-512.png","icons/katze-192.png","icons/katze-512.png","icons/leitung-192.png","icons/leitung-512.png","icons/neun-192.png","icons/neun-512.png","icons/raster-192.png","icons/raster-512.png","icons/sieben-192.png","icons/sieben-512.png","icons/stein-192.png","icons/stein-512.png","icons/stift-192.png","icons/stift-512.png","icons/tectonic-192.png","icons/tectonic-512.png","icons/weg-192.png","icons/weg-512.png","konto.js","kreise.js","main.js","manifest.webmanifest","neue.js","raetsel.js","sichern.js","sound.js","style.css","symbol.js","tipp.js","version.js","woerter.js","worte.js"]
// </liste>
const mine = k => k.startsWith('raetsel-') // der Zwischenspeicher gehoert der ganzen Adresse, andere Apps nicht anfassen
addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())))
// Eine neue Fassung gilt ab dem naechsten Oeffnen. Die offene Seite hat schon alles geladen und laeuft ungestoert weiter
addEventListener('message', e => { if (e.data === 'jetzt') skipWaiting() }) // „Aktualisieren“ unter „Über die App“
addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => mine(k) && k !== APP).map(k => caches.delete(k)))).then(() => clients.claim())))
// Selbst gewaehltes Symbol und eigener Name (symbol.js)
async function manifest(q) {
  const f = 'manifest.webmanifest', m = await (await (await caches.open(APP)).match(f) || await fetch(f)).json(), k = q.get('symbol'), n = (q.get('name') || '').slice(0, 14)
  if (n) m.name = m.short_name = n
  const farbe = { gruen: '#1d3b33', blaugrau: '#202329', petrol: '#12343f', morgen: '#f4f1ea', lachs: '#f8e3d3', sepia: '#e6d8bb', abend: '#141413' }[q.get('farbe')]; if (farbe) m.theme_color = m.background_color = farbe
  if (/^[a-z]+$/.test(k) && FILES.includes(`icons/${k}-512.png`)) m.icons = ['any', 'maskable'].flatMap(purpose => [192, 512].map(g => ({ src: `icons/${k}-${g}.png`, sizes: `${g}x${g}`, type: 'image/png', purpose })))
  return new Response(JSON.stringify(m), { headers: { 'content-type': 'application/manifest+json' } })
}
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return
  if (u.pathname.endsWith('/manifest.webmanifest') && u.search) return e.respondWith(manifest(u.searchParams).catch(() => fetch(e.request)))
  e.respondWith(caches.open(APP).then(async c => await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('./')) || fetch(e.request)))
})
