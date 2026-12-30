// Magazine. sym: Nummern der Bilder, die als Zeichen dienen. f: Farben des Titelblatts (Grund, Schrift, Akzent). w: Wortliste. a: welche Meldungen
import { rng } from './gen.js'
const l = 'leicht', m = 'mittel', s = 'schwer'
const S = (n1, n2, x) => [['kreuz', m], ['nono', '', n1], ['suche', m], x, ['kronen', m], ['wort', m], ['tectonic', m], ['mond', m], ['kreuz', s], ['nono', '', n2]]
const MEHR = [['sudoku', m], ['kreise', m], ['mond', s], ['wort', m], ['tectonic', s], ['suche', m], ['kronen', s], ['sudoku', s], ['kreise', s], ['mond', m]]
const LOGIK = ['sudoku', 'tectonic', 'kronen', 'mond', 'kreise'], logik = n => [...Array(n)].map((_, i) => [LOGIK[i % 5], i % 7 === 0 ? l : i % 3 === 2 ? s : m])
const MEISTER = [...Array(100)].map((_, i) => [['sudoku', 'kronen', i < 50 ? 'kreuz' : 'suche', 'tectonic', 'mond', 'wort', 'sudoku', 'kreise', 'kronen', 'mond'][i % 10], s])
export const HEFTE = {
  essen: { name: 'Küche', p: 250, art: 'essen', w: 'essen', f: ['#f2c9c0', '#8c1f2b', '#fff6ee'], bild: 37, sym: [17, 6, 37, 33, 3, 0], s: S(17, 37, ['kreise', l]) },
  winter: { name: 'Winterzeit', p: 250, art: 'winter', w: 'winter', f: ['#1d2f55', '#f4f7fb', '#c8402f'], bild: 15, sym: [15, 12, 18, 20, 2, 21], s: S(15, 20, ['kreise', l]) },
  bilder: { name: 'Pixelkunst', p: 250, art: 'raetsel', a: [0, 3], f: ['#17171a', '#f7f4ee', '#e0584a'], bild: 42, zeig: [44, 43, 49, 46], s: [43, 42, 46, 49, 41, 48, 44, 47, 50, 45].map(i => ['nono', '', i]) },
  tiere: { name: 'Tierwelt', p: 450, k2: 40, art: 'tiere', w: 'tiere', f: ['#2f5d43', '#f6efdc', '#e9b44c'], bild: 7, sym: [9, 7, 5, 11, 24, 39, 34, 22, 30], s: [...S(5, 23, ['sudoku', l]), ...MEHR] },
  unterwegs: { name: 'Unterwegs', p: 450, k2: 60, art: 'unterwegs', w: 'unterwegs', f: ['#f0b84a', '#1c2b4a', '#fff8e6'], bild: 38, sym: [16, 38, 1, 13, 8, 28, 14, 4, 26], s: [...S(16, 14, ['sudoku', l]), ...MEHR] },
  natur: { name: 'Draußen', p: 800, art: 'natur', w: 'natur', k: 90, f: ['#a9cfe0', '#173f35', '#f3e7c4'], bild: 12, sym: [12, 25, 3, 27, 22, 17, 5, 39, 11], s: [...S(25, 22, ['sudoku', l]), ...MEHR, ...logik(20)] },
  logik: { name: 'Denksport', p: 1100, art: 'raetsel', a: [3, 6], k: 130, f: ['#e4ddcb', '#1d1d1b', '#2f6f8f'], bild: 31, zeig: [4, 26, 36, 35], s: logik(60) },
  meister: { name: 'Meisterklasse', p: 1800, art: 'raetsel', a: [7, 10], k: 90, f: ['#4a1626', '#f3dfae', '#d9a92f'], bild: 32, zeig: [19, 40, 10, 4], s: MEISTER }
}
// Monatsausgabe, 'j2701' ist Januar 2027. Jede hat eigene Raetsel, die Wortliste wechselt
const MONAT = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'], MB = [15, 21, 9, 14, 22, 37, 33, 1, 17, 3, 20, 12]
const MF = [['#dfe7ee', '#1d2f55', '#c8402f'], ['#6b2f5c', '#fbeef4', '#f0b84a'], ['#d7e3b5', '#2b4a2b', '#d9663b'], ['#24525c', '#f2f0e2', '#eec04f']], ML = ['haus', 'mensch', 'spiel', 'tiere', 'natur', 'essen', 'unterwegs'], memo = {}
export function heftVon(k) {
  if (Object.hasOwn(HEFTE, k)) return HEFTE[k]; const t = /^j(\d\d)(0[1-9]|1[0-2])$/.exec(k); if (!t) return; if (memo[k]) return memo[k]
  const mo = +t[2] - 1, n = (t[1] - 27) * 12 + mo, r = rng('monat' + k), B = [...Array(41).keys()].filter(i => i !== MB[mo]); for (let i = B.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[B[i], B[j]] = [B[j], B[i]] }
  const w = ML[(n % 7 + 7) % 7]; return memo[k] = { name: MONAT[mo], jahr: '20' + t[1], p: 450, art: w, w, monat: n, k: (n * 13 % 100 + 100) % 180, f: MF[(n % 4 + 4) % 4], bild: MB[mo], zeig: B.slice(2, 6), s: [...S(B[0], B[1], ['sudoku', l]), ...MEHR] }
}
// Die neue Ausgabe erscheint drei Tage vor dem Monat
export const ausgabe = d => { const x = new Date(Date.parse(d + 'T00:00:00Z') + 3 * 864e5).toISOString(); return 'j' + x.slice(2, 4) + x.slice(5, 7) }
// 'mtiere.3' ist Raetsel 3 der Tierwelt
export const seiteVon = d => { const t = /^m(\w+)\.(\d{1,2})$/.exec(d), h = t && heftVon(t[1]); return h && h.s[+t[2]] ? { th: t[1], h, i: +t[2], s: h.s[+t[2]] } : null }
