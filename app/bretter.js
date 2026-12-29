// Zeichnet die vier Bretter als SVG. Alles in festen Einheiten, die Groesse kommt von aussen
import { BILDER, lies } from './bilder.js'
export const FA = ['#e9d9a8', '#e58f80', '#8cc7f0', '#93d6a4', '#c9a6e8', '#f0a95b', '#5fd0c8']
const svg = (w, h, s, x, t) => `<svg viewBox="0 0 ${w} ${h}" width="${s}" height="${(s * h / w).toFixed(2)}" ${t ? `role="img" aria-label="${t}"` : 'aria-hidden="true"'}>${x}</svg>`
const tx = (x, y, t, s, f = 'var(--ink)', w = 600) => `<text x="${x}" y="${(y + s * .35).toFixed(1)}" font-size="${s}" font-weight="${w}" text-anchor="middle" fill="${f}">${t}</text>`
const L = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, bits = m => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(d => m >> d & 1)
// o: e Eintraege, n Notizen (Bits), sel Feld, haus Felder fuer den Tipp, rot falsche Felder
export function sudoku(q, size, { e = [], n = [], sel = -1, haus = [], rot = [] } = {}) {
  const w = q.v.map((x, i) => x || e[i] || 0), z = sel < 0 ? 0 : w[sel]; let t = `<rect x="1" y="1" width="448" height="448" rx="10" fill="var(--tb)"/>`
  for (let i = 0; i < 81; i++) {
    const x = i % 9, y = i / 9 | 0, nah = sel >= 0 && !haus.length && (x === sel % 9 || y === (sel / 9 | 0) || ((x / 3 | 0) === (sel % 9 / 3 | 0) && (y / 3 | 0) === (sel / 27 | 0))), f = i === sel ? 'var(--a)' : haus.includes(i) || (z && w[i] === z) ? 'var(--slot)' : nah ? 'var(--sf)' : 0
    if (f) t += `<rect x="${x * 50 + 1}" y="${y * 50 + 1}" width="48" height="48" rx="4" fill="${f}"/>`
    if (w[i]) t += tx(x * 50 + 25, y * 50 + 25, w[i], 29, rot.includes(i) ? i === sel ? 'var(--rot)' : 'var(--red)' : i === sel ? 'var(--on)' : q.v[i] ? 'var(--ink)' : 'var(--a)', q.v[i] ? 600 : 500)
    else if (n[i]) t += bits(n[i]).map(d => tx(x * 50 + 10 + (d - 1) % 3 * 15, y * 50 + 11 + ((d - 1) / 3 | 0) * 14, d, 13.5, i === sel ? 'var(--on)' : 'var(--dim)', 500)).join('')
  }
  for (let k = 1; k < 9; k++) t += L(`M${k * 50} 2V448M2 ${k * 50}H448`, k % 3 ? 'var(--ln)' : 'var(--tl)', k % 3 ? 1 : 2.4)
  return svg(450, 450, size, t + `<rect x="1.2" y="1.2" width="447.6" height="447.6" rx="10" fill="none" stroke="var(--tl)" stroke-width="2.4"/>`, 'Sudoku')
}
export function tectonic(q, size, { e = [], n = [], sel = -1, haus = [], rot = [] } = {}) {
  const { w, h, g, H } = q, c = 60, deck = ['var(--tb)', 'var(--sf)', 'var(--dk)', 'var(--slot)'], fb = []; let t = '', z = sel < 0 ? 0 : q.v[sel] || e[sel]
  H.forEach((m, k) => { const nb = new Set(); m.forEach(i => { const x = i % w, y = i / w | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (x + a >= 0 && x + a < w && y + b >= 0 && y + b < h) nb.add(fb[g[(y + b) * w + x + a]]) }); fb[k] = Math.max(0, [0, 1, 2, 3].findIndex(d => !nb.has(d))) })
  for (let i = 0; i < w * h; i++) {
    const x = i % w * c, y = (i / w | 0) * c, v = q.v[i] || e[i]; t += `<rect x="${x}" y="${y}" width="${c + .5}" height="${c + .5}" fill="${deck[fb[g[i]]]}"/>`
    if (i === sel || haus.includes(i) || (z && v === z)) t += `<rect x="${x + 5}" y="${y + 5}" width="${c - 10}" height="${c - 10}" rx="8" fill="${i === sel ? 'var(--a)' : 'none'}" stroke="var(--a)" stroke-width="${i === sel || haus.includes(i) ? 2 : 1}"/>`
    if (v) t += tx(x + 30, y + 30, v, 31, rot.includes(i) ? i === sel ? 'var(--rot)' : 'var(--red)' : i === sel ? 'var(--on)' : q.v[i] ? 'var(--ink)' : 'var(--a)', q.v[i] ? 650 : 500)
    else if (n[i]) t += bits(n[i]).map(d => tx(x + 15 + (d - 1) % 3 * 15, y + 18 + ((d - 1) / 3 | 0) * 20, d, 16, i === sel ? 'var(--on)' : 'var(--dim)', 500)).join('')
  }
  for (let i = 0; i < w * h; i++) { const x = i % w, y = i / w | 0, a = g[i] === g[i + 1], b = g[i] === g[i + w]; if (x < w - 1) t += L(`M${(x + 1) * c} ${y * c}v${c}`, a ? 'var(--ln)' : 'var(--ink)', a ? 1 : 3); if (y < h - 1) t += L(`M${x * c} ${(y + 1) * c}h${c}`, b ? 'var(--ln)' : 'var(--ink)', b ? 1 : 3) }
  const id = 'r' + Math.random().toString(36).slice(2, 8); return svg(w * c + 4, h * c + 4, size, `<g transform="translate(2 2)"><clipPath id="${id}"><rect width="${w * c}" height="${h * c}" rx="10"/></clipPath><g clip-path="url(#${id})">${t}</g><rect width="${w * c}" height="${h * c}" rx="10" fill="none" stroke="var(--ink)" stroke-width="3"/></g>`, 'Tectonic')
}
export const NR = 92, NC = 36 // Rand und Feld beim Nonogramm
export function nono(q, size, { e = [], haus = [], rot = [], rein, zz = -1, zs = -1 } = {}) {
  const n = 10, c = NC, tief = Math.max(...q.z.map(a => a.length)), hoch = Math.max(...q.s.map(a => a.length)), r = rein ? 0 : NR; let t = ''
  if (!rein) {
    t += `<rect x="${r}" y="${r}" width="${n * c}" height="${n * c}" rx="6" fill="var(--tb)"/>`; if (zz >= 0) t += `<rect x="0" y="${r + zz * c + 2}" width="${r + n * c}" height="${c - 4}" rx="6" fill="var(--slot)"/>`; if (zs >= 0) t += `<rect x="${r + zs * c + 2}" y="0" width="${c - 4}" height="${r + n * c}" rx="6" fill="var(--slot)"/>`
    const da = a => a.join() // blass, sobald die Zahlen erfuellt sind
    const lauf = l => { const o = []; let k = 0; for (const x of [...l, 0]) x === 1 ? k++ : k && (o.push(k), k = 0); return o.length ? o : [0] }
    q.z.map(a => a.length ? a : [0]).forEach((a, y) => { const ok = da(a) === da(lauf([...Array(n)].map((_, x) => e[y * n + x]))), b = tief > 4 ? 17.5 : 21; a.forEach((k, i) => { t += tx(r - (k > 9 ? 17 : 13) - (a.length - 1 - i) * b, r + y * c + 18, k, tief > 4 ? 18 : 20, ok ? y === zz ? 'var(--dim)' : 'var(--rim)' : 'var(--ink)') }) })
    q.s.map(a => a.length ? a : [0]).forEach((a, x) => { const ok = da(a) === da(lauf([...Array(n)].map((_, y) => e[y * n + x]))), b = hoch > 4 ? 17.5 : 22; a.forEach((k, i) => { t += tx(r + x * c + 18, r - 14 - (a.length - 1 - i) * b, k, hoch > 4 ? 18 : 20, ok ? x === zs ? 'var(--dim)' : 'var(--rim)' : 'var(--ink)') }) })
  }
  for (let i = 0; i < n * n; i++) { const X = r + i % n * c, Y = r + (i / n | 0) * c, v = e[i], k = haus.includes(i); if (v === 1) t += rein ? `<rect x="${X}" y="${Y}" width="${c + .6}" height="${c + .6}" fill="var(--a)"/>` : `<rect x="${X + 2.5}" y="${Y + 2.5}" width="${c - 5}" height="${c - 5}" rx="5" fill="${rot.includes(i) ? 'var(--red)' : 'var(--a)'}"/>`; else if (v === 0 && !rein) t += L(`M${X + 13} ${Y + 13}l10 10m0-10l-10 10`, rot.includes(i) ? 'var(--red)' : 'var(--tl)', 2); if (k) t += `<rect x="${X + 2}" y="${Y + 2}" width="${c - 4}" height="${c - 4}" rx="6" fill="none" stroke="var(--ink)" stroke-width="3"/>` }
  if (!rein) { for (let k = 1; k < n; k++) t += L(`M${r + k * c} ${r}v${n * c}M${r} ${r + k * c}h${n * c}`, k % 5 ? 'var(--ln)' : 'var(--tl)', k % 5 ? 1 : 2.4); t += `<rect x="${r}" y="${r}" width="${n * c}" height="${n * c}" rx="6" fill="none" stroke="var(--tl)" stroke-width="2.4"/>` }
  return svg(r + n * c + 2, r + n * c + 2, size, t, 'Nonogramm')
}
export function kreise(q, size, { e = [], griff = -1, zahl = true, haus = [] } = {}) {
  const { w, h } = q, c = 60, p = i => [i % w * c + 30, (i / w | 0) * c + 30]; let t = `<rect x="1" y="1" width="${w * c - 2}" height="${h * c - 2}" rx="12" fill="var(--tb)"/>`
  for (let k = 1; k < w; k++) t += L(`M${k * c} 4V${h * c - 4}M4 ${k * c}H${w * c - 4}`, 'var(--ln)', 1)
  q.X.forEach(i => { const [x, y] = p(i); t += `<rect x="${x - 23}" y="${y - 23}" width="46" height="46" rx="9" fill="var(--bg)" stroke="var(--tl)" stroke-width="2"/>` })
  q.wege.forEach((m, i) => { const s = e[i] || [], f = FA[i]; if (s.length > 1) { t += s.map(k => { const [x, y] = p(k); return `<rect x="${x - 28}" y="${y - 28}" width="56" height="56" rx="5" fill="${f}" opacity=".13"/>` }).join('') + L('M' + s.map(k => p(k).join(' ')).join('L'), f, 19) } if (i === griff && s.length) { const [x, y] = p(s.at(-1)); t += `<circle cx="${x}" cy="${y}" r="27" fill="${f}" opacity=".35"/>` } for (const k of [m[0], m.at(-1)]) { const [x, y] = p(k); t += `<circle cx="${x}" cy="${y}" r="20" fill="${f}"/>${haus.includes(k) ? `<circle cx="${x}" cy="${y}" r="26" fill="none" stroke="var(--ink)" stroke-width="3"/>` : ''}${zahl ? tx(x, y, i + 1, 21, '#1c2f29', 700) : ''}` } })
  return svg(w * c, h * c, size, t + `<rect x="1.2" y="1.2" width="${w * c - 2.4}" height="${h * c - 2.4}" rx="12" fill="none" stroke="var(--tl)" stroke-width="2.4"/>`, 'Schaltkreise')
}
export const BRETT = { sudoku, tectonic, nono, kreise }
const grund = f => `<rect width="100" height="100" fill="${f}"/>`, punkte = (name, f, g = 5.6) => lies(BILDER.find(b => b[0] === name)[2]).flatMap((z, y) => z.map((v, x) => v ? `<rect x="${(50 + (x - 5) * g).toFixed(1)}" y="${(50 + (y - 5) * g).toFixed(1)}" width="${g + .5}" height="${g + .5}" fill="${f}"/>` : '')).join('')
export const ZEICHEN = {
  raster: `<rect width="100" height="100" fill="#1d3b33"/><g stroke="#6f9588" stroke-width="2.5" fill="none"><rect x="20" y="20" width="60" height="60" rx="9"/><path d="M50 20v60M20 50h60"/></g>${tx(35, 35, 5, 23, '#eef3ee')}<rect x="55" y="25" width="20" height="20" rx="4" fill="#e9d9a8"/>${L('M29 65h12', '#e58f80', 7)}<circle cx="28" cy="65" r="5.5" fill="#e58f80"/><circle cx="42" cy="65" r="5.5" fill="#e58f80"/>${tx(65, 65, 2, 23, '#e9d9a8')}`,
  stein: `<rect width="100" height="100" fill="#e9d9a8"/>${[[1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, 2]].map(([x, y]) => `<rect x="${21 + x * 20}" y="${21 + y * 20}" width="17.5" height="17.5" rx="4" fill="#1d3b33"/>`).join('')}`,
  weg: `<rect width="100" height="100" fill="#1d3b33"/>${L('M28 72V28H72V50H50V72H72', '#e9d9a8', 9)}<circle cx="28" cy="72" r="9.5" fill="#e58f80"/><circle cx="72" cy="72" r="9.5" fill="#e58f80"/>`,
  fuchs: grund('#202329') + punkte('Ein Fuchs', '#f0a95b'),
  katze: grund('#12343f') + punkte('Eine Katze', '#e9d9a8'),
  geist: grund('#c9a6e8') + punkte('Ein Geist', '#2a2140'),
  herz: grund('#e9d9a8') + punkte('Ein Herz', '#c8553d'),
  neun: grund('#202329') + [0, 1, 2].flatMap(y => [0, 1, 2].map(x => `<rect x="${21 + x * 20}" y="${21 + y * 20}" width="17.500" height="17.500" rx="5" fill="${FA[[0, 2, 3, 4, 1, 5, 6, 0, 2][y * 3 + x]]}"/>`)).join(''),
  leitung: grund('#12343f') + L('M24 38H50V24', '#f0a95b', 9) + L('M76 34V56H40V76', '#8cc7f0', 9) + L('M24 58V76', '#93d6a4', 9) + L('M60 76H76', '#e58f80', 9),
  tectonic: grund('#93d6a4') + `<path d="M22 22h37.300v18.700H40.700v37.300H22z" fill="#1d3b33"/><path d="M64 22h14v56H45.500V45.500H64z" fill="#eef3ee"/>` + tx(31.500, 60, 1, 19, '#93d6a4', 700) + tx(62, 62, 4, 24, '#1d3b33', 700),
  sieben: grund('#e58f80') + `<rect x="22" y="22" width="56" height="56" rx="13" fill="#202329"/>` + tx(50, 50, 7, 42, '#e58f80', 700),
  stift: grund('#8cc7f0') + `<g transform="rotate(45 50 50)"><rect x="41" y="18" width="18" height="11" rx="4" fill="#e58f80"/><rect x="41" y="30" width="18" height="34" fill="#12343f"/><path d="M41 64h18L50 83z" fill="#f6ecd0"/><path d="M46.800 76.200h6.400L50 83z" fill="#12343f"/></g>`
}
