// Zeichnet die Bretter als SVG. Alles in festen Einheiten, die Groesse kommt von aussen
import { bloecke } from './gen.js'; import { BILDER, palette } from './bilder.js'; import { ABC } from './neue.js'
const FAD = ['#e9d9a8', '#e58f80', '#8cc7f0', '#93d6a4', '#c9a6e8', '#f0a95b', '#5fd0c8']
export const FA = [1, 2, 3, 4, 5, 6, 7].map(i => `var(--f${i})`)
const svg = (w, h, s, x, t) => `<svg viewBox="0 0 ${w} ${h}" width="${s}" height="${(s * h / w).toFixed(2)}" ${t ? `role="img" aria-label="${t}"` : 'aria-hidden="true"'}>${x}</svg>`
const tx = (x, y, t, s, f = 'var(--ink)', w = 600) => `<text x="${x}" y="${(y + s * .35).toFixed(1)}" font-size="${s}" font-weight="${w}" text-anchor="middle" fill="${f}">${t}</text>`
const L = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, bits = m => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => m >> d & 1)
// Bilder statt Zahlen (Magazine): einmal als Vorlage, dann verweisen
const muster = new Map(), pix = i => { if (!muster.has(i)) { const t = BILDER[i][2]; muster.set(i, palette(t).map(c => `<path fill="var(--n${c})" d="${[...t].map((x, k) => x === c ? `M${k % 10} ${k / 10 | 0}h1.04v1.04h-1.04z` : '').join('')}"/>`).join('')) } return muster.get(i) }
const vorlage = q => q.sym ? `<defs>${q.sym.map(i => `<symbol id="b${i}" viewBox="0 0 10 10">${pix(i)}</symbol>`).join('')}</defs>` : ''
const zeichen = (q, d, x, y, s) => `<use href="#b${q.sym[d - 1]}" x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}"/>`
export const figur = (i, s) => `<svg viewBox="0 0 10 10" width="${s}" height="${s}" aria-hidden="true">${pix(i)}</svg>`
// o: e Eintraege, n Notizen (Bits), sel Feld, haus Felder fuer den Tipp, rot falsche Felder
export function sudoku(q, size, { e = [], n = [], sel = -1, haus = [], rot = [] } = {}) {
  const w = q.v.map((x, i) => x || e[i] || 0), z = sel < 0 ? 0 : w[sel]; let t = vorlage(q) + `<rect x="1" y="1" width="448" height="448"  fill="var(--tb)"/>`
  for (let i = 0; i < 81; i++) {
    const x = i % 9, y = i / 9 | 0, nah = sel >= 0 && !haus.length && (x === sel % 9 || y === (sel / 9 | 0) || ((x / 3 | 0) === (sel % 9 / 3 | 0) && (y / 3 | 0) === (sel / 27 | 0))), f = i === sel ? 'var(--a)' : haus.includes(i) || (z && w[i] === z) ? 'var(--slot)' : nah || (q.sym && q.v[i]) ? 'var(--sf)' : 0
    if (f) t += `<rect x="${x * 50 + 1}" y="${y * 50 + 1}" width="48" height="48" fill="${f}"/>`
    if (w[i] && q.sym) t += zeichen(q, w[i], x * 50 + 25, y * 50 + 25, 36) + (rot.includes(i) ? `<rect x="${x * 50 + 3}" y="${y * 50 + 3}" width="44" height="44" fill="none" stroke="var(--red)" stroke-width="4"/>` : '')
    else if (w[i]) t += tx(x * 50 + 25, y * 50 + 25, w[i], 29, rot.includes(i) ? i === sel ? 'var(--rot)' : 'var(--red)' : i === sel ? 'var(--on)' : q.v[i] ? 'var(--ink)' : 'var(--p)', q.v[i] ? 600 : 500)
    else if (n[i]) t += bits(n[i]).map(d => q.sym ? zeichen(q, d, x * 50 + 10 + (d - 1) % 3 * 15, y * 50 + 10 + ((d - 1) / 3 | 0) * 15, 13) : tx(x * 50 + 10 + (d - 1) % 3 * 15, y * 50 + 11 + ((d - 1) / 3 | 0) * 14, d, 13.5, i === sel ? 'var(--on)' : 'var(--dim)', 500)).join('')
  }
  for (let k = 1; k < 9; k++) t += L(`M${k * 50} 2V448M2 ${k * 50}H448`, k % 3 ? 'var(--ln)' : 'var(--rim)', k % 3 ? 1 : 2.4)
  return svg(450, 450, size, t + `<rect x="1.2" y="1.2" width="447.6" height="447.6"  fill="none" stroke="var(--rim)" stroke-width="2.6"/>`, 'Sudoku')
}
export function tectonic(q, size, { e = [], n = [], sel = -1, haus = [], rot = [] } = {}) {
  const { w, h, g, H } = q, c = 60, deck = ['var(--tb)', 'var(--sf)', 'var(--dk)', 'var(--slot)'], fb = []; let t = '', z = sel < 0 ? 0 : q.v[sel] || e[sel]
  H.forEach((m, k) => { const nb = new Set(); m.forEach(i => { const x = i % w, y = i / w | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (x + a >= 0 && x + a < w && y + b >= 0 && y + b < h) nb.add(fb[g[(y + b) * w + x + a]]) }); fb[k] = Math.max(0, [0, 1, 2, 3].findIndex(d => !nb.has(d))) })
  for (let i = 0; i < w * h; i++) {
    const x = i % w * c, y = (i / w | 0) * c, v = q.v[i] || e[i]; t += `<rect x="${x}" y="${y}" width="${c + .5}" height="${c + .5}" fill="${deck[fb[g[i]]]}"/>`
    if (i === sel || haus.includes(i) || (z && v === z)) t += `<rect x="${x + 5}" y="${y + 5}" width="${c - 10}" height="${c - 10}" rx="8" fill="${i === sel ? 'var(--a)' : 'none'}" stroke="var(--a)" stroke-width="${i === sel || haus.includes(i) ? 2 : 1}"/>`
    if (v && q.sym) t += zeichen(q, v, x + 30, y + 30, 40) + (rot.includes(i) ? `<rect x="${x + 5}" y="${y + 5}" width="50" height="50" fill="none" stroke="var(--red)" stroke-width="4"/>` : '')
    else if (v) t += tx(x + 30, y + 30, v, 31, rot.includes(i) ? i === sel ? 'var(--rot)' : 'var(--red)' : i === sel ? 'var(--on)' : q.v[i] ? 'var(--ink)' : 'var(--p)', q.v[i] ? 650 : 500)
    else if (n[i]) t += bits(n[i]).map(d => q.sym ? zeichen(q, d, x + 14 + (d - 1) % 3 * 16, y + 18 + ((d - 1) / 3 | 0) * 22, 15) : tx(x + 15 + (d - 1) % 3 * 15, y + 18 + ((d - 1) / 3 | 0) * 20, d, 16, i === sel ? 'var(--on)' : 'var(--dim)', 500)).join('')
  }
  for (let i = 0; i < w * h; i++) { const x = i % w, y = i / w | 0, a = g[i] === g[i + 1], b = g[i] === g[i + w]; if (x < w - 1) t += L(`M${(x + 1) * c} ${y * c}v${c}`, a ? 'var(--ln)' : 'var(--rim)', a ? 1 : 3); if (y < h - 1) t += L(`M${x * c} ${(y + 1) * c}h${c}`, b ? 'var(--ln)' : 'var(--rim)', b ? 1 : 3) }
  const id = 'r' + Math.random().toString(36).slice(2, 8); return svg(w * c + 4, h * c + 4, size, `${vorlage(q)}<g transform="translate(2 2)"><clipPath id="${id}"><rect width="${w * c}" height="${h * c}" /></clipPath><g clip-path="url(#${id})">${t}</g><rect width="${w * c}" height="${h * c}"  fill="none" stroke="var(--rim)" stroke-width="3"/></g>`, 'Tectonic')
}
export const NR = 92, NC = 36 // Rand und Feld beim Nonogramm
// Eigene Farbe je Buchstabe, passend zum Papier (style.css)
const FB = c => `var(--n${c})`, FT = c => `var(--n${c}t)`
export function nono(q, size, { e = [], haus = [], rot = [], rein, zz = -1, zs = -1 } = {}) {
  const n = 10, c = NC, r = rein ? 0 : NR, N = n * c; let t = ''
  if (!rein) {
    t += `<rect x="${r}" y="${r}" width="${N}" height="${N}" fill="var(--tb)"/>`
    const da = a => a.join(), zahl = (x, y, b, h, [k, f], ok) => `<g opacity="${ok ? .28 : 1}"><rect x="${x}" y="${y}" width="${b}" height="${h}" rx="2" fill="${FB(q.pal[f - 1])}"/>${tx(x + b / 2, y + h / 2, k, k > 9 ? 14 : 17, FT(q.pal[f - 1]), 700)}</g>`
    q.z.forEach((a, y) => { const ok = da(a) === da(bloecke(e.slice(y * n, y * n + n))), Y = r + y * c; t += `<rect x="1" y="${Y + 2}" width="${r - 4}" height="${c - 4}" fill="${y === zz ? 'var(--slot)' : 'var(--sf)'}"/>`; a.forEach((k, i) => { t += zahl(r - 4 - (a.length - i) * 17.5, Y + 4, 16.5, c - 8, k, ok) }) })
    q.s.forEach((a, x) => { const ok = da(a) === da(bloecke([...Array(n)].map((_, y) => e[y * n + x]))), X = r + x * c; t += `<rect x="${X + 2}" y="1" width="${c - 4}" height="${r - 4}" fill="${x === zs ? 'var(--slot)' : 'var(--sf)'}"/>`; a.forEach((k, i) => { t += zahl(X + 4, r - 4 - (a.length - i) * 17.5, c - 8, 16.5, k, ok) }) })
  }
  for (let i = 0; i < n * n; i++) { const X = r + i % n * c, Y = r + (i / n | 0) * c, v = e[i]; if (v) t += `<rect x="${X}" y="${Y}" width="${c + .5}" height="${c + .5}" fill="${FB(q.pal[v - 1])}"/>`; else if (v === 0 && !rein) t += L(`M${X + 13} ${Y + 13}l10 10m0-10l-10 10`, rot.includes(i) ? 'var(--red)' : 'var(--tl)', 2) }
  if (!rein) { for (let k = 1; k < n; k++) t += L(`M${r + k * c} ${r}v${N}M${r} ${r + k * c}h${N}`, k % 5 ? 'var(--ln)' : 'var(--rim)', k % 5 ? 1 : 2.4); t += `<rect x="${r}" y="${r}" width="${N}" height="${N}" fill="none" stroke="var(--rim)" stroke-width="2.6"/>` }
  for (const i of [...rot, ...haus]) { const X = r + i % n * c, Y = r + (i / n | 0) * c, f = rot.includes(i); t += f && e[i] ? `<circle cx="${X + 18}" cy="${Y + 18}" r="10" fill="var(--tb)"/>` + L(`M${X + 14} ${Y + 14}l8 8m0-8l-8 8`, 'var(--red)', 2.6) : f ? '' : `<rect x="${X + 1.5}" y="${Y + 1.5}" width="${c - 3}" height="${c - 3}" fill="none" stroke="var(--ink)" stroke-width="3"/>` }
  return svg(r + N + 2, r + N + 2, size, t, 'Nonogramm')
}
export function kreise(q, size, { e = [], griff = -1, zahl = true, haus = [] } = {}) {
  const { w, h } = q, c = 60, p = i => [i % w * c + 30, (i / w | 0) * c + 30]; let t = vorlage(q) + `<rect x="1" y="1" width="${w * c - 2}" height="${h * c - 2}"  fill="var(--tb)"/>`
  for (let k = 1; k < w; k++) t += L(`M${k * c} 4V${h * c - 4}M4 ${k * c}H${w * c - 4}`, 'var(--ln)', 1)
  q.X.forEach(i => { const [x, y] = p(i); t += `<rect x="${x - 23}" y="${y - 23}" width="46" height="46" rx="9" fill="var(--bg)" stroke="var(--tl)" stroke-width="2"/>` })
  q.wege.forEach((m, i) => { const s = e[i] || [], f = FA[i]; if (s.length > 1) { t += s.map(k => { const [x, y] = p(k); return `<rect x="${x - 28}" y="${y - 28}" width="56" height="56" rx="5" fill="${f}" opacity=".13"/>` }).join('') + L('M' + s.map(k => p(k).join(' ')).join('L'), f, 19) } if (i === griff && s.length) { const [x, y] = p(s.at(-1)); t += `<circle cx="${x}" cy="${y}" r="27" fill="${f}" opacity=".35"/>` } for (const k of [m[0], m.at(-1)]) { const [x, y] = p(k); t += `<circle cx="${x}" cy="${y}" r="20" fill="${f}"/>${haus.includes(k) ? `<circle cx="${x}" cy="${y}" r="26" fill="none" stroke="var(--ink)" stroke-width="3"/>` : ''}${q.sym?.[i] !== undefined ? `<circle cx="${x}" cy="${y}" r="24" fill="var(--tb)" stroke="${f}" stroke-width="5"/>` + zeichen(q, i + 1, x, y, 29) : zahl ? tx(x, y, i + 1, 21, 'var(--ft)', 700) : ''}` } })
  return svg(w * c, h * c, size, t + `<rect x="1.2" y="1.2" width="${w * c - 2.4}" height="${h * c - 2.4}"  fill="none" stroke="var(--rim)" stroke-width="2.6"/>`, 'Schaltkreise')
}
export function kreuz(q, size, { e = [], sel = -1, haus = [], rot = [], wort = [] } = {}) {
  const { w, h, l } = q, c = 40; let t = ''
  for (let i = 0; i < w * h; i++) if (l[i]) { const x = i % w * c + 1, y = (i / w | 0) * c + 1; t += `<rect x="${x}" y="${y}" width="${c}" height="${c}" fill="${i === sel ? 'var(--a)' : haus.includes(i) || wort.includes(i) ? 'var(--slot)' : 'var(--tb)'}" stroke="var(--rim)" stroke-width="1.5"/>`; if (q.nr[i]) t += `<text x="${x + 3}" y="${y + 11}" font-size="10" fill="${i === sel ? 'var(--on)' : 'var(--dim)'}">${q.nr[i]}</text>`; if (e[i]) t += tx(x + 21, y + 22, ABC[e[i]], 24, rot.includes(i) ? i === sel ? 'var(--rot)' : 'var(--red)' : i === sel ? 'var(--on)' : 'var(--p)', 600) }
  return svg(w * c + 2, h * c + 2, size, t, 'Kreuzwort')
}
export function suche(q, size, { e = [], strich } = {}) {
  const { w, b } = q, c = 50, p = i => [i % w * c + 25, (i / w | 0) * c + 25], linie = (a, z, f, o) => { const [x, y] = p(a), [u, v] = p(z); return `<path d="M${x} ${y}L${u + .01} ${v}" stroke="${f}" stroke-width="38" stroke-linecap="round" opacity="${o}"/>` }
  let t = `<rect x="1" y="1" width="${w * c - 2}" height="${w * c - 2}" fill="var(--tb)"/>`; q.worte.forEach(({ F }, k) => { if (e[k]) t += linie(F[0], F.at(-1), FA[k % 7], .38) }); if (strich) t += linie(strich[0], strich.at(-1), 'var(--dim)', .35)
  for (let i = 0; i < w * w; i++) t += tx(...p(i), b[i], 28)
  return svg(w * c, w * c, size, t + `<rect x="1.2" y="1.2" width="${w * c - 2.4}" height="${w * c - 2.4}" fill="none" stroke="var(--rim)" stroke-width="2.6"/>`, 'Wortsuche')
}
// Farbe je Buchstabe einer Zeile: 2 richtig, 1 woanders, 0 nicht dabei. Doppelte zaehlen nur so oft, wie sie vorkommen
export function wertung(l, z) { const f = z.map((x, i) => x === l[i] ? 2 : 0), rest = l.filter((x, i) => f[i] !== 2); z.forEach((x, i) => { const k = f[i] ? -1 : rest.indexOf(x); if (k >= 0) { f[i] = 1; rest.splice(k, 1) } }); return f }
export const WF = [['var(--slot)', 'var(--ink)'], ['var(--ny)', 'var(--nyt)'], ['var(--ng)', 'var(--ngt)']]
export function wort(q, size, { e = [], tippen = '' } = {}) {
  let t = '', z = 0; while (z < q.h && e[z * 5]) z++
  const aus = z && q.l.every((x, i) => e[z * 5 - 5 + i] === x)
  for (let r = 0; r < q.h; r++) { const reihe = [0, 1, 2, 3, 4].map(i => e[r * 5 + i] || 0), f = r < z ? wertung(q.l, reihe) : null; for (let i = 0; i < 5; i++) { const x = i * 60 + 4, y = r * 60 + 4, b = f ? ABC[reihe[i]] : r === z ? tippen[i] || '' : '', h = r === z && !b && !aus && e[q.h * 5 + i]; t += `<rect x="${x}" y="${y}" width="52" height="52" fill="${f ? WF[f[i]][0] : 'var(--tb)'}" stroke="${f && f[i] ? 'none' : 'var(--rim)'}" stroke-width="1.6"/>`; if (b || h) t += tx(x + 26, y + 27, b || ABC[h], 34, f ? WF[f[i]][1] : h ? 'var(--tl)' : 'var(--ink)', 650) } }
  return svg(300, q.h * 60, size, t, 'Wortraten')
}
const krone = (x, y, f = 'var(--ink)') => `<path d="M${x - 17} ${y - 10}l8 9 9-14 9 14 8-9-3.500 22h-27z" fill="${f}" stroke="${f}" stroke-width="2.500" stroke-linejoin="round"/>`
export function kronen(q, size, { e = [], haus = [], rot = [] } = {}) {
  const { w, g } = q, c = 60, F = ['b', 'y', 'r', 'g', 'v', 's', 'o', 'h']; let t = vorlage(q) + `<rect width="${w * c}" height="${w * c}" fill="var(--tb)"/>`
  for (let i = 0; i < w * w; i++) { const x = i % w * c, y = (i / w | 0) * c, X = x + 30, Y = y + 30; t += `<rect x="${x}" y="${y}" width="${c + .5}" height="${c + .5}" fill="var(--n${F[g[i]]})" opacity="var(--land)"/>`; if (e[i] === 2) t += (q.sym ? zeichen(q, 1, X, Y, 42) : krone(X, Y, rot.includes(i) ? 'var(--red)' : undefined)); else if (e[i] === 1) t += L(`M${X - 6} ${Y - 6}l12 12m0-12l-12 12`, rot.includes(i) ? 'var(--red)' : 'var(--ink)', 2.4); if (haus.includes(i) || (q.sym && e[i] === 2 && rot.includes(i))) t += `<rect x="${x + 4}" y="${y + 4}" width="52" height="52" fill="none" stroke="${haus.includes(i) ? 'var(--ink)' : 'var(--red)'}" stroke-width="4"/>` }
  for (let i = 0; i < w * w; i++) { const x = i % w, y = i / w | 0, a = g[i] === g[i + 1], b = g[i] === g[i + w]; if (x < w - 1) t += L(`M${(x + 1) * c} ${y * c}v${c}`, a ? 'var(--ln)' : 'var(--rim)', a ? 1 : 3.4); if (y < w - 1) t += L(`M${x * c} ${(y + 1) * c}h${c}`, b ? 'var(--ln)' : 'var(--rim)', b ? 1 : 3.4) }
  return svg(w * c, w * c, size, t + `<rect x="1.5" y="1.5" width="${w * c - 3}" height="${w * c - 3}" fill="none" stroke="var(--rim)" stroke-width="3.4"/>`, 'Kronen')
}
const gestirn = (d, x, y) => d === 1 ? `<circle cx="${x}" cy="${y}" r="11" fill="var(--ny)" stroke="var(--no)" stroke-width="2"/>` + L([0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = k * Math.PI / 4, s = Math.sin(a), o = Math.cos(a); return `M${(x + s * 15.500).toFixed(1)} ${(y + o * 15.500).toFixed(1)}L${(x + s * 20).toFixed(1)} ${(y + o * 20).toFixed(1)}` }).join(''), 'var(--no)', 3.4) : `<path d="M${x + 5} ${y - 17}a17.500 17.500 0 1 0 12 24a14.500 14.500 0 0 1-12-24z" fill="var(--nb)"/>`
export function mond(q, size, { e = [], haus = [], rot = [] } = {}) {
  const { w } = q, c = 60; let t = vorlage(q) + `<rect width="${w * c}" height="${w * c}" fill="var(--tb)"/>`
  for (let i = 0; i < w * w; i++) { const x = i % w * c, y = (i / w | 0) * c, v = q.v[i] || e[i]; if (q.v[i]) t += `<rect x="${x}" y="${y}" width="${c}" height="${c}" fill="var(--dk)"/>`; if (v) t += q.sym ? zeichen(q, v, x + 30, y + 30, 40) : gestirn(v, x + 30, y + 30); if (haus.includes(i) || rot.includes(i)) t += `<rect x="${x + 4}" y="${y + 4}" width="52" height="52" fill="none" stroke="${rot.includes(i) ? 'var(--red)' : 'var(--ink)'}" stroke-width="3.500"/>` }
  for (let k = 1; k < w; k++) t += L(`M${k * c} 0V${w * c}M0 ${k * c}H${w * c}`, 'var(--ln)', 1.4)
  return svg(w * c, w * c, size, t + `<rect x="1.3" y="1.3" width="${w * c - 2.6}" height="${w * c - 2.6}" fill="none" stroke="var(--rim)" stroke-width="2.6"/>`, 'Halbmond')
}
export const BRETT = { sudoku, tectonic, nono, kreise, kreuz, suche, wort, kronen, mond }
const grund = f => `<rect width="100" height="100" fill="${f}"/>`, FIG = { fuchs: '##......##|###....###|##########|##########|##.####.##|##########|.########.|..######..|...####...|....##....', katze: '#..#......|####......|####.....#|####.....#|.###....##|.#######..|.########.|.########.|.##...###.|.##...###.', geist: '...####...|..######..|.########.|.#..##..#.|.#..##..#.|.########.|.########.|.########.|.########.|.#.##.##..', herz: '..........|.###..###.|##########|##########|##########|.########.|..######..|...####...|....##....|..........' }
const punkte = (k, f, g = 5.6) => FIG[k].split('|').flatMap((z, y) => [...z].map((v, x) => v === '#' ? `<rect x="${(50 + (x - 5) * g).toFixed(1)}" y="${(50 + (y - 5) * g).toFixed(1)}" width="${g + .5}" height="${g + .5}" fill="${f}"/>` : '')).join('')
export const ZEICHEN = {
  blatt: grund('#f4f1ea') + `<path d="M22 24h56M22 28.500h56M22 75h56" stroke="#1d1d1b" stroke-width="2"/><text x="50" y="66" font-size="46" text-anchor="middle" fill="#1d1d1b" style="font-family:Zeitung">D</text>`,
  raster: `<rect width="100" height="100" fill="#1d3b33"/><g stroke="#6f9588" stroke-width="2.5" fill="none"><rect x="20" y="20" width="60" height="60" rx="9"/><path d="M50 20v60M20 50h60"/></g>${tx(35, 35, 5, 23, '#eef3ee')}<rect x="55" y="25" width="20" height="20" rx="4" fill="#e9d9a8"/>${L('M29 65h12', '#e58f80', 7)}<circle cx="28" cy="65" r="5.5" fill="#e58f80"/><circle cx="42" cy="65" r="5.5" fill="#e58f80"/>${tx(65, 65, 2, 23, '#e9d9a8')}`,
  stein: `<rect width="100" height="100" fill="#e9d9a8"/>${[[1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]].map(([x, y]) => `<rect x="${21 + x * 20}" y="${21 + y * 20}" width="17.5" height="17.5" rx="4" fill="#1d3b33"/>`).join('')}`,
  weg: `<rect width="100" height="100" fill="#1d3b33"/>${L('M28 72V28H72V50H50V72H72', '#e9d9a8', 9)}<circle cx="28" cy="72" r="9.5" fill="#e58f80"/><circle cx="72" cy="72" r="9.5" fill="#e58f80"/>`,
  fuchs: grund('#202329') + punkte('fuchs', '#f0a95b'),
  katze: grund('#12343f') + punkte('katze', '#e9d9a8'),
  geist: grund('#c9a6e8') + punkte('geist', '#2a2140'),
  herz: grund('#e9d9a8') + punkte('herz', '#c8553d'),
  neun: grund('#202329') + [0, 1, 2].flatMap(y => [0, 1, 2].map(x => `<rect x="${21 + x * 20}" y="${21 + y * 20}" width="17.500" height="17.500" rx="5" fill="${FAD[[0, 2, 3, 4, 1, 5, 6, 0, 2][y * 3 + x]]}"/>`)).join(''),
  leitung: grund('#12343f') + L('M24 38H50V24', '#f0a95b', 9) + L('M76 34V56H40V76', '#8cc7f0', 9) + L('M24 58V76', '#93d6a4', 9) + L('M60 76H76', '#e58f80', 9),
  tectonic: grund('#93d6a4') + `<path d="M22 22h37.300v18.700H40.700v37.300H22z" fill="#1d3b33"/><path d="M64 22h14v56H45.500V45.500H64z" fill="#eef3ee"/>` + tx(31.500, 60, 1, 19, '#93d6a4', 700) + tx(62, 62, 4, 24, '#1d3b33', 700),
  sieben: grund('#e58f80') + `<rect x="22" y="22" width="56" height="56" rx="13" fill="#202329"/>` + tx(50, 50, 7, 42, '#e58f80', 700),
  stift: grund('#8cc7f0') + `<g transform="rotate(45 50 50)"><rect x="41" y="18" width="18" height="11" rx="4" fill="#e58f80"/><rect x="41" y="30" width="18" height="34" fill="#12343f"/><path d="M41 64h18L50 83z" fill="#f6ecd0"/><path d="M46.800 76.200h6.400L50 83z" fill="#12343f"/></g>`
}
