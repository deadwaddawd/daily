// Niveau, Muenzen und Serie. Rechnet nur, zeigt nichts an
export const START = 100, PREIS = { tipp: 10, serie: 50 }, WOCHE = 50, ALLE = 20, FREI = 5, FREIMAX = 5
export const EP = { leicht: 20, mittel: 30, schwer: 50 }, MZ = { leicht: 10, mittel: 15, schwer: 20 }
// Von Stufe n zur naechsten: 80, 100, 120, ...
export function niveau(ep) { let n = 1, r = Math.max(0, Math.floor(ep) || 0); while (r >= 60 + 20 * n) { r -= 60 + 20 * n; n++ } return { n, r, von: 60 + 20 * n } }
// art der Loesung: 'heute', 'nach' (nachgeholt) oder 'frei'. alle: damit sind alle vier dieses Tages geloest, freiZahl: heute schon bezahlte freie Raetsel, erster: erstes Raetsel des Tages
export function lohn(wo, art, { tipps = 0, alle = false, freiZahl = 0, serie = 0, erster = false } = {}) {
  const frei = wo === 'frei', ep = (EP[art] + (tipps ? 0 : 10)) * (frei ? .5 : 1) + (alle && !frei ? 40 : 0)
  const m = wo === 'heute' ? MZ[art] + (alle ? ALLE : 0) + (erster && serie > 0 && serie % 7 === 0 ? WOCHE : 0) : frei ? freiZahl < FREIMAX ? FREI : 0 : FREI; return { ep, m }
}
const vor = (d, n = 1) => { const [j, m, t] = d.split('-').map(Number), x = new Date(Date.UTC(j, m - 1, t - n)); return x.toISOString().slice(0, 10) }
// tage: { datum: 1 geloest, 2 gerettet }. Gerettete Tage halten die Serie, zaehlen aber nicht mit. rettbar: Laenge, die gestern verloren ging
export function serie(tage, heute) {
  const lauf = d => { let n = 0; for (; tage[d]; d = vor(d)) if (tage[d] === 1) n++; return n }, g = vor(heute), jetzt = lauf(tage[heute] ? heute : g), alt = tage[g] ? 0 : lauf(vor(g)); let best = 0, k = 0, l = null
  for (const d of Object.keys(tage).sort()) { if (l !== vor(d)) k = 0; if (tage[d] === 1) k++; best = Math.max(best, k); l = d }
  return { jetzt, best, rettbar: alt, gestern: g }
}
