// Kreuzwort, Wortsuche, Wortraten, Kronen, Sonne und Mond: erzeugen
import { rng } from './gen.js'; import { WORTE, ALLE, FUENF, KNIFF } from './worte.js'
const misch = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a }
export const ABC = ' ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ'
// Zwei Woerter passen nicht zusammen, wenn eins im anderen steckt oder in dessen Frage vorkommt
const FR = new Map(ALLE.map(([w, f]) => [w, f.toUpperCase()])), KF = new Map([...FR].map(([w, f]) => [w, KNIFF.get(w)?.toUpperCase() || f])), stoert = (a, b, F) => a.includes(b) || b.includes(a) || F.get(a).includes(b) || F.get(b).includes(a)
const mische = (s, a) => misch(a, rng(s))
// nr: Tag. Jeder Tag bekommt ein anderes Stueck der Liste, so kommt ein Wort fruehestens nach vier Tagen wieder. ohne: diese Woerter nicht
export function kreuz(seed, art, th, nr, ohne = []) {
  const r = rng(seed + 'kreuz'), max = { leicht: 6, mittel: 8, schwer: 10 }[art], B = 9, H = 9, alle = (th ? WORTE[th] : mische('kreuzworte', ALLE)).map(x => x[0]).filter(w => w.length < 9 && !ohne.includes(w)), s0 = nr === undefined ? 0 : ((nr * 75) % alle.length + alle.length) % alle.length, liste = art === 'schwer' && !th ? alle.filter(w => KNIFF.has(w)) : nr === undefined ? alle : [...alle, ...alle].slice(s0, s0 + 75); let best = null
  for (let v = 0; v < 50; v++) {
    const g = new Map(), W = [], ws = misch(liste, r), at = (x, y) => g.get(y * 40 + x); let x0 = 0, x1 = 0, y0 = 0, y1 = 0
    const passt = (w, x, y, d) => { const dx = d ? 0 : 1, dy = d ? 1 : 0, ex = x + dx * (w.length - 1), ey = y + dy * (w.length - 1); if (x < 0 || y < 0 || Math.max(x1, ex) - Math.min(x0, x) >= B || Math.max(y1, ey) - Math.min(y0, y) >= H || at(x - dx, y - dy) || at(ex + dx, ey + dy)) return -1; let k = 0; for (let i = 0; i < w.length; i++) { const X = x + dx * i, Y = y + dy * i, c = at(X, Y); if (c) { if (c !== w[i]) return -1; k++ } else if (at(X + dy, Y + dx) || at(X - dy, Y - dx)) return -1 } return k === w.length ? -1 : k }
    const setz = (w, x, y, d) => { for (let i = 0; i < w.length; i++) g.set((y + (d ? i : 0)) * 40 + x + (d ? 0 : i), w[i]); W.push([x, y, d, w]); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, d ? x : x + w.length - 1); y1 = Math.max(y1, d ? y + w.length - 1 : y) }
    const e = ws.findIndex(w => w.length > 4 && w.length < 9), erst = ws.splice(e, 1)[0]; x0 = x1 = 12; y0 = y1 = 12; setz(erst, 12, 12, 0)
    for (let q = 0; q < 2 && W.length < max; q++) for (const w of ws) { if (W.length >= max) break; if (W.some(z => stoert(z[3], w, art === 'schwer' ? KF : FR))) continue; let b = null; for (const [c, z] of g) for (let i = 0; i < w.length; i++) if (w[i] === z) for (const d of [0, 1]) { const x = c % 40 - (d ? 0 : i), y = (c / 40 | 0) - (d ? i : 0), k = passt(w, x, y, d); if (k > 0 && (!b || k + r() * .5 > b.k)) b = { k, x, y, d } } if (b) setz(w, b.x, b.y, b.d) }
    const kr = W.reduce((a, w) => a + w[3].length, 0) - g.size, wert = W.length * 10 + kr * 4 - Math.abs((x1 - x0) - (y1 - y0)); if (!best || wert > best.wert) best = { wert, w: x1 - x0 + 1, h: y1 - y0 + 1, W: W.map(([x, y, d, w]) => [(y - y0) * (x1 - x0 + 1) + x - x0, d, w]) }
  }
  best.W.sort((a, b) => a[0] - b[0] || a[1] - b[1]); return { w: best.w, h: best.h, W: best.W, ...(art === 'leicht' ? { vor: 1 } : art === 'schwer' ? { k: 1 } : {}), ...(th ? { th } : {}) }
}
export function suche(seed, art, th, ohne = []) {
  const r = rng(seed + 'suche'), w = { leicht: 7, mittel: 8, schwer: 9 }[art], anz = { leicht: 5, mittel: 6, schwer: 8 }[art], R = { leicht: [1, w], mittel: [1, w, w + 1, 1 - w], schwer: [1, w, w + 1, 1 - w, -1, -w, -w - 1, w - 1] }[art], tab = th ? WORTE[th].filter(x => !ohne.includes(x[0])) : WORTE[Object.keys(WORTE)[r() * 8 | 0]]
  for (;;) { const b = Array(w * w).fill(''), W = []; for (const [wort] of misch(tab, r).filter(x => x[0].length > 3 && x[0].length <= w - (art === 'leicht' ? 1 : 0))) { if (W.length === anz) break; if (W.some(z => z[0].includes(wort) || wort.includes(z[0]))) continue
      const m = []; for (let i = 0; i < w * w; i++) for (const d of R) { const dy = Math.round(d / w), dx = d - dy * w, x = i % w + dx * (wort.length - 1), y = (i / w | 0) + dy * (wort.length - 1); if (x < 0 || y < 0 || x >= w || y >= w) continue; let ok = true, k = 0; for (let j = 0; ok && j < wort.length; j++) { const c = b[i + d * j]; if (c) { ok = c === wort[j]; k++ } } if (ok && k < wort.length) m.push([i, d, k + r()]) }
      if (!m.length) continue; m.sort((p, q) => q[2] - p[2]); const [i, d] = m[r() * Math.min(m.length, 12) | 0]; for (let j = 0; j < wort.length; j++) b[i + d * j] = wort[j]; W.push([wort, i, d]) }
    if (W.length < anz) continue; const F = 'EEENNNIIRRSSTTAAADDHHUULLCGMOBWFKZ'; for (let i = 0; i < b.length; i++) b[i] ||= F[r() * F.length | 0]
    if (W.every(([x]) => zaehl(b.join(''), w, x) === 1)) return { w, h: w, b: b.join(''), W } }
}
export function zaehl(b, w, wort) { let n = 0; for (let i = 0; i < b.length; i++) if (b[i] === wort[0]) for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if (dx || dy) { let j = 0; for (; j < wort.length; j++) { const x = i % w + dx * j, y = (i / w | 0) + dy * j; if (x < 0 || y < 0 || x >= w || y >= b.length / w || b[y * w + x] !== wort[j]) break } if (j === wort.length) n++ } return n }
export const ZIELE = [...new Set([...ALLE.map(x => x[0]).filter(w => w.length === 5), ...FUENF])]
// nr: Tag. Feste gemischte Reihenfolge, jedes Wort kommt erst wieder, wenn alle dran waren
export function wort(seed, art, th, nr, ohne = []) { const r = rng(seed + 'wort'), l = th ? WORTE[th].map(x => x[0]).filter(w => w.length === 5 && !ohne.includes(w)) : ZIELE; return { s: nr === undefined ? l[r() * l.length | 0] : mische('ziele', l)[(nr % l.length + l.length) % l.length], a: art } }
// Kronen: je Zeile, Spalte und Land eine, keine beruehrt eine andere. Liefert bis zu max Loesungen
export function kronenLoesen(g, w, max = 2) { const aus = [], c = []; const geh = (y, sp, la) => { if (aus.length >= max) return; if (y === w) { aus.push(c.slice()); return } for (let x = 0; x < w; x++) { const a = g[y * w + x]; if (sp >> x & 1 || la >> a & 1 || (y && Math.abs(c[y - 1] - x) < 2)) continue; c[y] = x; geh(y + 1, sp | 1 << x, la | 1 << a) } }; geh(0, 0, 0); return aus }
// Nur Raetsel, die ganz ohne Raten gehen
const kronenGeht = (g, w, c, art) => { const q = { w, g, l: g.map((_, i) => c[i / w | 0] === i % w ? 2 : 0) }, e = Array(w * w).fill(0); let n = 0; while (e.filter(x => x === 2).length < w) { const s = kronenSchritt(q, e); if (!s.s) return false; if (s.s === 3) n++; s.tu(e) } return art === 'schwer' || !n }
// Kronen: der naechste sichere Schritt mit Grund. s: 1 letztes Feld, 2 sperrt alles, 3 mehrere Laender teilen sich Reihen, 0 nicht begruendbar
export function kronenSchritt(q, e) { // offen: Felder, auf denen noch eine Krone stehen kann
  const w = q.w, K = e.map((x, i) => x === 2 ? i : -1).filter(i => i >= 0), stoert = (a, b) => a !== b && (a % w === b % w || (a / w | 0) === (b / w | 0) || q.g[a] === q.g[b] || (Math.abs(a % w - b % w) < 2 && Math.abs((a / w | 0) - (b / w | 0)) < 2)), offen = e.map((x, i) => !x && !K.some(k => stoert(k, i)))
  const H = [], da = q.sym ? 'Dieses Feld ist sicher' : 'Hier steht eine Krone'; for (let k = 0; k < w; k++) for (const [n, f] of [['diesem Land', i => q.g[i] === k], ['dieser Zeile', i => (i / w | 0) === k], ['dieser Spalte', i => i % w === k]]) { const F = e.map((_, i) => i).filter(f); if (!F.some(i => e[i] === 2)) H.push({ n, F, k, o: F.filter(i => offen[i]) }) }
  const eins = H.find(h => h.o.length === 1); if (eins) return { s: 1, h1: `Schau in ${eins.n}`, zeig: { haus: eins.F }, h2: da, t2: 'Alle anderen Felder dort fallen weg.', zeig2: { haus: [eins.o[0]] }, tu: n => { n[eins.o[0]] = 2 } }
  for (const h of H.sort((a, b) => a.o.length - b.o.length)) { const x = e.map((_, i) => i).filter(i => offen[i] && !h.F.includes(i) && h.o.every(j => stoert(i, j))); if (x.length) return { s: 2, h1: `Schau in ${h.n}`, zeig: { haus: h.F }, h2: x.length === 1 ? 'Dieses Feld bleibt leer' : 'Diese Felder bleiben leer', t2: q.sym ? `Sonst wäre in ${h.n} alles gesperrt.` : `Sonst bliebe in ${h.n} kein Platz für eine Krone.`, zeig2: { haus: h.F }, tu: n => { x.forEach(i => { n[i] = 1 }) } } }
  const art = n => H.filter(h => h.n === n), W = ['', '', 'zwei', 'drei'], M = { 'diesem Land': 'Länder', 'dieser Zeile': 'Zeilen', 'dieser Spalte': 'Spalten' }
  for (const z of [2, 3]) for (const [a, b] of [['diesem Land', 'dieser Zeile'], ['diesem Land', 'dieser Spalte'], ['dieser Zeile', 'diesem Land'], ['dieser Spalte', 'diesem Land']]) {
    const A = art(a), B = art(b), T = A.map(h => B.reduce((m, y, k) => h.o.some(i => y.F.includes(i)) ? m | 1 << k : m, 0)), wahl = (ab, L, m) => { let n = 0; for (let x = m; x; x &= x - 1) n++; if (n > z) return null; if (L.length === z) { const O = new Set(L.flatMap(k => A[k].o)), x = B.flatMap((y, k) => m >> k & 1 ? y.o.filter(i => !O.has(i)) : []); return x.length ? { x, O: [...O] } : null } for (let k = ab; k < A.length; k++) { const r = wahl(k + 1, [...L, k], m | T[k]); if (r) return r } return null }, r = wahl(0, [], 0)
    if (r) return { s: 3, h1: `${W[z][0].toUpperCase() + W[z].slice(1)} ${M[a]} teilen sich ${W[z]} ${M[b]}`, zeig: { haus: r.O }, h2: r.x.length === 1 ? 'Dieses Feld bleibt leer' : 'Diese Felder bleiben leer', t2: `Die ${W[z]} ${M[b]} sind damit vergeben.`, zeig2: { haus: r.x }, tu: n => { r.x.forEach(i => { n[i] = 1 }) } }
  }
  const i = q.l.findIndex((x, i) => x === 2 && e[i] !== 2), F = e.map((_, j) => j).filter(j => q.g[j] === q.g[i]); return { s: 0, h1: 'Schau in diesem Land', zeig: { haus: F }, h2: da, zeig2: { haus: [i] }, tu: n => { n[i] = 2 } }
}
export function kronen(seed, art, th) {
  const w = { leicht: 6, mittel: 7, schwer: 8 }[art], n = w * w, nb = i => [i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w].filter(j => j >= 0 && j < n)
  for (let v = 0; ; v++) { const r = rng(`${seed}kronen${v}`), alle = []; const c = []; const geh = y => { if (y === w) return true; for (const x of misch([...Array(w).keys()], r)) if (!c.slice(0, y).includes(x) && !(y && Math.abs(c[y - 1] - x) < 2)) { c[y] = x; if (geh(y + 1)) return true } c.length = y; return false }; geh(0)
    const g = Array(n).fill(-1); c.forEach((x, y) => { g[y * w + x] = y }); for (let frei = n - w; frei;) { const i = r() * n | 0; if (g[i] >= 0) continue; const m = nb(i).filter(j => g[j] >= 0); if (!m.length) continue; g[i] = g[m[r() * m.length | 0]]; frei-- }
    const fest = i => c[i / w | 0] === i % w, ganz = a => { const m = g.map((x, i) => x === a ? i : -1).filter(i => i >= 0), da = new Set([m[0]]), q = [m[0]]; while (q.length) for (const j of nb(q.pop())) if (g[j] === a && !da.has(j)) { da.add(j); q.push(j) } return da.size === m.length }
    for (let k = 0; k < 160; k++) { const L = kronenLoesen(g, w, 3), an = L.filter(l => l.some((x, y) => x !== c[y])); if (!an.length) { if (!kronenGeht(g, w, c, art)) break; return { w, g: g.map(x => x.toString(36)).join(''), l: c.join(''), ...(th ? { th } : {}) } }
      const l = an[r() * an.length | 0], z = misch(l.map((x, y) => y * w + x).filter(i => !fest(i)), r); let ok = false; for (const i of z) { const alt = g[i]; for (const a of misch([...new Set(nb(i).map(j => g[j]))].filter(a => a !== alt), r)) { g[i] = a; if (ganz(alt) && ganz(a)) { ok = true; break } g[i] = alt } if (ok) break } if (!ok) break } }
}
// Sonne (1) und Mond (2): gleich viele je Reihe, nie drei gleiche nebeneinander. Naechster sicherer Schritt mit Grund
export function mondSchritt(v, w, tief) {
  const reihen = []; for (let k = 0; k < w; k++) { reihen.push([...Array(w)].map((_, j) => k * w + j)); reihen.push([...Array(w)].map((_, j) => j * w + k)) }
  for (const R of reihen) for (let j = 0; j < w - 2; j++) { const [a, b, c] = [R[j], R[j + 1], R[j + 2]]; for (const [p, q, z] of [[a, b, c], [b, c, a], [a, c, b]]) if (v[p] && v[p] === v[q] && !v[z]) return { i: z, d: 3 - v[p], g: 'drei', R: [p, q] } }
  for (const R of reihen) for (const d of [1, 2]) if (R.filter(i => v[i] === d).length === w / 2) { const i = R.find(i => !v[i]); if (i !== undefined) return { i, d: 3 - d, g: 'voll', R } }
  if (tief) for (const R of reihen) { const f = R.filter(i => !v[i]); if (!f.length) continue; const m = f.map(() => 0), z = R.map(i => v[i]), geh = j => { while (j < w && z[j]) j++; if (j >= w) { if (z.filter(x => x === 1).length !== w / 2) return; for (let k = 0; k < w - 2; k++) if (z[k] === z[k + 1] && z[k] === z[k + 2]) return; f.forEach((i, k) => { m[k] |= z[R.indexOf(i)] }); return } for (const d of [1, 2]) { z[j] = d; geh(j + 1) } z[j] = 0 }; geh(0); const k = m.findIndex(x => x === 1 || x === 2); if (k >= 0) return { i: f[k], d: m[k], g: 'reihe', R } }
  return null
}
export function mond(seed, art, th) {
  for (let k = 0; ; k++) { const r = rng(seed + 'mond' + (k || '')), w = art === 'schwer' ? 8 : 6, tief = art !== 'leicht', l = Array(w * w).fill(0), ok = (i, d) => { const x = i % w, y = i / w | 0; if (x > 1 && l[i - 1] === d && l[i - 2] === d) return false; if (y > 1 && l[i - w] === d && l[i - 2 * w] === d) return false; let a = 0, b = 0; for (let k = 0; k < x; k++) if (l[y * w + k] === d) a++; for (let k = 0; k < y; k++) if (l[k * w + x] === d) b++; return a < w / 2 && b < w / 2 }
  const geh = i => { if (i === w * w) return true; for (const d of r() < .5 ? [1, 2] : [2, 1]) if (ok(i, d)) { l[i] = d; if (geh(i + 1)) return true; l[i] = 0 } return false }; geh(0)
  const v = l.slice(), geht = () => { const t = v.slice(); for (let s; (s = mondSchritt(t, w, tief));) t[s.i] = s.d; return t.every(x => x) }; let rest = w * w, mind = { leicht: 12, mittel: 0, schwer: 0 }[art]; for (const i of misch([...l.keys()], r)) { if (rest <= mind) break; v[i] = 0; if (geht()) rest--; else v[i] = l[i] }
  const t = v.slice(); let tiefe = 0; for (let s; (s = mondSchritt(t, w, tief));) { t[s.i] = s.d; if (s.g === 'reihe') tiefe++ } if (tiefe < { leicht: 0, mittel: 1, schwer: 4 }[art]) continue
  return { w, v: v.join(''), l: l.join(''), ...(th ? { th } : {}) } }
}
