// Welches Raetsel an welchem Tag, und was man zum Zeichnen und Pruefen braucht
import { rng, sudoku, tectonic, nono, hinweise } from './gen.js'; import { BILDER, lies, palette } from './bilder.js'; import { KREISE } from './kreise.js'; import * as N from './neue.js'; import { frage, KNIFF } from './worte.js'; import { heftVon, seiteVon } from './hefte.js'
export const TYPEN = { sudoku: 'Sudoku', tectonic: 'Tectonic', nono: 'Nonogramm', kreise: 'Schaltkreise', kreuz: 'Kreuzwort', suche: 'Wortsuche', wort: 'Wortraten', kronen: 'Kronen', mond: 'Halbmond' }, ARTEN = { leicht: 'Leicht', mittel: 'Mittel', schwer: 'Schwer' }, A3 = Object.keys(ARTEN)
const tagNr = d => Math.round((Date.parse(d + 'T00:00:00Z') - Date.UTC(2026, 11, 29)) / 864e5), mod = (a, n) => (a % n + n) % n
export const folge = (s, n) => { const r = rng(s), a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a }
const ORDNUNG = folge('bilder', 41) // neue Bilder kommen spaeter hinten dazu, damit alte Tage gleich bleiben
// Jeden Tag eine andere Mischung: eins leicht, eins mittel, eins schwer, eins nach Zufall
const ALT4 = ['sudoku', 'tectonic', 'nono', 'kreise'], NEU = folge('typen', 8).map(i => Object.keys(TYPEN)[i + 1])
// Sechs Raetsel am Tag: immer ein Sudoku, die anderen wechseln. Bis zum 28.12.2026 waren es vier feste
export function tagTypen(d) { const n = tagNr(d); if (n < 0) return ALT4; if (!n) return [...ALT4, 'kreuz', 'wort']; const w = [0, 1, 2, 3, 4].map(j => NEU[mod(n * 5 + j, 8)]); return Object.keys(TYPEN).filter(t => t === 'sudoku' || w.includes(t)) }
export const tagNummer = tagNr
export function artVon(d, typ) { const m = seiteVon(d); if (m) return m.s[1] || A3[BILDER[m.s[2]][1]]; if (typ === 'nono') return A3[BILDER[bildVon(d)[0]][1]]; const o = folge(d + 'art', 3); return A3[o[Math.max(0, tagTypen(d).filter(t => t !== 'nono').indexOf(typ)) % 3]] }
const bildVon = d => { const n = tagNr(d); return [ORDNUNG[mod(n, 41)], mod(Math.floor(n / 41), 2)] }
export const GROSS = { leicht: 5, mittel: 6, schwer: 8 }
const ohne = (n, letzt) => { let i; do i = Math.random() * n | 0; while (n > 1 && i === letzt); return i }
// Kleinste Beschreibung eines Raetsels, so wird es gespeichert. seed: Datum, oder null fuers freie Spiel
// Im Magazin kommt kein Wort zweimal vor
function heftWorte(typ, seed, art, m) {
  const t = m.h.w, id = k => `m${m.th}.${k}`, S = m.h.s; if (!t) return ohneThema(typ, seed, art, m); const a = S.findIndex(x => x[0] === 'kreuz'); if (m.i === a) return N.kreuz(seed, art, t); const o = N.kreuz(id(a), S[a][1], t).W.map(x => x[2])
  const b = S.findIndex(x => x[0] === 'suche'); if (m.i === b) return N.suche(seed, art, t, o); o.push(...N.suche(id(b), S[b][1], t, o).W.map(x => x[0]))
  const c = S.findIndex(x => x[0] === 'wort'); if (m.i === c) return N.wort(seed, art, t, undefined, o); o.push(N.wort(id(c), S[c][1], t, undefined, o).s); if (m.i < 10) return N.kreuz(seed, art, t, undefined, o)
  for (let i = c + 1; ; i++) { const [x, y] = S[i]; if (!WT.includes(x)) continue; const p = x === 'suche' ? N.suche(id(i), y, t, o) : N[x](id(i), y, t, undefined, o); if (i === m.i) return p; o.push(...(x === 'wort' ? [p.s] : p.W.map(z => x === 'kreuz' ? z[2] : z[0]))) }
}
// Gemischte schwere Raetsel: jedes Kreuzwort bekommt seinen eigenen Teil der kniffligen Fragen
const WT = ['kreuz', 'suche', 'wort']
function ohneThema(typ, seed, art, m) {
  if (typ !== 'kreuz') return N[typ](seed, art); const n = m.h.s.filter(x => x[0] === 'kreuz').length, j = m.h.s.slice(0, m.i).filter(x => x[0] === 'kreuz').length, K = [...KNIFF.keys()], o = folge('knifflig', K.length).filter((_, i) => i % n !== j).map(i => K[i]); return N.kreuz(seed, art, undefined, undefined, o)
}
export function neu(typ, art, seed, gross, letzt) {
  const m = seed && seiteVon(seed); if (m) { const p = typ === 'nono' ? { i: m.s[2], m: 0, f: 1 } : typ === 'kreise' ? { a: art, i: m.i < 10 && !m.h.k ? 20 + m.i : (m.h.k || m.h.k2) + m.i, m: m.h.jahr ? 5 : m.h.k ? 3 : 0 } : ['kreuz', 'suche', 'wort'].includes(typ) ? heftWorte(typ, seed, art, m) : N[typ] ? N[typ](seed, art, m.h.w) : neu(typ, art, 'heft' + seed); return m.h.w || m.h.sym ? { ...p, th: m.h.w } : p }
  if (N[typ]) return N[typ](seed ?? 'f' + Math.random(), art, undefined, seed && /^\d{4}-/.test(seed) ? tagNr(seed) : undefined)
  if (typ === 'sudoku') { const s = sudoku(seed ?? 'f' + Math.random(), art); return { v: s.v.join(''), l: s.l.join('') } }
  if (typ === 'tectonic') { const g = gross || GROSS[art], t = tectonic(seed ?? 'f' + Math.random(), g, g, art); return { w: g, v: t.v.join(''), l: t.l.join(''), g: t.g.map(x => x.toString(36)).join('') } }
  if (typ === 'nono') { if (seed) { const [i, m] = bildVon(seed); return { i, m, f: 1 } } const w = BILDER.map((b, i) => i).filter(i => i < 41 && A3[BILDER[i][1]] === art && i !== letzt); return { i: w[Math.random() * w.length | 0], m: Math.random() * 2 | 0, f: 1 } }
  const n = KREISE[art].length, k = seed ? tagNr(seed) : 0; return seed ? { a: art, i: folge('kreise' + art, 200)[mod(k, 200)], m: mod(Math.floor(k / 200), 8) } : { a: art, i: ohne(n, letzt), m: Math.random() * 8 | 0 }
}
const dreh = (i, w, m) => { let x = i % w, y = i / w | 0; if (m & 1) x = w - 1 - x; if (m & 2) y = w - 1 - y; if (m & 4) [x, y] = [y, x]; return y * w + x }
const memo = new Map()
export function bau(typ, p) {
  const key = typ + JSON.stringify(p); if (memo.has(key)) return memo.get(key); let q; const Z = (t, n, max) => { if (typeof t !== 'string' || t.length !== n) throw Error('Raetsel'); return [...t].map(c => { const z = parseInt(c, 36); if (!(z >= 0 && z <= max)) throw Error('Raetsel'); return z }) }
  if (typ === 'sudoku') q = { v: Z(p.v, 81, 9), l: Z(p.l, 81, 9), n: 9, w: 9, h: 9 }
  else if (typ === 'tectonic') { const w = p.w; if (![5, 6, 8].includes(w)) throw Error('Raetsel'); const g = Z(p.g, w * w, 35), H = []; g.forEach((a, i) => (H[a] ??= []).push(i)); const nb = g.map((a, i) => { const x = i % w, y = i / w | 0, o = new Set(H[a]); for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) if (x + b >= 0 && x + b < w && y + c >= 0 && y + c < w) o.add((y + c) * w + x + b); o.delete(i); return [...o] }); q = { v: Z(p.v, w * w, 5), l: Z(p.l, w * w, 5), g, H, nb, max: g.map(a => H[a].length), n: 5, w, h: w } }
  else if (typ === 'nono') { const B = BILDER[p.i], b = lies(B[2]).map(z => p.m ? z.reverse() : z); q = { b, l: b.flat(), name: B[0], pal: palette(B[2]), ...hinweise(b), w: 10, h: 10 } }
  else if (typ === 'kreuz') { const { w, h, W } = p; if (!(w > 2 && w < 10 && h > 2 && h < 10 && Array.isArray(W))) throw Error('Raetsel'); const l = Array(w * h).fill(0), nr = {}; let k = 0
    const worte = W.map(([i, d, t]) => { if (!(i >= 0) || !/^[A-ZÄÖÜ]{2,9}$/.test(t)) throw Error('Raetsel'); const F = [...t].map((c, j) => { const f = i + (d ? w : 1) * j; if (f >= w * h) throw Error('Raetsel'); l[f] = N.ABC.indexOf(c); return f }); return { d: d ? 1 : 0, F, nr: nr[i] ??= ++k, frage: frage(t, p.th, p.k) || '' } }); q = { w, h, l, v: l.map(() => 0), worte, nr, vor: p.vor } }
  else if (typ === 'suche') { const { w, b, W } = p; if (!(w > 5 && w < 11) || !/^[A-ZÄÖÜ]+$/.test(b) || b.length !== w * w) throw Error('Raetsel'); q = { w, h: w, b, worte: W.map(([t, i, d]) => { if (!/^[A-ZÄÖÜ]{3,10}$/.test(t)) throw Error('Raetsel'); return { t, F: [...t].map((_, j) => i + d * j) } }) } }
  else if (typ === 'wort') { if (!/^[A-ZÄÖÜ]{5}$/.test(p.s) || !ARTEN[p.a]) throw Error('Raetsel'); q = { w: 5, h: p.a === 'schwer' ? 5 : 6, l: [...p.s].map(c => N.ABC.indexOf(c)), s: p.s, a: p.a } }
  else if (typ === 'kronen') { const w = p.w; if (![6, 7, 8].includes(w)) throw Error('Raetsel'); const g = Z(p.g, w * w, w - 1), c = Z(p.l, w, w - 1); q = { w, h: w, g, v: g.map(() => 0), l: g.map((_, i) => c[i / w | 0] === i % w ? 2 : 0) } }
  else if (typ === 'mond') { const w = p.w; if (![6, 8].includes(w)) throw Error('Raetsel'); q = { w, h: w, v: Z(p.v, w * w, 2), l: Z(p.l, w * w, 2) } }
  else { const [w, x, t] = KREISE[p.a][p.i].split('|'), W = +w, R = { R: 1, L: -1, D: W, U: -W }, um = i => dreh(i, W, p.m & 7), wege = t.split(' ').map(s => { let i = parseInt(s.slice(0, 2), 36); return [um(i), ...[...s.slice(2)].map(c => um(i += R[c]))] }); q = { w: W, h: W, wege, X: (x.match(/../g) || []).map(s => um(parseInt(s, 36))) }; q.ende = Array(W * W).fill(-1); wege.forEach((m, i) => { q.ende[m[0]] = q.ende[m.at(-1)] = i }) }
  if (p.th) q.sym = heftVon(p.th)?.sym; if (memo.size > 60) memo.clear(); memo.set(key, q); return q
}
export const anderesWort = p => ({ ...N.wort('n' + Math.random(), p.a, p.th, undefined, [p.s]), ...(p.th ? { th: p.th } : {}) })
export const leer = (typ, q) => typ === 'suche' ? q.worte.map(() => 0) : typ === 'wort' ? [...Array(5 * q.h).fill(0), ...q.l.map((x, i) => q.a === 'leicht' && !i ? x : 0)] : typ === 'kreise' ? q.wege.map(() => []) : typ === 'kreuz' && q.vor ? q.l.map((x, i) => q.worte.some(w => w.F[0] === i) ? x : 0) : Array(q.w * q.h).fill(typ === 'nono' ? null : 0)
export const voll = (typ, q) => typ === 'suche' ? q.worte.map(() => 1) : typ === 'wort' ? [...q.l, ...Array(5 * q.h).fill(0)] : typ === 'kreise' ? q.wege.map(m => m.slice()) : q.l.map((x, i) => typ === 'nono' ? x : q.v[i] ? 0 : x)
export const verbunden = (q, m, i) => m.length > 2 && q.ende[m[0]] === i && q.ende[m.at(-1)] === i && m[0] !== m.at(-1)
export const zeilen = (q, e) => { let n = 0; while (n < q.h && e[n * 5]) n++; return n } // Wortraten: schon geratene Zeilen
export const begonnen = (typ, q, e, n) => typ === 'kreise' ? e.some(m => m.length) : typ === 'wort' ? !!e[0] : typ === 'kreuz' ? leer(typ, q).some((x, i) => x !== e[i]) : e.some(x => x !== null && x) || n.some(x => x)
export function geloest(typ, q, e) {
  if (typ === 'suche') return e.every(x => x)
  if (typ === 'wort') { const n = zeilen(q, e), da = k => q.l.every((x, i) => e[k + i] === x); return (n > 0 && da(n * 5 - 5)) || da(q.h * 5) }
  if (typ === 'kronen') return q.l.every((x, i) => (e[i] === 2) === (x === 2))
  if (typ === 'nono') return q.l.every((x, i) => (e[i] || 0) === x)
  if (typ === 'kreise') return e.every((m, i) => verbunden(q, m, i)) && e.reduce((a, m) => a + m.length, 0) === q.w * q.h - q.X.length
  return q.l.every((x, i) => (q.v[i] || e[i]) === x)
}
// Sofort rot wird nur, was nichts verraet: beim Halbmond Verstoesse gegen die Regeln, sonst falsche Kronen und Farben, aber keine falschen Kreuze. alle: fuer den Tipp
function verstoss(q, e) {
  const w = q.w, v = q.v.map((x, i) => x || e[i]), R = new Set(); for (let k = 0; k < w; k++) for (const F of [[...Array(w)].map((_, j) => k * w + j), [...Array(w)].map((_, j) => j * w + k)]) { for (let j = 0; j < w - 2; j++) if (v[F[j]] && v[F[j]] === v[F[j + 1]] && v[F[j]] === v[F[j + 2]]) for (const i of [0, 1, 2]) R.add(F[j + i]); for (const d of [1, 2]) { const G = F.filter(i => v[i] === d); if (G.length > w / 2) G.forEach(i => R.add(i)) } }
  return [...R].filter(i => !q.v[i])
}
export const falsch = (typ, q, e, alle) => typ === 'mond' && !alle ? verstoss(q, e) : !alle && (typ === 'kronen' || typ === 'nono') ? e.map((x, i) => (typ === 'kronen' ? x === 2 : x) && x !== q.l[i] ? i : -1).filter(i => i >= 0) : typ === 'kreise' || typ === 'suche' || typ === 'wort' ? [] : typ === 'kronen' ? e.map((x, i) => x && (x === 2) !== (q.l[i] === 2) ? i : -1).filter(i => i >= 0) : e.map((x, i) => typ === 'nono' ? x !== null && x !== q.l[i] : x && x !== q.l[i]).map((x, i) => x ? i : -1).filter(i => i >= 0)
