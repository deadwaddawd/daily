// Ein Tipp erklaert den naechsten Schritt. Liefert { h1, t1, zeig, h2, t2, zeig2, tu } oder { fehler: Felder }
import { stufe, nono as loes, hinweise } from './gen.js'; import { falsch, verbunden } from './raetsel.js'
export function tipp(typ, q, e) {
  const f = falsch(typ, q, e); if (f.length) return { fehler: f, h1: 'Da stimmt etwas nicht', t1: f.length === 1 ? 'Ein Feld ist falsch.' : `${f.length} Felder sind falsch.`, zeig: { rot: f, ...(f.length === 1 && typ !== 'nono' ? { sel: f[0] } : {}) } }
  if (typ === 'sudoku' || typ === 'tectonic') {
    const v = q.v.map((x, i) => x || e[i]), T = typ === 'tectonic'; let s = T ? stufe(v, true, q.H, q.nb, q.max, true) : stufe(v, true, undefined, undefined, undefined, true)
    if (!s?.d) { const i = v.findIndex(x => !x); s = { i, d: q.l[i], s: 3 } }
    const h = s.h, wo = !h ? '' : T ? 'dieser Gruppe' : h.every(i => (i / 9 | 0) === (h[0] / 9 | 0)) ? 'dieser Zeile' : h.every(i => i % 9 === h[0] % 9) ? 'dieser Spalte' : 'diesem Block', nur = T ? 'berührt schon eine' : 'hat schon eine in Reihe, Spalte oder Block'
    return { h1: 'Schau hier hin', t1: h ? `In ${wo} kannst du eine ${s.d} eintragen.` : 'Welche Zahl passt noch in dieses Feld?', zeig: h ? { haus: h } : { sel: s.i, haus: [s.i] }, h2: `Die ${s.d} gehört hierhin`,
      t2: s.s > 1 ? 'Das sieht man erst mit Notizen: Wenn zwei Felder sich zwei Zahlen teilen, fallen diese Zahlen bei den Nachbarn weg.' : h ? `In ${wo} ist das der einzige Platz für die ${s.d}. Jedes andere Feld ist besetzt oder ${nur} ${s.d}.` : `Alle anderen Zahlen sind für dieses Feld schon vergeben.`, zeig2: { sel: s.i, haus: h || [] }, tu: n => { n[s.i] = s.d } }
  }
  if (typ === 'nono') {
    // die Reihe, in der gerade am meisten sicher ist
    let b = null; for (let k = 0; k < 20; k++) { const z = k < 10, F = [...Array(10)].map((_, j) => z ? k * 10 + j : j * 10 + k - 10), t = z ? q.z[k] : q.s[k - 10], ist = F.map(i => e[i]), r = linie(t, ist), neu = F.filter((i, j) => ist[j] === null && r[j] !== null), an = neu.filter(i => q.l[i] === 1); if (neu.length && (!b || an.length * 3 + neu.length > b.g)) b = { g: an.length * 3 + neu.length, z, k, F, neu, an, t } }
    if (!b) { const i = q.l.findIndex((x, i) => x === 1 && e[i] !== 1); b = { z: true, k: i / 10 | 0, neu: [i], an: [i], t: q.z[i / 10 | 0] } }
    const n = b.z ? { zz: b.k } : { zs: b.k - 10 }, wo = b.z ? 'dieser Zeile' : 'dieser Spalte'; return { h1: 'Schau hier hin', t1: `In ${wo} steht ${b.t.length ? b.t.join(', ') : '0'}. Hier ist schon etwas sicher.`, zeig: n, h2: b.neu.length === 1 ? 'Dieses Feld ist sicher' : 'Diese Felder sind sicher', t2: b.an.length ? 'Egal, wie man die Blöcke schiebt: An diesen Stellen kommt immer dasselbe heraus.' : 'Hier passt kein Block mehr hin, die Felder bleiben leer.', zeig2: { ...n, haus: b.neu }, tu: m => { b.neu.forEach(i => { m[i] = q.l[i] }) } }
  }
  // Schaltkreise: zuerst eine Leitung, die falsch liegt oder fehlt, die kuerzeste zuerst
  const gleich = (a, m) => verbunden(q, a, m) && a.length === q.wege[m].length && a.every(i => q.wege[m].includes(i)), c = q.wege.map((m, i) => i).filter(i => !gleich(e[i], i)).sort((a, b) => q.wege[a].length - q.wege[b].length)[0], m = q.wege[c]
  return { h1: `Nimm die Farbe ${c + 1}`, t1: `Ihre Leitung belegt ${m.length} Felder, die beiden Punkte eingerechnet.`, zeig: { haus: [m[0], m.at(-1)] }, h2: `So verläuft Farbe ${c + 1}`, t2: 'Leitungen, die im Weg lagen, sind gekürzt.', tu: n => { n.forEach((a, i) => { if (i !== c) { const k = a.findIndex(x => m.includes(x)); if (k >= 0) n[i] = k > 1 ? a.slice(0, k) : [] } }); n[c] = m.slice() }, vorweg: true, zeig2: { griff: c } }
}
export { hinweise, loes }
import { reihe as linie } from './gen.js'
