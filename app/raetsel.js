// Welches Raetsel an welchem Tag, und was man zum Zeichnen und Pruefen braucht
import { rng, sudoku, tectonic, nono, hinweise } from './gen.js'; import { BILDER, lies, palette } from './bilder.js'; import { KREISE } from './kreise.js'
export const TYPEN = { sudoku: 'Sudoku', tectonic: 'Tectonic', nono: 'Nonogramm', kreise: 'Schaltkreise' }, ARTEN = { leicht: 'Leicht', mittel: 'Mittel', schwer: 'Schwer' }, A3 = Object.keys(ARTEN)
const tagNr = d => Math.round((Date.parse(d + 'T00:00:00Z') - Date.UTC(2026, 11, 29)) / 864e5), mod = (a, n) => (a % n + n) % n
const folge = (s, n) => { const r = rng(s), a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a }
const ORDNUNG = folge('bilder', 41) // neue Bilder kommen spaeter hinten dazu, damit alte Tage gleich bleiben
// Jeden Tag eine andere Mischung: eins leicht, eins mittel, eins schwer, eins nach Zufall
export function artVon(d, typ) { if (typ === 'nono') return A3[BILDER[bildVon(d)[0]][1]]; const o = folge(d + 'art', 3), i = ['sudoku', 'tectonic', 'kreise'].indexOf(typ); return A3[o[i]] }
const bildVon = d => { const n = tagNr(d); return [ORDNUNG[mod(n, 41)], mod(Math.floor(n / 41), 2)] }
export const GROSS = { leicht: 5, mittel: 6, schwer: 8 }
const ohne = (n, letzt) => { let i; do i = Math.random() * n | 0; while (n > 1 && i === letzt); return i }
// Kleinste Beschreibung eines Raetsels, so wird es gespeichert. seed: Datum, oder null fuers freie Spiel
export function neu(typ, art, seed, gross, letzt) {
  if (typ === 'sudoku') { const s = sudoku(seed ?? 'f' + Math.random(), art); return { v: s.v.join(''), l: s.l.join('') } }
  if (typ === 'tectonic') { const g = gross || GROSS[art], t = tectonic(seed ?? 'f' + Math.random(), g, g, art); return { w: g, v: t.v.join(''), l: t.l.join(''), g: t.g.map(x => x.toString(36)).join('') } }
  if (typ === 'nono') { if (seed) { const [i, m] = bildVon(seed); return { i, m, f: 1 } } const w = BILDER.map((b, i) => i).filter(i => A3[BILDER[i][1]] === art && i !== letzt); return { i: w[Math.random() * w.length | 0], m: Math.random() * 2 | 0, f: 1 } }
  const n = KREISE[art].length, k = seed ? tagNr(seed) : 0; return seed ? { a: art, i: folge('kreise' + art, 200)[mod(k, 200)], m: mod(Math.floor(k / 200), 8) } : { a: art, i: ohne(n, letzt), m: Math.random() * 8 | 0 }
}
const dreh = (i, w, m) => { let x = i % w, y = i / w | 0; if (m & 1) x = w - 1 - x; if (m & 2) y = w - 1 - y; if (m & 4) [x, y] = [y, x]; return y * w + x }
const memo = new Map()
export function bau(typ, p) {
  const key = typ + JSON.stringify(p); if (memo.has(key)) return memo.get(key); let q; const Z = (t, n, max) => { if (typeof t !== 'string' || t.length !== n) throw Error('Raetsel'); return [...t].map(c => { const z = parseInt(c, 36); if (!(z >= 0 && z <= max)) throw Error('Raetsel'); return z }) }
  if (typ === 'sudoku') q = { v: Z(p.v, 81, 9), l: Z(p.l, 81, 9), n: 9, w: 9, h: 9 }
  else if (typ === 'tectonic') { const w = p.w; if (![5, 6, 8].includes(w)) throw Error('Raetsel'); const g = Z(p.g, w * w, 35), H = []; g.forEach((a, i) => (H[a] ??= []).push(i)); const nb = g.map((a, i) => { const x = i % w, y = i / w | 0, o = new Set(H[a]); for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) if (x + b >= 0 && x + b < w && y + c >= 0 && y + c < w) o.add((y + c) * w + x + b); o.delete(i); return [...o] }); q = { v: Z(p.v, w * w, 5), l: Z(p.l, w * w, 5), g, H, nb, max: g.map(a => H[a].length), n: 5, w, h: w } }
  else if (typ === 'nono') { const B = BILDER[p.i], b = lies(B[2]).map(z => p.m ? z.reverse() : z); q = { b, l: b.flat(), name: B[0], pal: palette(B[2]), ...hinweise(b), w: 10, h: 10 } }
  else { const [w, x, t] = KREISE[p.a][p.i].split('|'), W = +w, R = { R: 1, L: -1, D: W, U: -W }, um = i => dreh(i, W, p.m & 7), wege = t.split(' ').map(s => { let i = parseInt(s.slice(0, 2), 36); return [um(i), ...[...s.slice(2)].map(c => um(i += R[c]))] }); q = { w: W, h: W, wege, X: (x.match(/../g) || []).map(s => um(parseInt(s, 36))) }; q.ende = Array(W * W).fill(-1); wege.forEach((m, i) => { q.ende[m[0]] = q.ende[m.at(-1)] = i }) }
  if (memo.size > 60) memo.clear(); memo.set(key, q); return q
}
export const leer = (typ, q) => typ === 'kreise' ? q.wege.map(() => []) : Array(q.w * q.h).fill(typ === 'nono' ? null : 0)
export const voll = (typ, q) => typ === 'kreise' ? q.wege.map(m => m.slice()) : q.l.map((x, i) => typ === 'nono' ? x : q.v[i] ? 0 : x)
export const verbunden = (q, m, i) => m.length > 2 && q.ende[m[0]] === i && q.ende[m.at(-1)] === i && m[0] !== m.at(-1)
export function geloest(typ, q, e) {
  if (typ === 'nono') return q.l.every((x, i) => (e[i] || 0) === x)
  if (typ === 'kreise') return e.every((m, i) => verbunden(q, m, i)) && e.reduce((a, m) => a + m.length, 0) === q.w * q.h - q.X.length
  return q.l.every((x, i) => (q.v[i] || e[i]) === x)
}
export const falsch = (typ, q, e) => typ === 'kreise' ? [] : e.map((x, i) => typ === 'nono' ? x !== null && x !== q.l[i] : x && x !== q.l[i]).map((x, i) => x ? i : -1).filter(i => i >= 0)
