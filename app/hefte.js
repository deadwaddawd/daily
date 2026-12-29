// Magazine: je ein Thema, zehn Raetsel. sym: Nummern der Bilder, die als Zeichen dienen. f: Farben des Titelblatts (Grund, Schrift, Akzent)
const S = (n1, n2, s) => [['kreuz', 'mittel'], ['nono', '', n1], ['suche', 'mittel'], s, ['kronen', 'mittel'], ['wort', 'mittel'], ['tectonic', 'mittel'], ['mond', 'mittel'], ['kreuz', 'schwer'], ['nono', '', n2]]
export const HEFTE = {
  tiere: { name: 'Tierwelt', p: 400, art: 'tiere', f: ['#2f5d43', '#f6efdc', '#e9b44c'], bild: 7, sym: [9, 7, 5, 11, 24, 39, 34, 22, 30], s: S(5, 23, ['sudoku', 'leicht']) },
  essen: { name: 'Küche', p: 400, art: 'essen', f: ['#f2c9c0', '#8c1f2b', '#fff6ee'], bild: 37, sym: [17, 6, 37, 33, 3, 0], s: S(17, 37, ['kreise', 'leicht']) },
  unterwegs: { name: 'Unterwegs', p: 400, art: 'unterwegs', f: ['#f0b84a', '#1c2b4a', '#fff8e6'], bild: 38, sym: [16, 38, 1, 13, 8, 28, 14, 4, 26], s: S(16, 14, ['sudoku', 'leicht']) },
  winter: { name: 'Winterzeit', p: 400, art: 'winter', f: ['#1d2f55', '#f4f7fb', '#c8402f'], bild: 15, sym: [15, 12, 18, 20, 2, 21], s: S(15, 20, ['kreise', 'leicht']) },
  bilder: { name: 'Pixelkunst', p: 400, art: 'raetsel', f: ['#17171a', '#f7f4ee', '#e0584a'], bild: 42, zeig: [44, 43, 49, 46], s: [43, 42, 46, 49, 41, 48, 44, 47, 50, 45].map(i => ['nono', '', i]) }
}
// 'mtiere.3' ist Seite 3 der Tierwelt
export const seiteVon = d => { const m = /^m(\w+)\.(\d)$/.exec(d), h = m && Object.hasOwn(HEFTE, m[1]) && HEFTE[m[1]]; return h ? { th: m[1], h, i: +m[2], s: h.s[m[2]] } : null }
