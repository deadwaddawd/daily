// Ein Tipp erklaert den naechsten Schritt. Liefert { h1, zeig, h2, t2, zeig2, tu } oder { fehler: Felder }
import { stufe, reihe, eins } from './gen.js'; import { falsch, verbunden, zeilen } from './raetsel.js'; import { mondSchritt, ABC } from './neue.js'
function krone(q, e) { // offen: Felder, auf denen noch eine Krone stehen kann
  const w = q.w, K = e.map((x, i) => x === 2 ? i : -1).filter(i => i >= 0), stoert = (a, b) => a !== b && (a % w === b % w || (a / w | 0) === (b / w | 0) || q.g[a] === q.g[b] || (Math.abs(a % w - b % w) < 2 && Math.abs((a / w | 0) - (b / w | 0)) < 2)), offen = e.map((x, i) => !x && !K.some(k => stoert(k, i)))
  const H = []; for (let k = 0; k < w; k++) for (const [n, f] of [['diesem Land', i => q.g[i] === k], ['dieser Zeile', i => (i / w | 0) === k], ['dieser Spalte', i => i % w === k]]) { const F = e.map((_, i) => i).filter(f); if (!F.some(i => e[i] === 2)) H.push({ n, F, o: F.filter(i => offen[i]) }) }
  const eins = H.find(h => h.o.length === 1); if (eins) return { h1: `Schau in ${eins.n}`, zeig: { haus: eins.F }, h2: 'Hier steht eine Krone', t2: 'Alle anderen Felder dort fallen weg.', zeig2: { haus: [eins.o[0]] }, tu: n => { n[eins.o[0]] = 2 } }
  for (const h of H.sort((a, b) => a.o.length - b.o.length)) { const x = e.map((_, i) => i).filter(i => offen[i] && !h.F.includes(i) && h.o.every(j => stoert(i, j))); if (x.length) return { h1: `Schau in ${h.n}`, zeig: { haus: h.F }, h2: x.length === 1 ? 'Dieses Feld bleibt leer' : 'Diese Felder bleiben leer', t2: 'Eine Krone darauf würde den ganzen Bereich sperren.', zeig2: { haus: x }, tu: n => { x.forEach(i => { n[i] = 1 }) } } }
  const i = q.l.findIndex((x, i) => x === 2 && e[i] !== 2), F = e.map((_, j) => j).filter(j => q.g[j] === q.g[i]); return { h1: 'Schau in diesem Land', zeig: { haus: F }, h2: 'Hier steht eine Krone', zeig2: { haus: [i] }, tu: n => { n[i] = 2 } }
}
// wo: beim Kreuzwort das gewaehlte Feld
export function tipp(typ, q, e, wo = -1) {
  const f = falsch(typ, q, e); if (f.length) return { fehler: f, h1: f.length === 1 ? 'Ein Feld ist falsch' : `${f.length} Felder sind falsch`, zeig: { rot: f, ...(f.length === 1 && typ !== 'nono' ? { sel: f[0] } : {}) } }
  if (typ === 'kronen') return krone(q, e)
  if (typ === 'mond') { const s = mondSchritt(q.v.map((x, i) => x || e[i]), q.w, true), G = q.sym ? ['', 'linke Bild', 'rechte Bild'] : ['', 'eine Sonne', 'ein Mond'], T = { drei: ['Zwei Gleiche liegen günstig', 'Sonst wären es drei Gleiche in einer Reihe.'], voll: ['In dieser Reihe geht es weiter', 'Von der anderen Sorte sind schon alle da.'], reihe: ['In dieser Reihe geht es weiter', 'Alles andere führt zu drei Gleichen oder zu vielen von einer Sorte.'] }[s.g]; return { h1: T[0], zeig: { haus: s.R }, h2: q.sym ? 'Dieses Feld ist sicher' : `Hier steht ${G[s.d]}`, t2: T[1], zeig2: { haus: [s.i] }, tu: n => { n[s.i] = s.d } } }
  if (typ === 'kreuz') { const off = i => e[i] !== q.l[i], W = q.worte.filter(x => x.F.some(off)), x = W.find(x => x.F.includes(wo)) || W[0], i = x.F.includes(wo) && off(wo) ? wo : x.F.find(off), c = ABC[q.l[i]]; return { h1: 'Einen Buchstaben zeigen?', zeig: { haus: x.F, sel: i }, h2: `Hier steht ein ${c}`, zeig2: { sel: i }, tu: n => { n[i] = q.l[i] } } }
  if (typ === 'suche') { const k = e.findIndex(x => !x), { t, F } = q.worte[k], d = Math.abs(F[1] - F[0]); return { h1: `${t} steht ${d === 1 ? 'waagerecht' : d === q.w ? 'senkrecht' : 'schräg'}`, zeig: {}, h2: `Hier steht ${t}`, zeig2: {}, tu: n => { n[k] = 1 } } }
  if (typ === 'wort') { const b = q.h * 5, z = zeilen(q, e), i = q.l.findIndex((x, i) => e[b + i] !== x && ![...Array(z)].some((_, k) => e[k * 5 + i] === x)), j = i < 0 ? q.l.findIndex((x, i) => e[b + i] !== x) : i, n = [...q.s].filter(c => 'AEIOUÄÖÜ'.includes(c)).length; return { h1: `Das Wort hat ${['keinen Vokal', 'einen Vokal', 'zwei Vokale', 'drei Vokale', 'vier Vokale'][n]}`, zeig: {}, h2: `An Stelle ${j + 1} steht ein ${q.s[j]}`, zeig2: {}, tu: a => { a[b + j] = q.l[j] } } }
  if (typ === 'sudoku' || typ === 'tectonic') {
    const v = q.v.map((x, i) => x || e[i]), T = typ === 'tectonic'; let s = T ? stufe(v, true, q.H, q.nb, q.max, true) : stufe(v, true, undefined, undefined, undefined, true)
    if (!s?.d) { const i = v.findIndex(x => !x); s = { i, d: q.l[i], s: 3 } }
    const h = s.h, wo = !h ? '' : T ? 'dieser Gruppe' : h.every(i => (i / 9 | 0) === (h[0] / 9 | 0)) ? 'dieser Zeile' : h.every(i => i % 9 === h[0] % 9) ? 'dieser Spalte' : 'diesem Block', was = q.sym ? 'dasselbe Bild' : `eine ${s.d}`, nur = T ? `berührt schon ${was}` : `hat schon ${was} in Reihe, Spalte oder Block`
    return { h1: h ? q.sym ? `In ${wo} geht es weiter` : `Wo passt die ${s.d} in ${wo}?` : `Was passt hier noch?`, zeig: h ? { haus: h } : { sel: s.i, haus: [s.i] }, h2: q.sym ? 'Dieses Feld ist sicher' : `Die ${s.d} gehört hierhin`,
      t2: s.s > 1 ? q.sym ? 'Zwei Felder teilen sich zwei Bilder. Bei ihren Nachbarn fallen diese weg.' : 'Zwei Felder teilen sich zwei Zahlen. Bei ihren Nachbarn fallen diese weg.' : h ? `Jedes andere Feld ist besetzt oder ${nur}.` : 'Alles andere ist hier schon vergeben.', zeig2: { sel: s.i, haus: h || [] }, tu: n => { n[s.i] = s.d } }
  }
  if (typ === 'nono') {
    // die Reihe, in der gerade am meisten sicher ist. Erst mit dem, was dasteht, dann mit dem, was schon ausgeschlossen ist
    const alle = (2 << q.pal.length) - 1; let M = e.map(x => x === null ? alle : 1 << x), b = null
    for (let r = 0; !b && r < 20; r++) { const N = M.slice(); for (let k = 0; k < 20; k++) { const z = k < 10, F = [...Array(10)].map((_, j) => z ? k * 10 + j : j * 10 + k - 10), a = reihe(z ? q.z[k] : q.s[k - 10], F.map(i => M[i])), neu = F.filter((i, j) => e[i] === null && eins(a[j]) !== null), an = neu.filter(i => q.l[i]), g = an.length * 3 + neu.length; F.forEach((i, j) => { N[i] &= a[j] }); if (neu.length && (!b || g > b.g)) b = { g, z, k, neu, an } } M = N }
    const n = b.z ? { zz: b.k } : { zs: b.k - 10 }, wo = b.z ? 'dieser Zeile' : 'dieser Spalte'
    return { h1: `In ${wo} geht es weiter`, zeig: n, h2: b.neu.length === 1 ? 'Dieses Feld ist sicher' : 'Diese Felder sind sicher', t2: b.an.length ? 'Egal, wie man die Blöcke schiebt, hier bleibt die Farbe gleich.' : 'Hier passt kein Block mehr hin.', zeig2: { ...n, haus: b.neu }, tu: m => { b.neu.forEach(i => { m[i] = q.l[i] }) } }
  }
  // Schaltkreise: zuerst eine Leitung, die falsch liegt oder fehlt, die kuerzeste zuerst
  const gleich = (a, m) => verbunden(q, a, m) && a.length === q.wege[m].length && a.every(i => q.wege[m].includes(i)), c = q.wege.map((m, i) => i).filter(i => !gleich(e[i], i)).sort((a, b) => q.wege[a].length - q.wege[b].length)[0], m = q.wege[c]
  return { h1: `Farbe ${c + 1} belegt ${m.length} Felder`, zeig: { haus: [m[0], m.at(-1)] }, h2: `So verläuft Farbe ${c + 1}`, tu: n => { n.forEach((a, i) => { if (i !== c) { const k = a.findIndex(x => m.includes(x)); if (k >= 0) n[i] = k > 1 ? a.slice(0, k) : [] } }); n[c] = m.slice() }, vorweg: true, zeig2: { griff: c } }
}
