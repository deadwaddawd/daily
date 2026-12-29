// Ein Tipp erklaert den naechsten Schritt. Liefert { h1, zeig, h2, t2, zeig2, tu } oder { fehler: Felder }
import { stufe, reihe, eins } from './gen.js'; import { falsch, verbunden } from './raetsel.js'
export function tipp(typ, q, e) {
  const f = falsch(typ, q, e); if (f.length) return { fehler: f, h1: f.length === 1 ? 'Ein Feld ist falsch' : `${f.length} Felder sind falsch`, zeig: { rot: f, ...(f.length === 1 && typ !== 'nono' ? { sel: f[0] } : {}) } }
  if (typ === 'sudoku' || typ === 'tectonic') {
    const v = q.v.map((x, i) => x || e[i]), T = typ === 'tectonic'; let s = T ? stufe(v, true, q.H, q.nb, q.max, true) : stufe(v, true, undefined, undefined, undefined, true)
    if (!s?.d) { const i = v.findIndex(x => !x); s = { i, d: q.l[i], s: 3 } }
    const h = s.h, wo = !h ? '' : T ? 'dieser Gruppe' : h.every(i => (i / 9 | 0) === (h[0] / 9 | 0)) ? 'dieser Zeile' : h.every(i => i % 9 === h[0] % 9) ? 'dieser Spalte' : 'diesem Block', nur = T ? 'berührt schon eine' : 'hat schon eine in Reihe, Spalte oder Block'
    return { h1: h ? `Wo passt die ${s.d} in ${wo}?` : 'Welche Zahl passt hier noch?', zeig: h ? { haus: h } : { sel: s.i, haus: [s.i] }, h2: `Die ${s.d} gehört hierhin`,
      t2: s.s > 1 ? 'Zwei Felder teilen sich zwei Zahlen. Bei ihren Nachbarn fallen diese weg.' : h ? `Jedes andere Feld ist besetzt oder ${nur} ${s.d}.` : 'Alle anderen Zahlen sind hier schon vergeben.', zeig2: { sel: s.i, haus: h || [] }, tu: n => { n[s.i] = s.d } }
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
