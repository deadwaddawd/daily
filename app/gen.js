// Vier Raetselmaschinen, alles aus einem Startwert (Datum), jedes Raetsel hat genau eine Loesung
export const rng = s => { let a = 0; for (const c of String(s)) a = Math.imul(a ^ c.charCodeAt(0), 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
const misch = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a }
// ---- Zahlen in Gruppen: Sudoku und Tectonic teilen sich den Loeser. nb[i]: Felder, die nicht gleich sein duerfen; max[i]: groesste Zahl
function zaehl(nb, max, v, r, grenze = 2) {
  const n = v.length, c = new Uint16Array(n); let gef = 0, erst = null; v = v.slice(); for (let i = 0; i < n; i++) { let m = (2 << max[i]) - 2; for (const j of nb[i]) if (v[j]) m &= ~(1 << v[j]); c[i] = m; if (v[i] && !(m >> v[i] & 1)) return { n: 0 } }
  const bit = x => { let k = 0; while (x) { x &= x - 1; k++ } return k }; let knoten = 0
  const los = () => { if (++knoten > 60000) { gef = 99; return } let b = -1, k = 99; for (let i = 0; i < n; i++) if (!v[i]) { const q = bit(c[i]); if (q < k) { k = q; b = i; if (q < 2) break } } if (b < 0) { gef++; erst ??= v.slice(); return } if (!k) return
    const z = []; for (let d = 1; d <= max[b]; d++) if (c[b] >> d & 1) z.push(d); if (r) misch(z, r)
    for (const d of z) { const alt = []; v[b] = d; for (const j of nb[b]) if (!v[j] && c[j] >> d & 1) { c[j] &= ~(1 << d); alt.push(j) } los(); for (const j of alt) c[j] |= 1 << d; v[b] = 0; if (gef >= grenze) return } }
  los(); return { n: gef, v: erst }
}
const HS = [], SN = []; for (let i = 0; i < 9; i++) { HS.push([...Array(9).keys()].map(j => i * 9 + j)); HS.push([...Array(9).keys()].map(j => j * 9 + i)); HS.push([...Array(9).keys()].map(j => (i / 3 | 0) * 27 + i % 3 * 3 + (j / 3 | 0) * 9 + j % 3)) } for (let i = 0; i < 81; i++) SN.push([...new Set(HS.filter(h => h.includes(i)).flat())].filter(j => j !== i)); const S9 = Array(81).fill(9)
// Wie ein Mensch loesen. Stufe 1: Einzelne Moeglichkeiten; 2: dazu Paare und Reihe-Block. 0: reicht nicht
export function stufe(v, mit2 = true, haeuser = HS, nb = SN, max = S9, eins = null) {
  v = v.slice(); const n = v.length, c = v.map((x, i) => { let m = (2 << max[i]) - 2; for (const j of nb[i]) if (v[j]) m &= ~(1 << v[j]); return x ? 0 : m }), setz = (i, d) => { v[i] = d; c[i] = 0; for (const j of nb[i]) c[j] &= ~(1 << d) }; let hoch = 1, los = true, erst = null
  const zug = () => { for (const h of haeuser) for (let d = 1; d <= h.length; d++) { if (h.some(i => v[i] === d)) continue; const o = h.filter(i => c[i] >> d & 1); if (o.length === 1) { erst ??= { i: o[0], d, h, s: hoch }; setz(o[0], d); return true } } for (let i = 0; i < n; i++) if (c[i] && !(c[i] & c[i] - 1)) { const d = Math.log2(c[i]); erst ??= { i, d, s: hoch }; setz(i, d); return true } return false }
  // Fuer den Tipp: ein einzelner Grund, nach dem sofort ein Feld sicher ist
  const einGrund = () => {
    const G = []; for (const h of haeuser) { for (let d = 1; d <= h.length; d++) { const o = h.filter(i => c[i] >> d & 1); if (o.length > 1 && o.length < 5) { const x = c.map((m, j) => !o.includes(j) && m >> d & 1 && o.every(i => nb[i].includes(j)) ? j : -1).filter(j => j >= 0); if (x.length) G.push({ F: o, d, m: 1 << d, x }) } } for (const i of h) for (const j of h) if (i < j && c[i] && c[i] === c[j]) { const m = c[i], x = h.filter(k => k !== i && k !== j && c[k] & m); if (x.length && !((m & m - 1) & (m & m - 1) - 1)) G.push({ F: [i, j], paar: m, m, x }) } }
    for (const g of G) { const alt = g.x.map(j => c[j]); g.x.forEach(j => { c[j] &= ~g.m }); let t = null
      for (const h of haeuser) for (let d = 1; !t && d <= h.length; d++) if (!h.some(i => v[i] === d)) { const o = h.filter(i => c[i] >> d & 1); if (o.length === 1) t = { i: o[0], d, h, s: 2, g } }
      if (!t) { const i = g.x.find(i => c[i] && !(c[i] & c[i] - 1)); if (i !== undefined) t = { i, d: Math.log2(c[i]), s: 2, g } }
      g.x.forEach((j, k) => { c[j] = alt[k] }); if (t) return t } return null
  }
  const zug2 = () => { let w = false; for (const h of haeuser) { for (let d = 1; d <= h.length; d++) { const o = h.filter(i => c[i] >> d & 1); if (o.length > 1 && o.length < 5) for (let j = 0; j < n; j++) if (!o.includes(j) && c[j] >> d & 1 && o.every(i => nb[i].includes(j))) { c[j] &= ~(1 << d); w = true } } for (const i of h) for (const j of h) if (i < j && c[i] && c[i] === c[j]) { const m = c[i]; if (!((m & m - 1) & (m & m - 1) - 1)) for (const k of h) if (k !== i && k !== j && c[k] & m) { c[k] &= ~m; w = true } } } return w }
  while (los) { if (zug()) { if (eins) return erst; continue } if (mit2 && eins && hoch === 1) { const t = einGrund(); if (t) return t } if (mit2 && zug2()) { hoch = 2; continue } los = false } return v.every(x => x) ? hoch : 0
}
export function sudoku(seed, art = 'mittel') {
  for (let k = 0; ; k++) { const r = rng(`${seed}s${art}${k}`), l = zaehl(SN, S9, Array(81).fill(0), r, 1).v, v = l.slice(), ziel = { leicht: 40, mittel: 31, schwer: 24 }[art]; let da = 81
    for (const i of misch([...Array(41).keys()], r)) { const p = [...new Set([i, 80 - i])], alt = p.map(j => v[j]); if (da - p.length < ziel) continue; p.forEach(j => { v[j] = 0 }); const ok = art === 'schwer' ? stufe(v) : stufe(v, false); if (ok) da -= p.length; else p.forEach((j, q) => { v[j] = alt[q] }) }
    const s = stufe(v); if (art === 'schwer' ? s === 2 : da <= ziel + 3) return { v, l, da, s, k } }
}
export function tectonic(seed, w = 6, h = 6, art = 'mittel') {
  const n = w * h, um = (i, q) => { const x = i % w, y = i / w | 0, o = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && (q || !a || !b) && x + a >= 0 && x + a < w && y + b >= 0 && y + b < h) o.push((y + b) * w + x + a); return o }
  for (let k = 0; ; k++) { const r = rng(`${seed}t${art}${k}`), g = Array(n).fill(-1), H = []
    for (const i of misch([...Array(n).keys()], r)) { if (g[i] >= 0) continue; const m = [i], soll = r() < .75 ? 5 : 4; g[i] = H.length; while (m.length < soll) { const f = [...new Set(m.flatMap(j => um(j)))].filter(j => g[j] < 0); if (!f.length) break; const j = f[r() * f.length | 0]; g[j] = H.length; m.push(j) } H.push(m) }
    if (H.filter(m => m.length === 1).length > 1 || H.filter(m => m.length < 3).length > n / 12) continue; const nb = [...Array(n).keys()].map(i => [...new Set([...um(i, 1), ...H[g[i]]])].filter(j => j !== i)), max = g.map(q => H[q].length), l = zaehl(nb, max, Array(n).fill(0), r, 1); if (!l.v || l.n > 1) continue
    const v = l.v.slice(); let da = n; for (const i of misch([...Array(n).keys()], r)) { const a = v[i]; v[i] = 0; if (stufe(v, art === 'schwer', H, nb, max)) da--; else v[i] = a; if (art === 'leicht' && da <= n * .34) break }
    return { v, l: l.v, g, H, w, h, da, k, nb, max } }
}
// ---- Nonogramm: nur Bilder, die sich Reihe fuer Reihe ohne Raten loesen lassen
const lauf = z => { const o = []; let k = 0; for (const x of [...z, 0]) x ? k++ : k && (o.push(k), k = 0); return o }
export const bloecke = l => { const o = []; let v = 0; for (const x of l) { if (x) x === v ? o.at(-1)[0]++ : o.push([1, x]); v = x || 0 } return o }
export const hinweise = b => ({ z: b.map(bloecke), s: b[0].map((_, x) => bloecke(b.map(q => q[x]))) })
// Farbige Bilder. t: Bloecke [Laenge, Farbe], m: je Feld die noch moeglichen Farben als Bits (Bit 0 = leer). Zwischen zwei gleichen Farben bleibt mindestens ein Feld frei
export function reihe(t, m) { const n = m.length, neu = Array(n).fill(0), memo = new Map(), g = (i, k) => { const key = i * 32 + k; if (memo.has(key)) return memo.get(key); let ok = false; if (i === n) ok = k === t.length; else { if (m[i] & 1 && g(i + 1, k)) { ok = true; neu[i] |= 1 } if (k < t.length) { const [l, c] = t[k], e = i + l, luecke = t[k + 1]?.[1] === c; let geht = e <= n; for (let j = i; geht && j < e; j++) geht = !!(m[j] >> c & 1); if (geht && luecke) geht = e < n && !!(m[e] & 1); if (geht && g(luecke ? e + 1 : e, k + 1)) { ok = true; for (let j = i; j < e; j++) neu[j] |= 1 << c; if (luecke) neu[e] |= 1 } } } memo.set(key, ok); return ok }; g(0, 0); return neu }
export const eins = m => m && !(m & m - 1) ? 31 - Math.clz32(m) : null // steht nur noch eine Farbe zur Wahl?
export function nono(b, runden = 99) { const { z, s } = hinweise(b), h = z.length, w = s.length, f = z.map(() => Array(w).fill((2 << Math.max(...b.flat())) - 1)); let r = 0; for (; r < runden; r++) { const vor = JSON.stringify(f); for (let y = 0; y < h; y++) f[y] = reihe(z[y], f[y]); for (let x = 0; x < w; x++) reihe(s[x], f.map(q => q[x])).forEach((v, y) => { f[y][x] = v }); if (JSON.stringify(f) === vor) break } const a = f.map(q => q.map(eins)); return { f: a, ok: a.every(q => q.every(x => x !== null)), runden: r } }
// ---- Schaltkreise: gleiche Farben verbinden, nichts kreuzt sich, jedes Feld wird benutzt. Zaehlt Loesungen Feld fuer Feld
export function wege(w, h, ende) {
  let M = new Map([[Array(w + 1).fill(0).join(), 1]]); const norm = s => { const m = new Map(); return s.map(x => x < 0 ? (m.has(x) || m.set(x, -m.size - 1), m.get(x)) : x).join() }
  for (let i = 0; i < w * h; i++) { const x = i % w, y = i / w | 0, N = new Map(), add = (s, c) => { const k = norm(s); N.set(k, (N.get(k) || 0) + c) }
    for (const [k, c] of M) { let s = k.split(',').map(Number); if (!x) s = [0, ...s.slice(0, w)]; if (ende[i] < 0) { if (!s[x] && !s[x + 1]) { const k2 = norm(s); N.set(k2, (N.get(k2) || 0) + c) } continue } const L = s[x], O = s[x + 1], re = x < w - 1, un = y < h - 1, e = ende[i], mit = (a, b, q) => { const t = q || s.slice(); t[x] = a; t[x + 1] = b; add(t, c) }, faerb = (id, f) => s.map(z => z === id ? f : z)
      if (e) { if (L && O) continue; const p = L || O; if (!p) { if (un) mit(e, 0); if (re) mit(0, e) } else if (p > 0) { if (p === e) mit(0, 0) } else mit(0, 0, faerb(p, e)); continue }
      if (!L && !O) { if (re && un) mit(-99, -99) } else if (L && O) { if (L > 0 && O > 0) { if (L === O) mit(0, 0) } else if (L === O) continue; else if (L < 0) mit(0, 0, faerb(L, O)); else mit(0, 0, faerb(O, L)) } else { const p = L || O; if (un) mit(p, 0); if (re) mit(0, p) } }
    M = N; if (M.size > 60000) return 9 }
  return [...M.values()].reduce((a, b) => a + b, 0)
}
// Nur fuer tools/kreise.mjs: neue Schaltkreise mit sperr gesperrten Feldern suchen
export function kreise(seed, w, h, anz, sperr) {
  const nah = (a, b) => Math.abs(a % w - b % w) + Math.abs((a / w | 0) - (b / w | 0)) === 1, lang = w * h / 2.4, enden = (W, X) => { const e = Array(w * h).fill(0); W.forEach((t, i) => { e[t[0]] = e[t.at(-1)] = i + 1 }); X.forEach(i => { e[i] = -1 }); return e }
  for (let k = 0; ; k++) { const r = rng(`${seed}k${k}`); let p = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p.push(y * w + (y % 2 ? w - 1 - x : x))
    for (let q = 0; q < w * h * 12; q++) { if (r() < .5) p.reverse(); const e = p.at(-1), o = p.map((a, i) => i).filter(i => i < p.length - 2 && nah(p[i], e)); if (o.length) { const i = o[r() * o.length | 0]; p = [...p.slice(0, i + 1), ...p.slice(i + 1).reverse()] } }
    const c = [0]; for (let i = 1; i < anz; i++) c.push(Math.round(i * p.length / anz)); let W = c.map((a, i) => p.slice(a, c[i + 1] ?? p.length)), X = []; while (X.length < sperr) { const a = r() * anz | 0; if (W[a].length > 4) X.push(W[a].pop()) } let best = wege(w, h, enden(W, X))
    for (let q = 0; q < 500; q++) { if (best === 1 && W.every(t => t.length > 2 && !nah(t[0], t.at(-1)))) return { w, h, W, X }
      const N = W.map(t => t.slice()), Y = X.slice(), a = r() * anz | 0, z = r(); if (r() < .5) N[a].reverse(); const e = N[a].at(-1)
      if (z < .35) { const o = N[a].map((_, i) => i).filter(i => i < N[a].length - 2 && nah(N[a][i], e)); if (!o.length) continue; const i = o[r() * o.length | 0]; N[a] = [...N[a].slice(0, i + 1), ...N[a].slice(i + 1).reverse()] }
      else if (z < .8 || !sperr) { const o = []; N.forEach((t, i) => { if (i !== a) { if (nah(t[0], e)) o.push([i, 0]); if (nah(t.at(-1), e)) o.push([i, 1]) } }); if (!o.length || N[a].length < 4) continue; const [i, v] = o[r() * o.length | 0]; N[a].pop(); v ? N[i].push(e) : N[i].unshift(e); if (N[i].length > lang) continue }
      else { if (N[a].length < 4) continue; const o = []; Y.forEach((x, j) => N.forEach((t, i) => { if (nah(t[0], x)) o.push([j, i, 0]); if (nah(t.at(-1), x)) o.push([j, i, 1]) })); if (!o.length) continue; const [j, i, v] = o[r() * o.length | 0]; if (i === a) continue; N[a].pop(); v ? N[i].push(Y[j]) : N[i].unshift(Y[j]); Y[j] = e; if (N[i].length > lang) continue }
      const n = wege(w, h, enden(N, Y)); if (n > 0 && (n <= best || r() < .02)) { W = N; X = Y; best = n } } }
}
